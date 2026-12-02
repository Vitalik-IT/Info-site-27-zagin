namespace BorderGuard.Core.Entities;

public class ActivityResult
{
    public int Id { get; set; }
    public int InspectorId { get; set; }
    public Inspector Inspector { get; set; } = null!;
    public int SubdivisionId { get; set; }
    public Subdivision Subdivision { get; set; } = null!;
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public int ReceivedInfoCount { get; set; }
    public int VerifiedInfoCount { get; set; }
    public int RealizedInfoCount { get; set; }
    public string? NonRealizationReasons { get; set; }
    public string? OtherWork { get; set; }
    public string? PreventiveWork { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<DetentionResult> DetentionResults { get; set; } = new List<DetentionResult>();
}
