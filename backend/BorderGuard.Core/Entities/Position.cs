namespace BorderGuard.Core.Entities;

public class Position
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public ICollection<Inspector> Inspectors { get; set; } = new List<Inspector>();
}
