using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Http.Features;
using Metropolitan.Api.Data;

namespace Metropolitan.Api.Controllers;

public record ContentInput(string Title, string? Body = null, string? MediaUrl = null, DateTime? PublishedAt = null, bool IsPublished = true, string? Album = null, string? Alt = null, string? Kind = null, string? ThumbnailUrl = null);

[ApiController, Route("api/content")]
public sealed class ContentController(IConfiguration config, IWebHostEnvironment environment) : ControllerBase
{
    private SqlConnection Open() => new(config.GetConnectionString("School") ?? throw new InvalidOperationException("Configure ConnectionStrings:School."));

    [HttpGet("{type}")]
    public async Task<IActionResult> List(string type, [FromQuery] bool includeUnpublished = false)
    {
        if (includeUnpublished && !User.IsInRole("Admin")) return Unauthorized();
        if (includeUnpublished && !CanManage(type)) return Forbid();
        var sql = SelectSql(type, includeUnpublished);
        if (sql is null) return BadRequest(new { error = "Supported content types: notice, event, photo, video, document." });
        await using var cn = Open();
        await cn.OpenAsync();
        await using var cmd = new SqlCommand(sql, cn);
        await using var rd = await cmd.ExecuteReaderAsync();
        var rows = new List<Dictionary<string, object?>>();
        while (await rd.ReadAsync())
        {
            var row = new Dictionary<string, object?>();
            for (var i = 0; i < rd.FieldCount; i++) row[rd.GetName(i)] = await rd.IsDBNullAsync(i) ? null : rd.GetValue(i);
            rows.Add(row);
        }
        return Ok(rows);
    }

    [Authorize(Roles = "Admin"), HttpPost("{type}")]
    public async Task<IActionResult> Create(string type, ContentInput x)
    {
        if (!CanManage(type)) return Forbid();
        if (string.IsNullOrWhiteSpace(x.Title)) return BadRequest(new { error = "Title is required." });
        var (sql, parameters) = CreateSql(type, x, User.Identity?.Name);
        if (sql is null) return BadRequest(new { error = "Supported content types: notice, event, photo, video, document." });
        await using var cn = Open();
        await cn.OpenAsync();
        await using var cmd = new SqlCommand(sql, cn);
        cmd.Parameters.AddRange(parameters!);
        var id = await cmd.ExecuteScalarAsync();
        return Created($"/api/content/{type}/{id}", new { id });
    }

    [Authorize(Roles = "Admin"), HttpPut("{type}/{id:long}")]
    public async Task<IActionResult> Update(string type, long id, ContentInput x)
    {
        if (!CanManage(type)) return Forbid();
        if (string.IsNullOrWhiteSpace(x.Title)) return BadRequest(new { error = "Title is required." });
        var (sql, parameters) = UpdateSql(type, id, x);
        if (sql is null) return BadRequest(new { error = "Supported content types: notice, event, photo, video, document." });
        await using var cn = Open();
        await cn.OpenAsync();
        await using var cmd = new SqlCommand(sql, cn);
        cmd.Parameters.AddRange(parameters!);
        return await cmd.ExecuteNonQueryAsync() == 0 ? NotFound() : NoContent();
    }

    [Authorize(Roles = "Admin"), HttpDelete("{type}/{id:long}")]
    public async Task<IActionResult> Archive(string type, long id)
    {
        if (!CanManage(type)) return Forbid();
        var sql = ArchiveSql(type);
        if (sql is null) return BadRequest(new { error = "Supported content types: notice, event, photo, video, document." });
        await using var cn = Open();
        await cn.OpenAsync();
        await using var cmd = new SqlCommand(sql, cn);
        cmd.Parameters.Add(new SqlParameter("@id", SqlDbType.BigInt) { Value = id });
        return await cmd.ExecuteNonQueryAsync() == 0 ? NotFound() : NoContent();
    }

    [Authorize(Roles = "Admin"), HttpDelete("{type}/{id:long}/permanent")]
    public async Task<IActionResult> Delete(string type, long id)
    {
        if (!CanManage(type)) return Forbid();
        var sql = DeleteSql(type);
        if (sql is null) return BadRequest(new { error = "Supported content types: notice, event, photo, video, document." });
        await using var cn = Open();
        await cn.OpenAsync();
        await using var cmd = new SqlCommand(sql, cn);
        cmd.Parameters.Add(new SqlParameter("@id", SqlDbType.BigInt) { Value = id });
        return await cmd.ExecuteNonQueryAsync() == 0 ? NotFound() : NoContent();
    }

