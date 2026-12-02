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
public class DocumentCategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public DocumentCategoriesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _db.DocumentCategories
            .OrderBy(c => c.SortOrder)
            .Select(c => new DocumentCategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                SortOrder = c.SortOrder,
                DocumentCount = c.Documents.Count,
            })
            .ToListAsync();

        return Ok(categories);
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] DocumentCategoryCreateDto dto)
    {
        var entity = new DocumentCategory
        {
            Name = dto.Name,
            SortOrder = dto.SortOrder,
        };

        _db.DocumentCategories.Add(entity);
        await _db.SaveChangesAsync();
        return Ok(new { id = entity.Id });
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] DocumentCategoryCreateDto dto)
    {
        var entity = await _db.DocumentCategories.FindAsync(id);
        if (entity == null) return NotFound();

        entity.Name = dto.Name;
        entity.SortOrder = dto.SortOrder;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _db.DocumentCategories.Include(c => c.Documents).FirstOrDefaultAsync(c => c.Id == id);
        if (entity == null) return NotFound();
        if (entity.Documents.Count > 0)
            return BadRequest("Неможливо видалити категорію з документами");

        _db.DocumentCategories.Remove(entity);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
