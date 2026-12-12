using System.Security.Claims;
using BorderGuard.Core.DTOs;
using BorderGuard.Core.Entities;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class InspectorsController : ControllerBase
{
    private readonly AppDbContext _context;

    public InspectorsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? subdivisionId, [FromQuery] int page = 0, [FromQuery] int pageSize = 20)
    {
        var query = _context.Inspectors
            .Include(i => i.Position)
            .Include(i => i.Subdivision)
            .AsQueryable();

        if (subdivisionId.HasValue)
            query = query.Where(i => i.SubdivisionId == subdivisionId.Value);

        var projection = query
            .OrderBy(i => i.Position.SortOrder)
            .Select(i => new InspectorListDto
            {
                Id = i.Id,
                SubdivisionId = i.SubdivisionId,
                SubdivisionName = i.Subdivision.Name,
                PositionId = i.PositionId,
                PositionTitle = i.Position.Title,
                MilitaryRank = i.MilitaryRank,
                LastName = i.LastName,
                FirstName = i.FirstName,
                Patronymic = i.Patronymic,
                AppointmentDate = i.AppointmentDate,
                IsVacant = i.IsVacant
            });

        if (page > 0)
        {
            var totalCount = await query.CountAsync();
            var items = await projection.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return Ok(new BorderGuard.Core.DTOs.PaginatedResult<InspectorListDto>
            {
                Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize
            });
        }

        return Ok(await projection.ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var inspector = await _context.Inspectors
            .Include(i => i.Position)
            .Include(i => i.Subdivision)
            .Include(i => i.DriverLicenses)
            .Include(i => i.InspectorVehicles).ThenInclude(iv => iv.Vehicle).ThenInclude(v => v.VehicleType)
            .Where(i => i.Id == id)
            .Select(i => new InspectorDetailDto
            {
                Id = i.Id,
                SubdivisionId = i.SubdivisionId,
                SubdivisionName = i.Subdivision.Name,
                PositionId = i.PositionId,
                PositionTitle = i.Position.Title,
                MilitaryRank = i.MilitaryRank,
                LastName = i.LastName,
                FirstName = i.FirstName,
                Patronymic = i.Patronymic,
                AppointmentDate = i.AppointmentDate,
                IsVacant = i.IsVacant,
                UserId = i.UserId,
                DriverLicenses = i.DriverLicenses.Select(d => new DriverLicenseDto
                {
                    Id = d.Id,
                    Category = d.Category,
                    ObtainedDate = d.ObtainedDate,
                    Status = d.Status,
                    TrainingUntil = d.TrainingUntil
                }).ToList(),
                Vehicles = i.InspectorVehicles.Select(iv => new InspectorVehicleDto
                {
                    Id = iv.Id,
                    VehicleId = iv.VehicleId,
                    Brand = iv.Vehicle.Brand,
                    Model = iv.Vehicle.Model,
                    RegistrationNumber = iv.Vehicle.RegistrationNumber,
                    VehicleTypeName = iv.Vehicle.VehicleType.Name
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (inspector == null)
            return NotFound();

        return Ok(inspector);
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] InspectorCreateDto dto)
    {
        var inspector = new Inspector
        {
            SubdivisionId = dto.SubdivisionId,
            PositionId = dto.PositionId,
            MilitaryRank = dto.MilitaryRank,
            LastName = dto.LastName,
            FirstName = dto.FirstName,
            Patronymic = dto.Patronymic,
            AppointmentDate = dto.AppointmentDate.HasValue
                ? DateTime.SpecifyKind(dto.AppointmentDate.Value, DateTimeKind.Utc)
                : null,
            IsVacant = dto.IsVacant
        };

        _context.Inspectors.Add(inspector);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = inspector.Id }, new { inspector.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] InspectorUpdateDto dto)
    {
        var inspector = await _context.Inspectors.FindAsync(id);
        if (inspector == null)
            return NotFound();

        inspector.SubdivisionId = dto.SubdivisionId;
        inspector.PositionId = dto.PositionId;
        inspector.MilitaryRank = dto.MilitaryRank;
        inspector.LastName = dto.LastName;
        inspector.FirstName = dto.FirstName;
        inspector.Patronymic = dto.Patronymic;
        inspector.AppointmentDate = dto.AppointmentDate.HasValue
            ? DateTime.SpecifyKind(dto.AppointmentDate.Value, DateTimeKind.Utc)
            : null;
        inspector.IsVacant = dto.IsVacant;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var inspector = await _context.Inspectors.FindAsync(id);
        if (inspector == null)
            return NotFound();

        _context.Inspectors.Remove(inspector);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // Self-update: inspector can update their own profile
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var inspector = await _context.Inspectors
            .Include(i => i.Position)
            .Include(i => i.Subdivision)
            .Include(i => i.DriverLicenses)
            .Include(i => i.InspectorVehicles).ThenInclude(iv => iv.Vehicle).ThenInclude(v => v.VehicleType)
            .Where(i => i.UserId == userId)
            .Select(i => new InspectorDetailDto
            {
                Id = i.Id,
                SubdivisionId = i.SubdivisionId,
                SubdivisionName = i.Subdivision.Name,
                PositionId = i.PositionId,
                PositionTitle = i.Position.Title,
                MilitaryRank = i.MilitaryRank,
                LastName = i.LastName,
                FirstName = i.FirstName,
                Patronymic = i.Patronymic,
                AppointmentDate = i.AppointmentDate,
                IsVacant = i.IsVacant,
                UserId = i.UserId,
                DriverLicenses = i.DriverLicenses.Select(d => new DriverLicenseDto
                {
                    Id = d.Id,
                    Category = d.Category,
                    ObtainedDate = d.ObtainedDate,
                    Status = d.Status,
                    TrainingUntil = d.TrainingUntil
                }).ToList(),
                Vehicles = i.InspectorVehicles.Select(iv => new InspectorVehicleDto
                {
                    Id = iv.Id,
                    VehicleId = iv.VehicleId,
                    Brand = iv.Vehicle.Brand,
                    Model = iv.Vehicle.Model,
                    RegistrationNumber = iv.Vehicle.RegistrationNumber,
                    VehicleTypeName = iv.Vehicle.VehicleType.Name
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (inspector == null)
            return NotFound("Профіль інспектора не знайдено. Зверніться до адміністратора.");

        return Ok(inspector);
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMyProfile([FromBody] InspectorSelfUpdateDto dto)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var inspector = await _context.Inspectors.FirstOrDefaultAsync(i => i.UserId == userId);
        if (inspector == null)
            return NotFound("Профіль інспектора не знайдено");

        inspector.MilitaryRank = dto.MilitaryRank;
        inspector.LastName = dto.LastName;
        inspector.FirstName = dto.FirstName;
        inspector.Patronymic = dto.Patronymic;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpPost("me/driver-licenses")]
    public async Task<IActionResult> AddMyDriverLicense([FromBody] DriverLicenseCreateDto dto)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var inspector = await _context.Inspectors.FirstOrDefaultAsync(i => i.UserId == userId);
        if (inspector == null)
            return NotFound("Профіль інспектора не знайдено");

        var license = new DriverLicense
        {
            InspectorId = inspector.Id,
            Category = dto.Category,
            ObtainedDate = DateTime.SpecifyKind(dto.ObtainedDate, DateTimeKind.Utc),
            Status = dto.Status,
            TrainingUntil = dto.TrainingUntil.HasValue
                ? DateTime.SpecifyKind(dto.TrainingUntil.Value, DateTimeKind.Utc)
                : null
        };

        _context.DriverLicenses.Add(license);
        await _context.SaveChangesAsync();
        return Ok(new { license.Id });
    }

    [Authorize]
    [HttpDelete("me/driver-licenses/{licenseId}")]
    public async Task<IActionResult> RemoveMyDriverLicense(int licenseId)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var inspector = await _context.Inspectors.FirstOrDefaultAsync(i => i.UserId == userId);
        if (inspector == null)
            return NotFound("Профіль інспектора не знайдено");

        var license = await _context.DriverLicenses
            .FirstOrDefaultAsync(d => d.Id == licenseId && d.InspectorId == inspector.Id);
        if (license == null)
            return NotFound();

        _context.DriverLicenses.Remove(license);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPost("{id}/driver-licenses")]
    public async Task<IActionResult> AddDriverLicense(int id, [FromBody] DriverLicenseCreateDto dto)
    {
        var inspector = await _context.Inspectors.FindAsync(id);
        if (inspector == null)
            return NotFound();

        var license = new DriverLicense
        {
            InspectorId = id,
            Category = dto.Category,
            ObtainedDate = DateTime.SpecifyKind(dto.ObtainedDate, DateTimeKind.Utc),
            Status = dto.Status,
            TrainingUntil = dto.TrainingUntil.HasValue
                ? DateTime.SpecifyKind(dto.TrainingUntil.Value, DateTimeKind.Utc)
                : null
        };

        _context.DriverLicenses.Add(license);
        await _context.SaveChangesAsync();
        return Ok(new { license.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpDelete("{id}/driver-licenses/{licenseId}")]
    public async Task<IActionResult> RemoveDriverLicense(int id, int licenseId)
    {
        var license = await _context.DriverLicenses
            .FirstOrDefaultAsync(d => d.Id == licenseId && d.InspectorId == id);
        if (license == null)
            return NotFound();

        _context.DriverLicenses.Remove(license);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
