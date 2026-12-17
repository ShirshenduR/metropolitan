using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;
using Metropolitan.Api.Data;

var builder = WebApplication.CreateBuilder(args);
const long maxUploadBytes = 256L * 1024 * 1024;
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = maxUploadBytes);
builder.Services.Configure<FormOptions>(o => o.MultipartBodyLengthLimit = maxUploadBytes);

// Behind a TLS-terminating reverse proxy (nginx, Caddy, a cloud load balancer) the forwarded
// headers are needed so Request.IsHttps is accurate and the admin cookie is issued as Secure.
// Only loopback proxies are trusted by default; set TRUST_FORWARDED_HEADERS=true when the proxy
// runs elsewhere (another container, a load balancer, a CDN).
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    if (string.Equals(Environment.GetEnvironmentVariable("TRUST_FORWARDED_HEADERS"), "true", StringComparison.OrdinalIgnoreCase))
    {
        o.KnownNetworks.Clear();
        o.KnownProxies.Clear();
    }
});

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

var notFoundPage = Path.Combine(webRootPath, "404.html");

app.UseForwardedHeaders();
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
// In a published bundle, wwwroot holds the statically exported Next.js site (one .html file per
// route). Browsers and shared links use extensionless URLs such as /about, so rewrite those to
// /about.html before the static file middleware runs. /api and /uploads are never rewritten.
app.Use(async (context, next) =>
{
    var path = context.Request.Path;
    if (app.Environment.WebRootPath is null || !path.HasValue || path == "/" || Path.HasExtension(path.Value) ||
        path.StartsWithSegments("/api") || path.StartsWithSegments(UploadStorage.RequestPath))
    {
        await next();
        return;
    }

    var relative = path.Value!.Trim('/');
    // Never let a crafted path escape the web root through "..".
    if (relative.Length == 0 || relative.Contains(".."))
    {
        await next();
        return;
    }

    var pageFile = Path.Combine(webRootPath, relative + ".html");
    if (!File.Exists(pageFile))
    {
        await next();
        return;
    }

    // "/about/" and "/about" would otherwise be two URLs for the same page; keep the short one.
    if (path.Value!.EndsWith('/'))
    {
        context.Response.Redirect("/" + relative, permanent: true);
        return;
    }

    context.Request.Path = "/" + relative + ".html";
    await next();
});
// Serves index.html for "/" (the static export's home page).
app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        var requestPath = ctx.Context.Request.Path;
        // Next.js writes content-hashed bundles under /_next/static, so they can be cached forever.
        if (requestPath.StartsWithSegments("/_next/static"))
            ctx.Context.Response.Headers.CacheControl = "public,max-age=31536000,immutable";
        // HTML references the hashed bundles, so revalidate it on every visit: a new deployment
        // then shows up immediately instead of after a browser cache expiry.
        else if (requestPath.Value?.EndsWith(".html", StringComparison.OrdinalIgnoreCase) == true)
        {
            ctx.Context.Response.Headers.CacheControl = "no-cache";
            // The error page is a real file so the catch-all can return it; it must never answer 200.
            if (requestPath == "/404.html")
                ctx.Context.Response.StatusCode = StatusCodes.Status404NotFound;
        }
    }
});
// Routing runs after the static file middleware on purpose. When routing is added automatically
// it is inserted at the start of the pipeline, and a request that matches an endpoint (including
// the catch-all below) makes the static file middleware skip serving files. Keeping routing here
// lets /uploads/*, /favicon.ico and the exported pages short-circuit before any endpoint is selected.
app.UseRouting();
app.UseAuthentication(); app.UseAuthorization();
app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
app.MapControllers();
// Browsers probe API origins for /favicon.ico, /apple-touch-icon.png, /robots.txt and similar, and
// visitors can type any URL. Unknown page routes get the exported 404.html with a real 404 status;
// API, upload and file-like probes get a plain 404. The explicit catch-all is needed because the
// parameterless MapFallback skips file-like paths.
// The fallback only answers GET and HEAD so a wrong method on an API path (for example
// POST /api/health) is reported as 405 instead of being masked as a 404.
app.MapMethods("/{*path}", new[] { "GET", "HEAD" }, async (HttpContext context) =>
{
    var path = context.Request.Path;
    if (path.StartsWithSegments("/api") || path.StartsWithSegments(UploadStorage.RequestPath) ||
        Path.HasExtension(path.Value) || !File.Exists(notFoundPage))
        return Results.NotFound();

    context.Response.Headers.CacheControl = "no-cache";
    return Results.Content(await File.ReadAllTextAsync(notFoundPage), "text/html; charset=utf-8", statusCode: StatusCodes.Status404NotFound);
});
// Anything with another method that no endpoint claimed is either a wrong method on a known API
// path (405) or an unknown path (404). This is reached only after routing found no endpoint.
app.MapFallback("/{*path}", (HttpContext context) =>
    context.Request.Path.StartsWithSegments("/api")
        ? Results.StatusCode(StatusCodes.Status405MethodNotAllowed)
        : Results.NotFound());
app.Run();
