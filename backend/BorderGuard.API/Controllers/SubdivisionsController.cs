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

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var subdivisions = await _context.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Include(s => s.Inspectors)
            .Include(s => s.Staffings)
            .Select(s => new SubdivisionListDto
            {
                Id = s.Id,
                Name = s.Name,
                Type = s.Type,
                SortOrder = s.SortOrder,
                IsActive = s.IsActive,
                InspectorCount = s.Inspectors.Count(i => !i.IsVacant),
                VacantCount = s.Inspectors.Count(i => i.IsVacant),
                Staffings = s.Staffings.Select(st => new StaffingDto
                {
                    Id = st.Id,
                    ResourceType = st.ResourceType,
                    Authorized = st.Authorized,
                    Actual = st.Actual,
                    Percentage = st.Authorized > 0 ? (double)st.Actual / st.Authorized * 100 : 0
                }).ToList()
            })
            .ToListAsync();

        return Ok(subdivisions);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var subdivision = await _context.Subdivisions
            .Include(s => s.Inspectors).ThenInclude(i => i.Position)
            .Include(s => s.Staffings)
            .Where(s => s.Id == id)
            .Select(s => new SubdivisionDetailDto
            {
                Id = s.Id,
                Name = s.Name,
                Type = s.Type,
                SortOrder = s.SortOrder,
                IsActive = s.IsActive,
                Inspectors = s.Inspectors.Select(i => new InspectorListDto
                {
                    Id = i.Id,
                    SubdivisionId = i.SubdivisionId,
                    SubdivisionName = s.Name,
                    PositionId = i.PositionId,
                    PositionTitle = i.Position.Title,
                    MilitaryRank = i.MilitaryRank,
                    LastName = i.LastName,
                    FirstName = i.FirstName,
                    Patronymic = i.Patronymic,
                    AppointmentDate = i.AppointmentDate,
                    IsVacant = i.IsVacant
                }).ToList(),
                Staffings = s.Staffings.Select(st => new StaffingDto
                {
                    Id = st.Id,
                    ResourceType = st.ResourceType,
                    Authorized = st.Authorized,
                    Actual = st.Actual,
                    Percentage = st.Authorized > 0 ? (double)st.Actual / st.Authorized * 100 : 0
                }).ToList()
            })
            .FirstOrDefaultAsync();

        if (subdivision == null)
            return NotFound();

        return Ok(subdivision);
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
}
