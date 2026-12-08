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
public class VehiclesController : ControllerBase
{
    private readonly AppDbContext _context;

    public VehiclesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? subdivisionId, [FromQuery] int page = 0, [FromQuery] int pageSize = 20)
    {
        var query = _context.Vehicles
            .Include(v => v.VehicleType)
            .Include(v => v.InspectorVehicles).ThenInclude(iv => iv.Inspector)
            .AsQueryable();

        if (subdivisionId.HasValue)
            query = query.Where(v => v.SubdivisionId == subdivisionId.Value);

        var projection = query
            .OrderBy(v => v.Brand).ThenBy(v => v.Model)
            .Select(v => new VehicleDto
            {
                Id = v.Id,
                SubdivisionId = v.SubdivisionId,
                VehicleTypeId = v.VehicleTypeId,
                VehicleTypeName = v.VehicleType.Name,
                Brand = v.Brand,
                Model = v.Model,
                RegistrationNumber = v.RegistrationNumber,
                Color = v.Color,
                Year = v.Year,
                AssignedInspectors = v.InspectorVehicles.Select(iv => new VehicleAssignedInspectorDto
                {
                    InspectorVehicleId = iv.Id,
                    InspectorId = iv.InspectorId,
                    FullName = $"{iv.Inspector.LastName} {iv.Inspector.FirstName} {iv.Inspector.Patronymic}".Trim()
                }).ToList()
            });

        if (page > 0)
        {
            var totalCount = await query.CountAsync();
            var items = await projection.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return Ok(new BorderGuard.Core.DTOs.PaginatedResult<VehicleDto>
            {
                Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize
            });
        }

        return Ok(await projection.ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var vehicle = await _context.Vehicles
            .Include(v => v.VehicleType)
            .Include(v => v.InspectorVehicles).ThenInclude(iv => iv.Inspector)
            .Where(v => v.Id == id)
            .Select(v => new VehicleDto
            {
                Id = v.Id,
                SubdivisionId = v.SubdivisionId,
                VehicleTypeId = v.VehicleTypeId,
                VehicleTypeName = v.VehicleType.Name,
                Brand = v.Brand,
                Model = v.Model,
                RegistrationNumber = v.RegistrationNumber,
                Color = v.Color,
                Year = v.Year,
                AssignedInspectors = v.InspectorVehicles.Select(iv => new VehicleAssignedInspectorDto
                {
                    InspectorVehicleId = iv.Id,
                    InspectorId = iv.InspectorId,
                    FullName = $"{iv.Inspector.LastName} {iv.Inspector.FirstName} {iv.Inspector.Patronymic}".Trim()
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (vehicle == null)
            return NotFound();

        return Ok(vehicle);
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] VehicleCreateDto dto)
    {
        var vehicle = new Vehicle
        {
            SubdivisionId = dto.SubdivisionId,
            VehicleTypeId = dto.VehicleTypeId,
            Brand = dto.Brand,
            Model = dto.Model,
            RegistrationNumber = dto.RegistrationNumber,
            Color = dto.Color,
            Year = dto.Year
        };

        _context.Vehicles.Add(vehicle);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = vehicle.Id }, new { vehicle.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] VehicleUpdateDto dto)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null)
            return NotFound();

        vehicle.VehicleTypeId = dto.VehicleTypeId;
        vehicle.Brand = dto.Brand;
        vehicle.Model = dto.Model;
        vehicle.RegistrationNumber = dto.RegistrationNumber;
        vehicle.Color = dto.Color;
        vehicle.Year = dto.Year;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null)
            return NotFound();

        _context.Vehicles.Remove(vehicle);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPost("{id}/assign")]
    public async Task<IActionResult> Assign(int id, [FromBody] VehicleAssignDto dto)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null)
            return NotFound();

        var inspector = await _context.Inspectors.FindAsync(dto.InspectorId);
        if (inspector == null)
            return BadRequest("Inspector not found");

        var exists = await _context.InspectorVehicles
            .AnyAsync(iv => iv.VehicleId == id && iv.InspectorId == dto.InspectorId);
        if (exists)
            return BadRequest("Already assigned");

        var iv = new InspectorVehicle
        {
            InspectorId = dto.InspectorId,
            VehicleId = id
        };

        _context.InspectorVehicles.Add(iv);
        await _context.SaveChangesAsync();
        return Ok(new { iv.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpDelete("{id}/unassign/{inspectorId}")]
    public async Task<IActionResult> Unassign(int id, int inspectorId)
    {
        var iv = await _context.InspectorVehicles
            .FirstOrDefaultAsync(x => x.VehicleId == id && x.InspectorId == inspectorId);
        if (iv == null)
            return NotFound();

        _context.InspectorVehicles.Remove(iv);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
