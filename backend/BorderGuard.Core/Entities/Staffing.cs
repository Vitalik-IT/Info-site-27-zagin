namespace BorderGuard.Core.Entities;

public class Staffing
{
    public int Id { get; set; }
    public int SubdivisionId { get; set; }
    public Subdivision Subdivision { get; set; } = null!;
    public string ResourceType { get; set; } = string.Empty;
    public int Authorized { get; set; }
    public int Actual { get; set; }
    public double Percentage => Authorized > 0 ? (double)Actual / Authorized * 100 : 0;
}
