namespace BorderGuard.Core.Entities;

public class Inspector
{
    public int Id { get; set; }
    public int SubdivisionId { get; set; }
    public Subdivision Subdivision { get; set; } = null!;
    public int PositionId { get; set; }
    public Position Position { get; set; } = null!;
    public string MilitaryRank { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string Patronymic { get; set; } = string.Empty;
    public DateTime? AppointmentDate { get; set; }
    public bool IsVacant { get; set; }
    public int? UserId { get; set; }
    public User? User { get; set; }
    public ICollection<DriverLicense> DriverLicenses { get; set; } = new List<DriverLicense>();
    public ICollection<InspectorVehicle> InspectorVehicles { get; set; } = new List<InspectorVehicle>();
    public ICollection<ActivityResult> ActivityResults { get; set; } = new List<ActivityResult>();
}
