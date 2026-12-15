namespace BorderGuard.Core.Entities;

public class ReportNote
{
    public int Id { get; set; }
    public int? SubdivisionId { get; set; }
    public Subdivision? Subdivision { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public int? UserId { get; set; }
    public User? User { get; set; }
}
