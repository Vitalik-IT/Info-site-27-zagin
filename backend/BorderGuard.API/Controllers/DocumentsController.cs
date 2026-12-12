using System.Diagnostics;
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
public class DocumentsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public DocumentsController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? categoryId, [FromQuery] string? categoryIds, [FromQuery] int page = 0, [FromQuery] int pageSize = 20)
    {
        var query = _db.Documents
            .Include(d => d.Category)
            .Include(d => d.UploadedByUser)
            .AsQueryable();

        if (!string.IsNullOrEmpty(categoryIds))
        {
            var ids = categoryIds.Split(',').Select(s => int.TryParse(s.Trim(), out var v) ? v : (int?)null).Where(v => v.HasValue).Select(v => v!.Value).ToList();
            if (ids.Count > 0)
                query = query.Where(d => ids.Contains(d.CategoryId));
        }
        else if (categoryId.HasValue)
            query = query.Where(d => d.CategoryId == categoryId.Value);

        var projection = query
            .OrderByDescending(d => d.UploadedAt)
            .Select(d => new DocumentListDto
            {
                Id = d.Id,
                Title = d.Title,
                CategoryId = d.CategoryId,
                CategoryName = d.Category.Name,
                FileType = d.FileType,
                UploadedAt = d.UploadedAt,
                UploadedByLogin = d.UploadedByUser.Login,
            });

        if (page > 0)
        {
            var totalCount = await query.CountAsync();
            var items = await projection.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return Ok(new BorderGuard.Core.DTOs.PaginatedResult<DocumentListDto>
            {
                Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize
            });
        }

        return Ok(await projection.ToListAsync());
    }

    [HttpGet("{id}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null) return NotFound();

        var filePath = Path.Combine(_env.ContentRootPath, "Uploads", doc.FilePath);
        if (!System.IO.File.Exists(filePath))
            return NotFound("Файл не знайдено на сервері");

        var contentType = doc.FileType.ToLower() switch
        {
            "pdf" => "application/pdf",
            "docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "doc" => "application/msword",
            "xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "xls" => "application/vnd.ms-excel",
            _ => "application/octet-stream",
        };

        var fileName = $"{doc.Title}.{doc.FileType.ToLower()}";
        return PhysicalFile(filePath, contentType, fileName);
    }

    [HttpGet("{id}/preview")]
    public async Task<IActionResult> Preview(int id)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null) return NotFound();

        var filePath = Path.Combine(_env.ContentRootPath, "Uploads", doc.FilePath);
        if (!System.IO.File.Exists(filePath))
            return NotFound("Файл не знайдено на сервері");

        var fileType = doc.FileType.ToLower();

        // PDF files can be served directly
        if (fileType == "pdf")
            return PhysicalFile(filePath, "application/pdf");

        // For Office documents, convert to PDF via LibreOffice
        var convertibleTypes = new[] { "docx", "doc", "xlsx", "xls" };
        if (!convertibleTypes.Contains(fileType))
            return BadRequest("Перегляд цього типу файлу не підтримується");

        var cacheDir = Path.Combine(_env.ContentRootPath, "Uploads", "preview-cache");
        Directory.CreateDirectory(cacheDir);

        var pdfName = Path.GetFileNameWithoutExtension(doc.FilePath) + ".pdf";
        var pdfPath = Path.Combine(cacheDir, pdfName);

        // Convert only if cached PDF doesn't exist or is older than the source
        if (!System.IO.File.Exists(pdfPath) ||
            System.IO.File.GetLastWriteTimeUtc(pdfPath) < System.IO.File.GetLastWriteTimeUtc(filePath))
        {
            var process = new Process
            {
                StartInfo = new ProcessStartInfo
                {
                    FileName = "libreoffice",
                    Arguments = $"--headless --convert-to pdf --outdir \"{cacheDir}\" \"{filePath}\"",
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                }
            };

            process.Start();
            await process.WaitForExitAsync();

            if (process.ExitCode != 0 || !System.IO.File.Exists(pdfPath))
            {
                var error = await process.StandardError.ReadToEndAsync();
                return StatusCode(500, $"Не вдалося конвертувати документ: {error}");
            }
        }

        var pdfBytes = await System.IO.File.ReadAllBytesAsync(pdfPath);
        return File(pdfBytes, "application/pdf");
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPost]
    [RequestSizeLimit(50_000_000)] // 50 MB
    public async Task<IActionResult> Upload([FromForm] string title, [FromForm] int categoryId, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest("Файл не завантажено");

        var extension = Path.GetExtension(file.FileName).TrimStart('.').ToLower();
        var allowedTypes = new[] { "pdf", "docx", "doc", "xlsx", "xls" };
        if (!allowedTypes.Contains(extension))
            return BadRequest("Дозволені формати: PDF, DOCX, DOC, XLSX, XLS");

        var uploadsDir = Path.Combine(_env.ContentRootPath, "Uploads");
        Directory.CreateDirectory(uploadsDir);

        var uniqueName = $"{Guid.NewGuid()}.{extension}";
        var filePath = Path.Combine(uploadsDir, uniqueName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdClaim))
            return Unauthorized(new { error = "Не вдалося визначити користувача" });
        var userId = int.Parse(userIdClaim);

        var document = new Document
        {
            Title = title,
            CategoryId = categoryId,
            FilePath = uniqueName,
            FileType = extension.ToUpper(),
            UploadedByUserId = userId,
        };

        _db.Documents.Add(document);
        await _db.SaveChangesAsync();

        return Ok(new { id = document.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] DocumentUpdateRequest request)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null) return NotFound();

        doc.Title = request.Title;
        doc.CategoryId = request.CategoryId;
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null) return NotFound();

        // Delete file from disk
        var filePath = Path.Combine(_env.ContentRootPath, "Uploads", doc.FilePath);
        if (System.IO.File.Exists(filePath))
            System.IO.File.Delete(filePath);

        _db.Documents.Remove(doc);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    public class DocumentUpdateRequest
    {
        public string Title { get; set; } = string.Empty;
        public int CategoryId { get; set; }
    }
}