    [Authorize(Roles = "Admin"), HttpPost("upload")]
    [RequestFormLimits(MultipartBodyLengthLimit = 268435456)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file, [FromForm] string type)
    {
        if (!CanManage(type)) return Forbid();
        if (file is null || file.Length == 0) return BadRequest(new { error = "Choose a file to upload." });
        if (file.Length > 256L * 1024 * 1024) return BadRequest(new { error = "Files must be 256 MB or smaller." });

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        var allowed = type.ToLowerInvariant() switch
        {
            "notice" => new[] { ".pdf" },
            "event" => new[] { ".pdf", ".jpg", ".jpeg", ".png", ".webp" },
            "photo" => new[] { ".jpg", ".jpeg", ".png", ".webp", ".gif" },
            "video" => new[] { ".mp4", ".webm", ".mov" },
            "document" => new[] { ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png", ".webp" },
            _ => []
        };
        if (!allowed.Contains(extension)) return BadRequest(new { error = $"This file type is not supported for {type}." });

        var uploads = UploadStorage.EnsureRoot(environment);
        var storedName = $"{Guid.NewGuid():N}{extension}";
        var destination = Path.Combine(uploads, storedName);
        await using (var output = System.IO.File.Create(destination)) await file.CopyToAsync(output);
        return Ok(new { url = UploadStorage.UrlFor(storedName), name = Path.GetFileName(file.FileName), bytes = file.Length });
    }

    private bool CanManage(string type)
    {
        var key = type.ToLowerInvariant();
        if (key is not ("notice" or "event" or "photo" or "video" or "document")) return false;
        var role = User.FindFirst("adminType")?.Value;
        return role is "SA" or "DA" || (role == "AD" && User.HasClaim("menu", key));
    }

    private static string? DeleteSql(string type) => type.ToLowerInvariant() switch
    {
        "notice" => "DELETE dbo.Metropolitan_News WHERE sno=@id",
        "event" => "DELETE dbo.Metropolitan_Event WHERE sno=@id",
        "photo" => "DELETE dbo.Metropolitan_photo WHERE sno=@id",
        "video" => "DELETE dbo.Metropolitan_Youtube WHERE sno=@id AND LOWER(ISNULL(type,'')) LIKE '%video%'",
        "document" => "DELETE dbo.Metropolitan_SiteDocument WHERE sno=@id",
        _ => null
    };

    private static string? SelectSql(string type, bool includeHidden) => type.ToLowerInvariant() switch
    {
        "notice" => $"SELECT sno AS Id,topicHeading AS Title,description AS Body,photoUrl AS MediaUrl,photoDescription AS Alt,eventSession AS PublishedAt,CAST(CASE WHEN ISNULL(del_status,0)=0 THEN 1 ELSE 0 END AS bit) AS IsPublished,'notice' AS Type FROM dbo.Metropolitan_News {(includeHidden ? "" : "WHERE ISNULL(del_status,0)=0")} ORDER BY eventSession DESC",
        "event" => $"SELECT sno AS Id,EventTitle AS Title,description AS Body,EventUrl AS MediaUrl,eventSession AS PublishedAt,CAST(CASE WHEN ISNULL(del_status,0)=0 THEN 1 ELSE 0 END AS bit) AS IsPublished,'event' AS Type FROM dbo.Metropolitan_Event {(includeHidden ? "" : "WHERE ISNULL(del_status,0)=0")} ORDER BY eventSession DESC",
        "photo" => $"SELECT sno AS Id,album_title AS Title,papername AS Body,ph_url AS MediaUrl,th_url AS ThumbnailUrl,albumid AS Album,upload_date AS PublishedAt,CAST(ISNULL(view_status,1) AS bit) AS IsPublished,'photo' AS Type FROM dbo.Metropolitan_photo {(includeHidden ? "" : "WHERE ISNULL(view_status,1)=1")} ORDER BY upload_date DESC",
        "video" => $"SELECT sno AS Id,topic AS Title,description AS Body,attachment AS MediaUrl,uploading_date AS PublishedAt,CAST(CASE WHEN del='s' OR del IS NULL THEN 1 ELSE 0 END AS bit) AS IsPublished,type AS Kind,'video' AS Type FROM dbo.Metropolitan_Youtube WHERE LOWER(ISNULL(type,'')) LIKE '%video%' {(includeHidden ? "" : "AND (del='s' OR del IS NULL)")} ORDER BY uploading_date DESC",
        "document" => $"SELECT sno AS Id,display_title AS Title,description AS Body,attachment AS MediaUrl,[date] AS PublishedAt,CAST(CASE WHEN active=1 AND (del='s' OR del IS NULL) THEN 1 ELSE 0 END AS bit) AS IsPublished,'document' AS Type FROM dbo.Metropolitan_SiteDocument {(includeHidden ? "" : "WHERE active=1 AND (del='s' OR del IS NULL)")} ORDER BY [date] DESC",
        _ => null
    };

    private static (string? Sql, SqlParameter[]? Parameters) CreateSql(string type, ContentInput x, string? user)
    {
        var date = P("@date", x.PublishedAt ?? DateTime.UtcNow);
        var title = P("@title", x.Title.Trim());
        var body = P("@body", x.Body);
        var media = P("@media", x.MediaUrl);
        var published = P("@published", x.IsPublished);
        var archived = P("@archived", x.IsPublished ? "s" : "n");
        return type.ToLowerInvariant() switch
        {
            "notice" => ("INSERT dbo.Metropolitan_News(topicHeading,description,photoUrl,photoDescription,eventSession,upload_by,upload_date,del_status) VALUES(@title,@body,@media,@alt,@date,@user,SYSUTCDATETIME(),@archived); SELECT CAST(SCOPE_IDENTITY() AS bigint);", [title,body,media,P("@alt",x.Alt),date,P("@user",user),P("@archived",!x.IsPublished)]),
            "event" => ("INSERT dbo.Metropolitan_Event(EventTitle,description,EventUrl,eventSession,upload_by,upload_date,del_status) VALUES(@title,@body,@media,@date,@user,SYSUTCDATETIME(),@archived); SELECT CAST(SCOPE_IDENTITY() AS bigint);", [title,body,media,date,P("@user",user),P("@archived",!x.IsPublished)]),
            "photo" => ("INSERT dbo.Metropolitan_photo(album_title,ph_url,th_url,upload_by,upload_date,view_status,albumid,papername) VALUES(@title,@media,@thumb,0,SYSUTCDATETIME(),@published,@album,@alt); SELECT CAST(SCOPE_IDENTITY() AS bigint);", [title,media,P("@thumb",x.ThumbnailUrl),published,P("@album",x.Album),P("@alt",x.Alt ?? x.Body)]),
            "video" => ("INSERT dbo.Metropolitan_Youtube(userid,topic,description,type,uploading_date,attachment,del) VALUES(@user,@title,@body,@kind,@date,@media,@archived); SELECT CAST(SCOPE_IDENTITY() AS bigint);", [P("@user",user),title,body,P("@kind",x.Kind ?? "video"),date,media,archived]),
            "document" => ("INSERT dbo.Metropolitan_SiteDocument(display_title,description,attachment,[date],useridupl,active,del) VALUES(@title,@body,@media,@date,@user,@published,@archived); SELECT CAST(SCOPE_IDENTITY() AS bigint);", [title,body,media,date,P("@user",user),published,archived]),
            _ => (null, null)
        };
    }

    private static (string? Sql, SqlParameter[]? Parameters) UpdateSql(string type, long id, ContentInput x)
    {
        var title = P("@title", x.Title.Trim());
        var body = P("@body", x.Body);
        var media = P("@media", x.MediaUrl);
        var date = P("@date", x.PublishedAt ?? DateTime.UtcNow);
        var idParam = new SqlParameter("@id", SqlDbType.BigInt) { Value = id };
        return type.ToLowerInvariant() switch
        {
            "notice" => ("UPDATE dbo.Metropolitan_News SET topicHeading=@title,description=@body,photoUrl=@media,photoDescription=@alt,eventSession=@date,del_status=@archived WHERE sno=@id", [title,body,media,P("@alt",x.Alt),date,P("@archived",!x.IsPublished),idParam]),
            "event" => ("UPDATE dbo.Metropolitan_Event SET EventTitle=@title,description=@body,EventUrl=@media,eventSession=@date,del_status=@archived WHERE sno=@id", [title,body,media,date,P("@archived",!x.IsPublished),idParam]),
            "photo" => ("UPDATE dbo.Metropolitan_photo SET album_title=@title,ph_url=@media,th_url=@thumb,albumid=@album,papername=@alt,view_status=@published WHERE sno=@id", [title,media,P("@thumb",x.ThumbnailUrl),P("@album",x.Album),P("@alt",x.Alt ?? x.Body),P("@published",x.IsPublished),idParam]),
            "video" => ("UPDATE dbo.Metropolitan_Youtube SET topic=@title,description=@body,type=@kind,uploading_date=@date,attachment=@media,del=@archived WHERE sno=@id AND LOWER(ISNULL(type,'')) LIKE '%video%'", [title,body,P("@kind",x.Kind ?? "video"),date,media,P("@archived",x.IsPublished ? "s" : "n"),idParam]),
            "document" => ("UPDATE dbo.Metropolitan_SiteDocument SET display_title=@title,description=@body,attachment=@media,[date]=@date,active=@published,del=@archived WHERE sno=@id", [title,body,media,date,P("@published",x.IsPublished),P("@archived",x.IsPublished ? "s" : "n"),idParam]),
            _ => (null, null)
        };
    }

    private static string? ArchiveSql(string type) => type.ToLowerInvariant() switch
    {
        "notice" => "UPDATE dbo.Metropolitan_News SET del_status=1 WHERE sno=@id",
        "event" => "UPDATE dbo.Metropolitan_Event SET del_status=1 WHERE sno=@id",
        "photo" => "UPDATE dbo.Metropolitan_photo SET view_status=0 WHERE sno=@id",
        "video" => "UPDATE dbo.Metropolitan_Youtube SET del='n' WHERE sno=@id AND LOWER(ISNULL(type,'')) LIKE '%video%'",
        "document" => "UPDATE dbo.Metropolitan_SiteDocument SET active=0 WHERE sno=@id",
        _ => null
    };

    private static SqlParameter P(string name, object? value) => new(name, value ?? DBNull.Value);
}
