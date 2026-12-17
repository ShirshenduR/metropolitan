namespace Metropolitan.Api.Models;
public class ContentItem { public int Id { get; set; } public string Type { get; set; } = "notice"; public string Title { get; set; } = ""; public string? Body { get; set; } public string? MediaUrl { get; set; } public DateTimeOffset? PublishedAt { get; set; } public bool IsPublished { get; set; } = true; }
