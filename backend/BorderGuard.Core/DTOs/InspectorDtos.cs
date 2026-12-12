namespace BorderGuard.Core.DTOs;

public class InspectorListDto
{
    public int Id { get; set; }
    public int SubdivisionId { get; set; }
    public string SubdivisionName { get; set; } = string.Empty;
    public int PositionId { get; set; }
    public string PositionTitle { get; set; } = string.Empty;
    public string MilitaryRank { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string Patronymic { get; set; } = string.Empty;
    public string FullName => $"{LastName} {FirstName} {Patronymic}".Trim();
    public DateTime? AppointmentDate { get; set; }
    public bool IsVacant { get; set; }
}

public class InspectorDetailDto : InspectorListDto
{
    public int? UserId { get; set; }
    public List<DriverLicenseDto> DriverLicenses { get; set; } = new();
    public List<InspectorVehicleDto> Vehicles { get; set; } = new();
}

public class InspectorVehicleDto
{
    public int Id { get; set; }
    public int VehicleId { get; set; }
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string RegistrationNumber { get; set; } = string.Empty;
    public string VehicleTypeName { get; set; } = string.Empty;
}

public class InspectorCreateDto
{
    public int SubdivisionId { get; set; }
    public int PositionId { get; set; }
    public string MilitaryRank { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string Patronymic { get; set; } = string.Empty;
    public DateTime? AppointmentDate { get; set; }
    public bool IsVacant { get; set; }
}

public class InspectorUpdateDto
{
    public int SubdivisionId { get; set; }
    public int PositionId { get; set; }
    public string MilitaryRank { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string Patronymic { get; set; } = string.Empty;
    public DateTime? AppointmentDate { get; set; }
    public bool IsVacant { get; set; }
}

public class InspectorSelfUpdateDto
{
    public string MilitaryRank { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string Patronymic { get; set; } = string.Empty;
}

public class DriverLicenseDto
{
    public int Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public DateTime ObtainedDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? TrainingUntil { get; set; }
}

public class DriverLicenseCreateDto
{
    public string Category { get; set; } = string.Empty;
    public DateTime ObtainedDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? TrainingUntil { get; set; }
}

public class VehicleDto
{
    public int Id { get; set; }
    public int SubdivisionId { get; set; }
    public int VehicleTypeId { get; set; }
    public string VehicleTypeName { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string RegistrationNumber { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int? Year { get; set; }
    public List<VehicleAssignedInspectorDto> AssignedInspectors { get; set; } = new();
}

public class VehicleAssignedInspectorDto
{
    public int InspectorVehicleId { get; set; }
    public int InspectorId { get; set; }
    public string FullName { get; set; } = string.Empty;
}

public class VehicleCreateDto
{
    public int SubdivisionId { get; set; }
    public int VehicleTypeId { get; set; }
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string RegistrationNumber { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int? Year { get; set; }
}

public class VehicleUpdateDto
{
    public int VehicleTypeId { get; set; }
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string RegistrationNumber { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int? Year { get; set; }
}

public class VehicleAssignDto
{
    public int InspectorId { get; set; }
}

public class PositionDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
