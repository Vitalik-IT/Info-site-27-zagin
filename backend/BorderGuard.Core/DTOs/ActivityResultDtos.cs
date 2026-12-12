namespace BorderGuard.Core.DTOs;

public class ActivityResultListDto
{
    public int Id { get; set; }
    public int InspectorId { get; set; }
    public string InspectorFullName { get; set; } = string.Empty;
    public int SubdivisionId { get; set; }
    public string SubdivisionName { get; set; } = string.Empty;
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public int ReceivedInfoCount { get; set; }
    public int VerifiedInfoCount { get; set; }
    public int RealizedInfoCount { get; set; }
    public int TotalDetentions { get; set; }
    public string? NonRealizationReasons { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class ActivityResultDetailDto
{
    public int Id { get; set; }
    public int InspectorId { get; set; }
    public string InspectorFullName { get; set; } = string.Empty;
    public int SubdivisionId { get; set; }
    public string SubdivisionName { get; set; } = string.Empty;
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public int ReceivedInfoCount { get; set; }
    public int VerifiedInfoCount { get; set; }
    public int RealizedInfoCount { get; set; }
    public string? NonRealizationReasons { get; set; }
    public string? OtherWork { get; set; }
    public string? PreventiveWork { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<DetentionResultDto> DetentionResults { get; set; } = new();
}

public class ActivityResultCreateDto
{
    public int InspectorId { get; set; }
    public int SubdivisionId { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public int ReceivedInfoCount { get; set; }
    public int VerifiedInfoCount { get; set; }
    public int RealizedInfoCount { get; set; }
    public string? NonRealizationReasons { get; set; }
    public string? OtherWork { get; set; }
    public string? PreventiveWork { get; set; }
    public List<DetentionResultCreateDto> DetentionResults { get; set; } = new();
}

public class DetentionResultDto
{
    public int Id { get; set; }
    public int ArticleId { get; set; }
    public string ArticleCode { get; set; } = string.Empty;
    public string ArticleDescription { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class DetentionResultCreateDto
{
    public int ArticleId { get; set; }
    public int Count { get; set; }
}

public class ArticleDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class ArticleCreateDto
{
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class StaffingUpdateDto
{
    public int Authorized { get; set; }
    public int Actual { get; set; }
}

public class StaffingCreateDto
{
    public int SubdivisionId { get; set; }
    public string ResourceType { get; set; } = string.Empty;
    public int Authorized { get; set; }
    public int Actual { get; set; }
}
