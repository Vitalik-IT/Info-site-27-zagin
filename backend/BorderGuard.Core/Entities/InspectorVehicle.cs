namespace BorderGuard.Core.Entities;

public class InspectorVehicle
{
    public int Id { get; set; }
    public int InspectorId { get; set; }
    public Inspector Inspector { get; set; } = null!;
    public int VehicleId { get; set; }
    public Vehicle Vehicle { get; set; } = null!;
}
