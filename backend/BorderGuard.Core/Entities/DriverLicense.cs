namespace BorderGuard.Core.Entities;

public class DriverLicense
{
    public int Id { get; set; }
    public int InspectorId { get; set; }
    public Inspector Inspector { get; set; } = null!;
    public string Category { get; set; } = string.Empty; // A, B, C etc.
    public DateTime ObtainedDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? TrainingUntil { get; set; }
}
