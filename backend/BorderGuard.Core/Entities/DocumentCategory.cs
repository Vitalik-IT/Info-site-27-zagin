namespace BorderGuard.Core.Entities;

public class DocumentCategory
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public ICollection<Document> Documents { get; set; } = new List<Document>();
}
