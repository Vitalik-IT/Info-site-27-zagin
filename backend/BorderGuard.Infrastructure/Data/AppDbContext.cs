using BorderGuard.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Subdivision> Subdivisions => Set<Subdivision>();
    public DbSet<Position> Positions => Set<Position>();
    public DbSet<Inspector> Inspectors => Set<Inspector>();
    public DbSet<DriverLicense> DriverLicenses => Set<DriverLicense>();
    public DbSet<VehicleType> VehicleTypes => Set<VehicleType>();
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();
    public DbSet<InspectorVehicle> InspectorVehicles => Set<InspectorVehicle>();
    public DbSet<Staffing> Staffings => Set<Staffing>();
    public DbSet<ActivityResult> ActivityResults => Set<ActivityResult>();
    public DbSet<DetentionResult> DetentionResults => Set<DetentionResult>();
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<DocumentCategory> DocumentCategories => Set<DocumentCategory>();
    public DbSet<Document> Documents => Set<Document>();
    public DbSet<PageBackground> PageBackgrounds => Set<PageBackground>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<ReportNote> ReportNotes => Set<ReportNote>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Role
        modelBuilder.Entity<Role>(e =>
        {
            e.HasKey(r => r.Id);
            e.Property(r => r.Name).HasMaxLength(50).IsRequired();
            e.HasData(
                new Role { Id = 1, Name = "Admin" },
                new Role { Id = 2, Name = "Chief" },
                new Role { Id = 3, Name = "Inspector" }
            );
        });

        // User
        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(u => u.Id);
            e.Property(u => u.Login).HasMaxLength(100).IsRequired();
            e.HasIndex(u => u.Login).IsUnique();
            e.Property(u => u.PasswordHash).IsRequired();
            e.HasOne(u => u.Role).WithMany(r => r.Users).HasForeignKey(u => u.RoleId);
            e.HasOne(u => u.Subdivision).WithMany(s => s.Users).HasForeignKey(u => u.SubdivisionId);
        });

        // Subdivision
        modelBuilder.Entity<Subdivision>(e =>
        {
            e.HasKey(s => s.Id);
            e.Property(s => s.Name).HasMaxLength(200).IsRequired();
            e.Property(s => s.Type).HasMaxLength(10);
            e.HasOne(s => s.Parent)
                .WithMany(s => s.Children)
                .HasForeignKey(s => s.ParentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Position
        modelBuilder.Entity<Position>(e =>
        {
            e.HasKey(p => p.Id);
            e.Property(p => p.Title).HasMaxLength(200).IsRequired();
        });

        // Inspector
        modelBuilder.Entity<Inspector>(e =>
        {
            e.HasKey(i => i.Id);
            e.Property(i => i.MilitaryRank).HasMaxLength(100);
            e.Property(i => i.LastName).HasMaxLength(100).IsRequired();
            e.Property(i => i.FirstName).HasMaxLength(100).IsRequired();
            e.Property(i => i.Patronymic).HasMaxLength(100);
            e.HasOne(i => i.Subdivision).WithMany(s => s.Inspectors).HasForeignKey(i => i.SubdivisionId);
            e.HasOne(i => i.Position).WithMany(p => p.Inspectors).HasForeignKey(i => i.PositionId);
            e.HasOne(i => i.User).WithOne(u => u.Inspector).HasForeignKey<Inspector>(i => i.UserId);
        });

        // DriverLicense
        modelBuilder.Entity<DriverLicense>(e =>
        {
            e.HasKey(d => d.Id);
            e.Property(d => d.Category).HasMaxLength(100).IsRequired();
            e.Property(d => d.Status).HasMaxLength(50);
            e.HasOne(d => d.Inspector).WithMany(i => i.DriverLicenses).HasForeignKey(d => d.InspectorId);
        });

        // VehicleType
        modelBuilder.Entity<VehicleType>(e =>
        {
            e.HasKey(v => v.Id);
            e.Property(v => v.Name).HasMaxLength(100).IsRequired();
        });

        // Vehicle
        modelBuilder.Entity<Vehicle>(e =>
        {
            e.HasKey(v => v.Id);
            e.Property(v => v.Brand).HasMaxLength(100);
            e.Property(v => v.Model).HasMaxLength(100);
            e.Property(v => v.RegistrationNumber).HasMaxLength(50);
            e.Property(v => v.Color).HasMaxLength(50);
            e.HasOne(v => v.Subdivision).WithMany(s => s.Vehicles).HasForeignKey(v => v.SubdivisionId);
            e.HasOne(v => v.VehicleType).WithMany(t => t.Vehicles).HasForeignKey(v => v.VehicleTypeId);
        });

        // InspectorVehicle
        modelBuilder.Entity<InspectorVehicle>(e =>
        {
            e.HasKey(iv => iv.Id);
            e.HasOne(iv => iv.Inspector).WithMany(i => i.InspectorVehicles).HasForeignKey(iv => iv.InspectorId);
            e.HasOne(iv => iv.Vehicle).WithMany(v => v.InspectorVehicles).HasForeignKey(iv => iv.VehicleId);
        });

        // Staffing
        modelBuilder.Entity<Staffing>(e =>
        {
            e.HasKey(s => s.Id);
            e.Property(s => s.ResourceType).HasMaxLength(100).IsRequired();
            e.Ignore(s => s.Percentage);
            e.HasOne(s => s.Subdivision).WithMany(sub => sub.Staffings).HasForeignKey(s => s.SubdivisionId);
        });

        // ActivityResult
        modelBuilder.Entity<ActivityResult>(e =>
        {
            e.HasKey(a => a.Id);
            e.HasOne(a => a.Inspector).WithMany(i => i.ActivityResults).HasForeignKey(a => a.InspectorId);
            e.HasOne(a => a.Subdivision).WithMany(s => s.ActivityResults).HasForeignKey(a => a.SubdivisionId);
        });

        // Article
        modelBuilder.Entity<Article>(e =>
        {
            e.HasKey(a => a.Id);
            e.Property(a => a.Code).HasMaxLength(50).IsRequired();
            e.Property(a => a.Description).HasMaxLength(500);
        });

        // DetentionResult
        modelBuilder.Entity<DetentionResult>(e =>
        {
            e.HasKey(d => d.Id);
            e.HasOne(d => d.ActivityResult).WithMany(a => a.DetentionResults).HasForeignKey(d => d.ActivityResultId);
            e.HasOne(d => d.Article).WithMany(a => a.DetentionResults).HasForeignKey(d => d.ArticleId);
        });

        // DocumentCategory
        modelBuilder.Entity<DocumentCategory>(e =>
        {
            e.HasKey(dc => dc.Id);
            e.Property(dc => dc.Name).HasMaxLength(200).IsRequired();
        });

        // Document
        modelBuilder.Entity<Document>(e =>
        {
            e.HasKey(d => d.Id);
            e.Property(d => d.Title).HasMaxLength(500).IsRequired();
            e.Property(d => d.FilePath).HasMaxLength(1000).IsRequired();
            e.Property(d => d.FileType).HasMaxLength(20);
            e.HasOne(d => d.Category).WithMany(c => c.Documents).HasForeignKey(d => d.CategoryId);
            e.HasOne(d => d.UploadedByUser).WithMany(u => u.UploadedDocuments).HasForeignKey(d => d.UploadedByUserId);
        });

        // PageBackground
        modelBuilder.Entity<PageBackground>(e =>
        {
            e.HasKey(p => p.Id);
            e.Property(p => p.PageName).HasMaxLength(100).IsRequired();
            e.Property(p => p.ImagePath).HasMaxLength(500).IsRequired();
        });

        // AuditLog
        modelBuilder.Entity<AuditLog>(e =>
        {
            e.HasKey(a => a.Id);
            e.Property(a => a.Action).HasMaxLength(200).IsRequired();
            e.Property(a => a.EntityType).HasMaxLength(100);
            e.HasOne(a => a.User).WithMany(u => u.AuditLogs).HasForeignKey(a => a.UserId);
        });

        // ReportNote
        modelBuilder.Entity<ReportNote>(e =>
        {
            e.HasKey(r => r.Id);
            e.Property(r => r.Content).IsRequired();
            e.HasOne(r => r.Subdivision).WithMany().HasForeignKey(r => r.SubdivisionId).OnDelete(DeleteBehavior.SetNull);
            e.HasOne(r => r.User).WithMany().HasForeignKey(r => r.UserId).OnDelete(DeleteBehavior.SetNull);
            e.HasIndex(r => new { r.SubdivisionId, r.PeriodStart, r.PeriodEnd }).IsUnique();
        });
    }
}
