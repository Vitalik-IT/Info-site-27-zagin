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
public class ArticlesController : ControllerBase
{
    private readonly AppDbContext _db;
    public ArticlesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var articles = await _db.Articles
            .OrderBy(a => a.Code)
            .Select(a => new ArticleDto
            {
                Id = a.Id,
                Code = a.Code,
                Description = a.Description,
                IsActive = a.IsActive,
            })
            .ToListAsync();

        return Ok(articles);
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ArticleCreateDto dto)
    {
        var entity = new Article
        {
            Code = dto.Code,
            Description = dto.Description,
            IsActive = true,
        };

        _db.Articles.Add(entity);
        await _db.SaveChangesAsync();
        return Ok(new { id = entity.Id });
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ArticleCreateDto dto)
    {
        var entity = await _db.Articles.FindAsync(id);
        if (entity == null) return NotFound();

        entity.Code = dto.Code;
        entity.Description = dto.Description;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPut("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var entity = await _db.Articles.FindAsync(id);
        if (entity == null) return NotFound();

        entity.IsActive = !entity.IsActive;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
