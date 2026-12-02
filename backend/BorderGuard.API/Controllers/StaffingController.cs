using BorderGuard.Core.DTOs;
using BorderGuard.Core.Entities;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize(Policy = "ChiefOrAdmin")]
[ApiController]
[Route("api/[controller]")]
public class StaffingController : ControllerBase
{
    private readonly AppDbContext _db;
    public StaffingController(AppDbContext db) => _db = db;

    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> GetBySubdivision([FromQuery] int subdivisionId)
    {
        var staffings = await _db.Staffings
            .Where(s => s.SubdivisionId == subdivisionId)
            .Select(s => new
            {
                s.Id,
                s.SubdivisionId,
                s.ResourceType,
                s.Authorized,
                s.Actual,
                s.Percentage,
            })
            .ToListAsync();

        return Ok(staffings);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] StaffingUpdateDto dto)
    {
        var entity = await _db.Staffings.FindAsync(id);
        if (entity == null) return NotFound();

        entity.Authorized = dto.Authorized;
        entity.Actual = dto.Actual;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] StaffingCreateDto dto)
    {
        var entity = new Staffing
        {
            SubdivisionId = dto.SubdivisionId,
            ResourceType = dto.ResourceType,
            Authorized = dto.Authorized,
            Actual = dto.Actual,
        };

        _db.Staffings.Add(entity);
        await _db.SaveChangesAsync();
        return Ok(new { id = entity.Id });
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _db.Staffings.FindAsync(id);
        if (entity == null) return NotFound();

        _db.Staffings.Remove(entity);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
