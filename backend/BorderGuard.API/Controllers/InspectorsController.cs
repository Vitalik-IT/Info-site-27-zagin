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
    public async Task<IActionResult> GetAll([FromQuery] int? subdivisionId)
    {
        var query = _context.Inspectors
            .Include(i => i.Position)
            .Include(i => i.Subdivision)
            .AsQueryable();

        if (subdivisionId.HasValue)
            query = query.Where(i => i.SubdivisionId == subdivisionId.Value);

        var inspectors = await query.ToListAsync();
        return Ok(inspectors);
    }
}
