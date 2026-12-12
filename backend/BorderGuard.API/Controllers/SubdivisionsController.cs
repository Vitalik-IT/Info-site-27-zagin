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
public class SubdivisionsController : ControllerBase
{
    private readonly AppDbContext _context;

    public SubdivisionsController(AppDbContext context)
    {
        _context = context;
    }

    // GET /api/subdivisions — returns only VPS (ParentId == null) with aggregated data from all VIPS children
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var vpsList = await _context.Subdivisions
            .Where(s => s.IsActive && s.ParentId == null)
            .OrderBy(s => s.SortOrder)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Inspectors)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Staffings)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Vehicles).ThenInclude(v => v.VehicleType)
            .ToListAsync();

        var result = vpsList.Select(vps =>
        {
            var allInspectors = vps.Children.SelectMany(c => c.Inspectors).ToList();
            var allStaffings = vps.Children.SelectMany(c => c.Staffings).ToList();
            var allVehicles = vps.Children.SelectMany(c => c.Vehicles).ToList();

            // Aggregate staffings by resource type with auto-calculated Actual
            var aggregatedStaffings = allStaffings
                .GroupBy(st => st.ResourceType)
                .Select(g =>
                {
                    var authorized = g.Sum(s => s.Authorized);
                    var actual = ComputeActual(g.Key, allInspectors, allVehicles);
                    return new StaffingDto
                    {
                        Id = g.First().Id,
                        ResourceType = g.Key,
                        Authorized = authorized,
                        Actual = actual,
                        Percentage = authorized > 0 ? (double)actual / authorized * 100 : 0
                    };
                }).ToList();

            var childrenDtos = vps.Children.OrderBy(c => c.SortOrder).Select(child =>
            {
                var childInspectors = child.Inspectors.ToList();
                var childVehicles = child.Vehicles.ToList();
                return new SubdivisionListDto
                {
                    Id = child.Id,
                    Name = child.Name,
                    Type = child.Type,
                    SortOrder = child.SortOrder,
                    IsActive = child.IsActive,
                    ParentId = child.ParentId,
                    InspectorCount = childInspectors.Count(i => !i.IsVacant),
                    VacantCount = childInspectors.Count(i => i.IsVacant),
                    Staffings = child.Staffings.Select(st =>
                    {
                        var actual = ComputeActual(st.ResourceType, childInspectors, childVehicles);
                        return new StaffingDto
                        {
                            Id = st.Id,
                            ResourceType = st.ResourceType,
                            Authorized = st.Authorized,
                            Actual = actual,
                            Percentage = st.Authorized > 0 ? (double)actual / st.Authorized * 100 : 0
                        };
                    }).ToList()
                };
            }).ToList();

            return new SubdivisionListDto
            {
                Id = vps.Id,
                Name = vps.Name,
                Type = vps.Type,
                SortOrder = vps.SortOrder,
                IsActive = vps.IsActive,
                ParentId = null,
                InspectorCount = allInspectors.Count(i => !i.IsVacant),
                VacantCount = allInspectors.Count(i => i.IsVacant),
                Staffings = aggregatedStaffings,
                Children = childrenDtos,
            };
        }).ToList();

        return Ok(result);
    }

    // GET /api/subdivisions/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var subdivision = await _context.Subdivisions
            .Include(s => s.Parent)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Inspectors)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Staffings)
            .Include(s => s.Children.Where(c => c.IsActive))
                .ThenInclude(c => c.Vehicles).ThenInclude(v => v.VehicleType)
            .Include(s => s.Inspectors).ThenInclude(i => i.Position)
            .Include(s => s.Staffings)
            .Include(s => s.Vehicles).ThenInclude(v => v.VehicleType)
            .Include(s => s.Vehicles).ThenInclude(v => v.InspectorVehicles).ThenInclude(iv => iv.Inspector)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (subdivision == null)
            return NotFound();

        // If VPS (parent) — return children list with their data
        if (subdivision.ParentId == null)
        {
            var children = subdivision.Children.OrderBy(c => c.SortOrder).Select(child =>
            {
                var childInspectors = child.Inspectors.ToList();
                var childVehicles = child.Vehicles.ToList();
                return new SubdivisionListDto
                {
                    Id = child.Id,
                    Name = child.Name,
                    Type = child.Type,
                    SortOrder = child.SortOrder,
                    IsActive = child.IsActive,
                    ParentId = child.ParentId,
                    InspectorCount = childInspectors.Count(i => !i.IsVacant),
                    VacantCount = childInspectors.Count(i => i.IsVacant),
                    Staffings = child.Staffings.Select(st =>
                    {
                        var actual = ComputeActual(st.ResourceType, childInspectors, childVehicles);
                        return new StaffingDto
                        {
                            Id = st.Id,
                            ResourceType = st.ResourceType,
                            Authorized = st.Authorized,
                            Actual = actual,
                            Percentage = st.Authorized > 0 ? (double)actual / st.Authorized * 100 : 0
                        };
                    }).ToList()
                };
            }).ToList();

            // Aggregate staffings for VPS header
            var allInspectors = subdivision.Children.SelectMany(c => c.Inspectors).ToList();
            var allVehicles = subdivision.Children.SelectMany(c => c.Vehicles).ToList();
            var allStaffings = subdivision.Children.SelectMany(c => c.Staffings).ToList();
            var aggregatedStaffings = allStaffings
                .GroupBy(st => st.ResourceType)
                .Select(g =>
                {
                    var authorized = g.Sum(s => s.Authorized);
                    var actual = ComputeActual(g.Key, allInspectors, allVehicles);
                    return new StaffingDto
                    {
                        Id = g.First().Id,
                        ResourceType = g.Key,
                        Authorized = authorized,
                        Actual = actual,
                        Percentage = authorized > 0 ? (double)actual / authorized * 100 : 0
                    };
                }).ToList();

            return Ok(new SubdivisionDetailDto
            {
                Id = subdivision.Id,
                Name = subdivision.Name,
                Type = subdivision.Type,
                SortOrder = subdivision.SortOrder,
                IsActive = subdivision.IsActive,
                ParentId = null,
                ParentName = null,
                Children = children,
                Inspectors = new List<InspectorListDto>(),
                Staffings = aggregatedStaffings
            });
        }

        // If VIPS (child) — return inspectors, staffing and vehicles
        return Ok(new SubdivisionDetailDto
        {
            Id = subdivision.Id,
            Name = subdivision.Name,
            Type = subdivision.Type,
            SortOrder = subdivision.SortOrder,
            IsActive = subdivision.IsActive,
            ParentId = subdivision.ParentId,
            ParentName = subdivision.Parent?.Name,
            Children = new List<SubdivisionListDto>(),
            Inspectors = subdivision.Inspectors.Select(i => new InspectorListDto
            {
                Id = i.Id,
                SubdivisionId = i.SubdivisionId,
                SubdivisionName = subdivision.Name,
                PositionId = i.PositionId,
                PositionTitle = i.Position.Title,
                MilitaryRank = i.MilitaryRank,
                LastName = i.LastName,
                FirstName = i.FirstName,
                Patronymic = i.Patronymic,
                AppointmentDate = i.AppointmentDate,
                IsVacant = i.IsVacant
            }).ToList(),
            Staffings = subdivision.Staffings.Select(st =>
            {
                var actual = ComputeActual(st.ResourceType, subdivision.Inspectors.ToList(), subdivision.Vehicles.ToList());
                return new StaffingDto
                {
                    Id = st.Id,
                    ResourceType = st.ResourceType,
                    Authorized = st.Authorized,
                    Actual = actual,
                    Percentage = st.Authorized > 0 ? (double)actual / st.Authorized * 100 : 0
                };
            }).ToList(),
            Vehicles = subdivision.Vehicles.Select(v => new VehicleDto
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
            }).ToList()
        });
    }

    // GET /api/subdivisions/all — flat list of all active subdivisions (VPS + VIPS)
    [HttpGet("all")]
    public async Task<IActionResult> GetAllFlat()
    {
        var subdivisions = await _context.Subdivisions
            .Where(s => s.IsActive)
            .Include(s => s.Parent)
            .OrderBy(s => s.ParentId ?? s.Id).ThenBy(s => s.SortOrder)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                s.SortOrder,
                s.ParentId,
                ParentName = s.Parent != null ? s.Parent.Name : (string?)null,
            })
            .ToListAsync();

        return Ok(subdivisions);
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SubdivisionCreateDto dto)
    {
        var subdivision = new Subdivision
        {
            Name = dto.Name,
            Type = dto.Type,
            SortOrder = dto.SortOrder,
            ParentId = dto.ParentId,
            IsActive = true
        };

        _context.Subdivisions.Add(subdivision);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = subdivision.Id }, new { subdivision.Id });
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] SubdivisionUpdateDto dto)
    {
        var subdivision = await _context.Subdivisions.FindAsync(id);
        if (subdivision == null)
            return NotFound();

        subdivision.Name = dto.Name;
        subdivision.Type = dto.Type;
        subdivision.SortOrder = dto.SortOrder;
        subdivision.IsActive = dto.IsActive;
        subdivision.ParentId = dto.ParentId;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var subdivision = await _context.Subdivisions.FindAsync(id);
        if (subdivision == null)
            return NotFound();

        subdivision.IsActive = false;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static readonly Dictionary<string, string[]> VehicleTypeMapping = new()
    {
        ["ТЗСП"] = new[] { "Легковий автомобіль", "Позашляховик", "Мікроавтобус" },
        ["Мотоцикл"] = new[] { "Мотоцикл" },
        ["Квадроцикл"] = new[] { "Квадроцикл", "Снігохід", "Човен" },
    };

    private static int ComputeActual(string resourceType, List<Inspector> inspectors, List<Vehicle> vehicles)
    {
        if (resourceType == "о/с")
            return inspectors.Count(i => !i.IsVacant);

        if (VehicleTypeMapping.TryGetValue(resourceType, out var typeNames))
            return vehicles.Count(v => typeNames.Contains(v.VehicleType.Name));

        return 0;
    }
}
