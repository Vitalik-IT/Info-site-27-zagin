using BorderGuard.Core.Entities;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/[controller]")]
public class PageBackgroundsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public PageBackgroundsController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var backgrounds = await _db.PageBackgrounds
            .OrderBy(p => p.PageName)
            .Select(p => new
            {
                p.Id,
                p.PageName,
                p.ImagePath,
                p.IsActive,
            })
            .ToListAsync();

        return Ok(backgrounds);
    }

    [HttpGet("active/{pageName}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetActive(string pageName)
    {
        var bg = await _db.PageBackgrounds
            .Where(p => p.PageName == pageName && p.IsActive)
            .Select(p => new { p.Id, p.PageName, p.ImagePath })
            .FirstOrDefaultAsync();

        if (bg == null) return NotFound();
        return Ok(bg);
    }

    [HttpPost]
    [RequestSizeLimit(10_000_000)] // 10 MB
    public async Task<IActionResult> Upload([FromForm] string pageName, IFormFile image)
    {
        if (image == null || image.Length == 0)
            return BadRequest("Зображення не завантажено");

        var extension = Path.GetExtension(image.FileName).TrimStart('.').ToLower();
        var allowedTypes = new[] { "jpg", "jpeg", "png", "webp" };
        if (!allowedTypes.Contains(extension))
            return BadRequest("Дозволені формати: JPG, PNG, WEBP");

        var uploadsDir = Path.Combine(_env.ContentRootPath, "Uploads", "backgrounds");
        Directory.CreateDirectory(uploadsDir);

        var uniqueName = $"{Guid.NewGuid()}.{extension}";
        var filePath = Path.Combine(uploadsDir, uniqueName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await image.CopyToAsync(stream);
        }

        // Deactivate other backgrounds for the same page
        var existing = await _db.PageBackgrounds
            .Where(p => p.PageName == pageName && p.IsActive)
            .ToListAsync();
        foreach (var bg in existing)
            bg.IsActive = false;

        var entity = new PageBackground
        {
            PageName = pageName,
            ImagePath = $"backgrounds/{uniqueName}",
            IsActive = true,
        };

        _db.PageBackgrounds.Add(entity);
        await _db.SaveChangesAsync();

        return Ok(new { id = entity.Id });
    }

    [HttpPut("{id}/toggle")]
    public async Task<IActionResult> Toggle(int id)
    {
        var entity = await _db.PageBackgrounds.FindAsync(id);
        if (entity == null) return NotFound();

        if (!entity.IsActive)
        {
            // Deactivate others for same page
            var others = await _db.PageBackgrounds
                .Where(p => p.PageName == entity.PageName && p.IsActive)
                .ToListAsync();
            foreach (var bg in others)
                bg.IsActive = false;
        }

        entity.IsActive = !entity.IsActive;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _db.PageBackgrounds.FindAsync(id);
        if (entity == null) return NotFound();

        var filePath = Path.Combine(_env.ContentRootPath, "Uploads", entity.ImagePath);
        if (System.IO.File.Exists(filePath))
            System.IO.File.Delete(filePath);

        _db.PageBackgrounds.Remove(entity);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
