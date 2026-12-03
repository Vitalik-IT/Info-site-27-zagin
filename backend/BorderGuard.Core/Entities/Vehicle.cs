namespace BorderGuard.Core.Entities;

public class Vehicle
{
    public int Id { get; set; }
    public int SubdivisionId { get; set; }
    public Subdivision Subdivision { get; set; } = null!;
    public int VehicleTypeId { get; set; }
    public VehicleType VehicleType { get; set; } = null!;
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string RegistrationNumber { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int? Year { get; set; }
    public ICollection<InspectorVehicle> InspectorVehicles { get; set; } = new List<InspectorVehicle>();
}
