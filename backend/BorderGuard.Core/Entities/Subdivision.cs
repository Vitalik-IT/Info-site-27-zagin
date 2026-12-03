namespace BorderGuard.Core.Entities;

public class Subdivision
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // А or Б
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public int? ParentId { get; set; }
    public Subdivision? Parent { get; set; }
    public ICollection<Subdivision> Children { get; set; } = new List<Subdivision>();
    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Inspector> Inspectors { get; set; } = new List<Inspector>();
    public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
    public ICollection<Staffing> Staffings { get; set; } = new List<Staffing>();
    public ICollection<ActivityResult> ActivityResults { get; set; } = new List<ActivityResult>();
}
