namespace BorderGuard.Core.Entities;

public class Article
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<DetentionResult> DetentionResults { get; set; } = new List<DetentionResult>();
}
