namespace BorderGuard.Core.Entities;

public class User
{
    public int Id { get; set; }
    public string Login { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public int RoleId { get; set; }
    public Role Role { get; set; } = null!;
    public int? SubdivisionId { get; set; }
    public Subdivision? Subdivision { get; set; }
    public bool IsActive { get; set; } = true;
    public Inspector? Inspector { get; set; }
    public ICollection<Document> UploadedDocuments { get; set; } = new List<Document>();
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
}
