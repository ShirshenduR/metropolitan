namespace Metropolitan.Api.Data;

/// <summary>
/// Resolves the single directory where administrator uploads are written and served from.
/// The API is started from the repository root, so the default location is
/// <c>&lt;content root&gt;/wwwroot/uploads</c>. Set <c>UPLOADS_DIRECTORY</c> to point at a
/// persistent volume in production.
/// </summary>
public static class UploadStorage
{
    /// <summary>Request path prefix that uploaded files are published under.</summary>
    public const string RequestPath = "/uploads";

    /// <summary>Absolute path of the uploads directory without creating it.</summary>
    public static string ResolveRoot(IWebHostEnvironment environment)
    {
        var configured = Environment.GetEnvironmentVariable("UPLOADS_DIRECTORY");
        if (!string.IsNullOrWhiteSpace(configured)) return Path.GetFullPath(configured);

        var webRoot = environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot");
        return Path.Combine(webRoot, "uploads");
    }

    /// <summary>Absolute path of the uploads directory, created when missing.</summary>
    public static string EnsureRoot(IWebHostEnvironment environment)
    {
        var root = ResolveRoot(environment);
        Directory.CreateDirectory(root);
        return root;
    }

    /// <summary>Public, relative URL for a stored file name.</summary>
    public static string UrlFor(string storedName) => $"{RequestPath}/{storedName}";
}
