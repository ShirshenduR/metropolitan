using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;
using Metropolitan.Api.Data;

var builder = WebApplication.CreateBuilder(args);
const long maxUploadBytes = 256L * 1024 * 1024;
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = maxUploadBytes);
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = maxUploadBytes);

// The API is launched from the repository root, where wwwroot does not exist yet. ASP.NET
// resolves WebRootPath during Build(), and a missing directory leaves the web root file
// provider null, which silently turns UseStaticFiles() into a no-op. Create the directory
// first so uploaded files are always served.
var webRootPath = Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(webRootPath);
builder.WebHost.UseWebRoot(webRootPath);

builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddDbContext<SchoolDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("School")));
builder.Services.AddCors(o => o.AddPolicy("website", p => p.WithOrigins(builder.Configuration["FrontendOrigin"] ?? "http://localhost:3000").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
var secret = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Set Jwt:Key using user secrets or environment variables.");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => { o.TokenValidationParameters = new TokenValidationParameters { ValidateIssuer = true, ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "MetropolitanSchool", ValidateAudience = true, ValidAudience = builder.Configuration["Jwt:Audience"] ?? "MetropolitanWebsite", ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)), ValidateLifetime = true }; o.Events = new JwtBearerEvents { OnMessageReceived = c => { c.Token = c.Request.Cookies["admin_token"]; return Task.CompletedTask; } }; });
builder.Services.AddAuthorization();
var app = builder.Build();

// Uploaded files live outside the compiled output, so serve that folder explicitly.
// This keeps working even if the web root is relocated or mounted at runtime.
var uploadsPath = UploadStorage.EnsureRoot(app.Environment);
var contentTypeProvider = new FileExtensionContentTypeProvider();
contentTypeProvider.Mappings[".webp"] = "image/webp";
contentTypeProvider.Mappings[".webm"] = "video/webm";
contentTypeProvider.Mappings[".mov"] = "video/quicktime";
contentTypeProvider.Mappings[".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
contentTypeProvider.Mappings[".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

app.UseCors("website");
// Mount /uploads first so uploaded media always resolves through the dedicated provider,
// even when the web root itself is relocated or served from another location.
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsPath),
    RequestPath = UploadStorage.RequestPath,
    ContentTypeProvider = contentTypeProvider,
    OnPrepareResponse = ctx =>
    {
        // Uploaded media is replaced rarely and is safe to cache for a short while.
        ctx.Context.Response.Headers.CacheControl = "public,max-age=86400";
        ctx.Context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    }
});
app.UseStaticFiles();
// Routing runs after the static file middleware on purpose. When routing is added automatically
// it is inserted at the start of the pipeline, and a request that matches an endpoint (including
// the catch-all below) makes the static file middleware skip serving files. Keeping routing here
// lets /uploads/* and /favicon.ico short-circuit before any endpoint is selected.
app.UseRouting();
app.UseAuthentication(); app.UseAuthorization();
app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
app.MapControllers();
// Browsers probe API origins for /favicon.ico, /apple-touch-icon.png, /robots.txt and similar.
// Return a plain 404 through the pipeline so those probes do not end up as unhandled requests.
// The explicit catch-all is needed because the parameterless MapFallback skips file-like paths.
app.MapFallback("/{*path}", () => Results.NotFound());
app.Run();
