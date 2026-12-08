using BorderGuard.Core.Entities;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminController(AppDbContext db) => _db = db;

    // ─── Users ───

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] int page = 0, [FromQuery] int pageSize = 20)
    {
        var query = _db.Users
            .Include(u => u.Role)
            .Include(u => u.Subdivision)
            .Include(u => u.Inspector)
            .OrderBy(u => u.Id);

        if (page > 0)
        {
            var totalCount = await _db.Users.CountAsync();
            var items = await query
                .Skip((page - 1) * pageSize).Take(pageSize)
                .Select(u => new
                {
                    u.Id, u.Login, RoleId = u.RoleId, RoleName = u.Role.Name,
                    SubdivisionId = u.SubdivisionId,
                    SubdivisionName = u.Subdivision != null ? u.Subdivision.Name : null,
                    InspectorId = u.Inspector != null ? (int?)u.Inspector.Id : null,
                    InspectorName = u.Inspector != null ? $"{u.Inspector.LastName} {u.Inspector.FirstName} {u.Inspector.Patronymic}".Trim() : null,
                    u.IsActive,
                }).ToListAsync();
            return Ok(new { items, totalCount, page, pageSize, totalPages = (int)Math.Ceiling((double)totalCount / pageSize) });
        }

        var users = await query
            .Select(u => new
            {
                u.Id, u.Login, RoleId = u.RoleId, RoleName = u.Role.Name,
                SubdivisionId = u.SubdivisionId,
                SubdivisionName = u.Subdivision != null ? u.Subdivision.Name : null,
                InspectorId = u.Inspector != null ? (int?)u.Inspector.Id : null,
                InspectorName = u.Inspector != null ? $"{u.Inspector.LastName} {u.Inspector.FirstName} {u.Inspector.Patronymic}".Trim() : null,
                u.IsActive,
            }).ToListAsync();

        return Ok(users);
    }

    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Login) || request.Login.Trim().Length < 3)
            return BadRequest(new { error = "Логін повинен містити мінімум 3 символи" });

        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            return BadRequest(new { error = "Пароль повинен містити мінімум 6 символів" });

        if (await _db.Users.AnyAsync(u => u.Login == request.Login))
            return BadRequest(new { error = "Користувач з таким логіном вже існує" });

        var user = new User
        {
            Login = request.Login,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            RoleId = request.RoleId,
            SubdivisionId = request.SubdivisionId,
            IsActive = true,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        // Link inspector to user if specified
        if (request.InspectorId.HasValue)
        {
            var inspector = await _db.Inspectors.FindAsync(request.InspectorId.Value);
            if (inspector != null)
            {
                inspector.UserId = user.Id;
                await _db.SaveChangesAsync();
            }
        }

        return Ok(new { id = user.Id });
    }

    [HttpPut("users/{id}")]
    public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserRequest request)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.Login = request.Login;
        user.RoleId = request.RoleId;
        user.SubdivisionId = request.SubdivisionId;

        // Unlink old inspector
        var oldInspector = await _db.Inspectors.FirstOrDefaultAsync(i => i.UserId == id);
        if (oldInspector != null && oldInspector.Id != request.InspectorId)
        {
            oldInspector.UserId = null;
        }

        // Link new inspector
        if (request.InspectorId.HasValue)
        {
            var newInspector = await _db.Inspectors.FindAsync(request.InspectorId.Value);
            if (newInspector != null)
            {
                newInspector.UserId = user.Id;
            }
        }

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("users/{id}/toggle")]
    public async Task<IActionResult> ToggleUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.IsActive = !user.IsActive;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("users/{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetPasswordRequest request)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // ─── Roles ───

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles()
    {
        var roles = await _db.Roles
            .OrderBy(r => r.Id)
            .Select(r => new { r.Id, r.Name })
            .ToListAsync();

        return Ok(roles);
    }

    // ─── Audit Log ───

    [HttpGet("audit-log")]
    public async Task<IActionResult> GetAuditLog(
        [FromQuery] int? userId,
        [FromQuery] string? entityType,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var query = _db.AuditLogs
            .Include(a => a.User)
            .AsQueryable();

        if (userId.HasValue)
            query = query.Where(a => a.UserId == userId.Value);
        if (!string.IsNullOrEmpty(entityType))
            query = query.Where(a => a.EntityType == entityType);

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(a => a.Timestamp)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new
            {
                a.Id,
                a.UserId,
                UserLogin = a.User.Login,
                a.Action,
                a.EntityType,
                a.EntityId,
                a.Details,
                a.Timestamp,
            })
            .ToListAsync();

        return Ok(new { items, total, page, pageSize });
    }

    // ─── Inspectors (for user linking) ───

    [HttpGet("inspectors")]
    public async Task<IActionResult> GetInspectorsForLinking()
    {
        var inspectors = await _db.Inspectors
            .Include(i => i.Subdivision)
            .Include(i => i.Position)
            .Where(i => !i.IsVacant)
            .OrderBy(i => i.LastName)
            .Select(i => new
            {
                i.Id,
                FullName = $"{i.LastName} {i.FirstName} {i.Patronymic}".Trim(),
                PositionTitle = i.Position.Title,
                SubdivisionName = i.Subdivision.Name,
                i.UserId,
            })
            .ToListAsync();

        return Ok(inspectors);
    }

    // ─── Subdivisions ───

    [HttpGet("subdivisions")]
    public async Task<IActionResult> GetSubdivisions()
    {
        var subdivisions = await _db.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Include(s => s.Parent)
            .Include(s => s.Children.Where(c => c.IsActive))
            .Include(s => s.Inspectors)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                s.SortOrder,
                s.IsActive,
                s.ParentId,
                ParentName = s.Parent != null ? s.Parent.Name : null,
                InspectorCount = s.Inspectors.Count(i => !i.IsVacant),
                ChildrenCount = s.Children.Count(c => c.IsActive),
            })
            .ToListAsync();

        return Ok(subdivisions);
    }

    [HttpPost("subdivisions")]
    public async Task<IActionResult> CreateSubdivision([FromBody] CreateSubdivisionRequest request)
    {
        if (request.ParentId.HasValue)
        {
            var parent = await _db.Subdivisions.FindAsync(request.ParentId.Value);
            if (parent == null)
                return BadRequest(new { error = "Батьківський підрозділ не знайдено" });
        }

        var subdivision = new Subdivision
        {
            Name = request.Name,
            Type = request.Type,
            SortOrder = request.SortOrder,
            ParentId = request.ParentId,
            IsActive = true,
        };

        _db.Subdivisions.Add(subdivision);
        await _db.SaveChangesAsync();
        return Ok(new { id = subdivision.Id });
    }

    [HttpPut("subdivisions/{id}")]
    public async Task<IActionResult> UpdateSubdivision(int id, [FromBody] UpdateSubdivisionRequest request)
    {
        var subdivision = await _db.Subdivisions.FindAsync(id);
        if (subdivision == null) return NotFound();

        subdivision.Name = request.Name;
        subdivision.Type = request.Type;
        subdivision.SortOrder = request.SortOrder;
        subdivision.ParentId = request.ParentId;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("subdivisions/{id}")]
    public async Task<IActionResult> DeleteSubdivision(int id)
    {
        var subdivision = await _db.Subdivisions
            .Include(s => s.Inspectors)
            .Include(s => s.Children)
            .FirstOrDefaultAsync(s => s.Id == id);
        if (subdivision == null) return NotFound();

        if (subdivision.Inspectors.Any())
            return BadRequest(new { error = $"Неможливо видалити: підрозділ має {subdivision.Inspectors.Count} інспектор(ів)" });

        if (subdivision.Children.Any(c => c.IsActive))
            return BadRequest(new { error = $"Неможливо видалити: підрозділ має {subdivision.Children.Count(c => c.IsActive)} дочірніх підрозділів" });

        subdivision.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // ─── DTOs ───

    public class CreateUserRequest
    {
        public string Login { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public int RoleId { get; set; }
        public int? SubdivisionId { get; set; }
        public int? InspectorId { get; set; }
    }

    public class UpdateUserRequest
    {
        public string Login { get; set; } = string.Empty;
        public int RoleId { get; set; }
        public int? SubdivisionId { get; set; }
        public int? InspectorId { get; set; }
    }

    public class ResetPasswordRequest
    {
        public string NewPassword { get; set; } = string.Empty;
    }

    public class CreateSubdivisionRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public int SortOrder { get; set; }
        public int? ParentId { get; set; }
    }

    public class UpdateSubdivisionRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public int SortOrder { get; set; }
        public int? ParentId { get; set; }
    }
}
