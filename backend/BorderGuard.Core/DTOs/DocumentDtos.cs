namespace BorderGuard.Core.DTOs;

public class DocumentListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
    public string UploadedByLogin { get; set; } = string.Empty;
}

public class DocumentCategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public int DocumentCount { get; set; }
}

public class DocumentCategoryCreateDto
{
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
