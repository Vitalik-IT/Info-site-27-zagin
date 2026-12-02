using BorderGuard.Core.DTOs;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class PositionsController : ControllerBase
{
    private readonly AppDbContext _context;

    public PositionsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var positions = await _context.Positions
            .OrderBy(p => p.SortOrder)
            .Select(p => new PositionDto
            {
                Id = p.Id,
                Title = p.Title,
                SortOrder = p.SortOrder
            })
            .ToListAsync();

        return Ok(positions);
    }
}
