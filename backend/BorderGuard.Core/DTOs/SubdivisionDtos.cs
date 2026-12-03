namespace BorderGuard.Core.DTOs;

public class SubdivisionListDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
    public int? ParentId { get; set; }
    public int InspectorCount { get; set; }
    public int VacantCount { get; set; }
    public List<StaffingDto> Staffings { get; set; } = new();
    public List<SubdivisionListDto> Children { get; set; } = new();
}

public class SubdivisionDetailDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
    public int? ParentId { get; set; }
    public string? ParentName { get; set; }
    public List<SubdivisionListDto> Children { get; set; } = new();
    public List<InspectorListDto> Inspectors { get; set; } = new();
    public List<StaffingDto> Staffings { get; set; } = new();
    public List<VehicleDto> Vehicles { get; set; } = new();
}

public class SubdivisionCreateDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public int? ParentId { get; set; }
}

public class SubdivisionUpdateDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
    public int? ParentId { get; set; }
}

public class StaffingDto
{
    public int Id { get; set; }
    public string ResourceType { get; set; } = string.Empty;
    public int Authorized { get; set; }
    public int Actual { get; set; }
    public double Percentage { get; set; }
}
