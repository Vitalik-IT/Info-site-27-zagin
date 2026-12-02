namespace BorderGuard.Core.Entities;

public class DetentionResult
{
    public int Id { get; set; }
    public int ActivityResultId { get; set; }
    public ActivityResult ActivityResult { get; set; } = null!;
    public int ArticleId { get; set; }
    public Article Article { get; set; } = null!;
    public int Count { get; set; }
}
