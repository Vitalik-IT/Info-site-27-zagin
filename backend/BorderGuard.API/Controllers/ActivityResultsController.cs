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
public class ActivityResultsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ActivityResultsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int? subdivisionId,
        [FromQuery] int? inspectorId,
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] int page = 0,
        [FromQuery] int pageSize = 20)
    {
        var query = _db.ActivityResults
            .Include(a => a.Inspector)
            .Include(a => a.Subdivision)
            .Include(a => a.DetentionResults)
            .AsQueryable();

        if (subdivisionId.HasValue)
            query = query.Where(a => a.SubdivisionId == subdivisionId.Value);
        if (inspectorId.HasValue)
            query = query.Where(a => a.InspectorId == inspectorId.Value);
        if (from.HasValue || to.HasValue)
        {
            // Use range overlap: record overlaps with [from, to] when PeriodStart <= to AND PeriodEnd >= from
            if (from.HasValue)
            {
                var fromUtc = from.Value.Kind == DateTimeKind.Unspecified ? DateTime.SpecifyKind(from.Value, DateTimeKind.Utc) : from.Value.ToUniversalTime();
                query = query.Where(a => a.PeriodEnd >= fromUtc);
            }
            if (to.HasValue)
            {
                var toUtc = to.Value.Kind == DateTimeKind.Unspecified ? DateTime.SpecifyKind(to.Value, DateTimeKind.Utc) : to.Value.ToUniversalTime();
                query = query.Where(a => a.PeriodStart <= toUtc);
            }
        }

        var ordered = query.OrderByDescending(a => a.PeriodStart);

        var projection = ordered.Select(a => new ActivityResultListDto
        {
            Id = a.Id,
            InspectorId = a.InspectorId,
            InspectorFullName = a.Inspector.LastName + " " + a.Inspector.FirstName + " " + a.Inspector.Patronymic,
            SubdivisionId = a.SubdivisionId,
            SubdivisionName = a.Subdivision.Name,
            PeriodStart = a.PeriodStart,
            PeriodEnd = a.PeriodEnd,
            ReceivedInfoCount = a.ReceivedInfoCount,
            VerifiedInfoCount = a.VerifiedInfoCount,
            RealizedInfoCount = a.RealizedInfoCount,
            TotalDetentions = a.DetentionResults.Sum(d => d.Count),
            NonRealizationReasons = a.NonRealizationReasons,
            UpdatedAt = a.UpdatedAt,
        });

        if (page > 0)
        {
            var totalCount = await query.CountAsync();
            var items = await projection.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return Ok(new BorderGuard.Core.DTOs.PaginatedResult<ActivityResultListDto>
            {
                Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize
            });
        }

        return Ok(await projection.ToListAsync());
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var a = await _db.ActivityResults
            .Include(x => x.Inspector)
            .Include(x => x.Subdivision)
            .Include(x => x.DetentionResults).ThenInclude(d => d.Article)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (a == null) return NotFound();

        return Ok(new ActivityResultDetailDto
        {
            Id = a.Id,
            InspectorId = a.InspectorId,
            InspectorFullName = a.Inspector.LastName + " " + a.Inspector.FirstName + " " + a.Inspector.Patronymic,
            SubdivisionId = a.SubdivisionId,
            SubdivisionName = a.Subdivision.Name,
            PeriodStart = a.PeriodStart,
            PeriodEnd = a.PeriodEnd,
            ReceivedInfoCount = a.ReceivedInfoCount,
            VerifiedInfoCount = a.VerifiedInfoCount,
            RealizedInfoCount = a.RealizedInfoCount,
            NonRealizationReasons = a.NonRealizationReasons,
            OtherWork = a.OtherWork,
            PreventiveWork = a.PreventiveWork,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt,
            DetentionResults = a.DetentionResults.Select(d => new DetentionResultDto
            {
                Id = d.Id,
                ArticleId = d.ArticleId,
                ArticleCode = d.Article.Code,
                ArticleDescription = d.Article.Description,
                Count = d.Count,
            }).ToList(),
        });
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ActivityResultCreateDto dto)
    {
        var entity = new ActivityResult
        {
            InspectorId = dto.InspectorId,
            SubdivisionId = dto.SubdivisionId,
            PeriodStart = DateTime.SpecifyKind(dto.PeriodStart, DateTimeKind.Utc),
            PeriodEnd = DateTime.SpecifyKind(dto.PeriodEnd, DateTimeKind.Utc),
            ReceivedInfoCount = dto.ReceivedInfoCount,
            VerifiedInfoCount = dto.VerifiedInfoCount,
            RealizedInfoCount = dto.RealizedInfoCount,
            NonRealizationReasons = dto.NonRealizationReasons,
            OtherWork = dto.OtherWork,
            PreventiveWork = dto.PreventiveWork,
            DetentionResults = (dto.DetentionResults ?? new()).Select(d => new DetentionResult
            {
                ArticleId = d.ArticleId,
                Count = d.Count,
            }).ToList(),
        };

        _db.ActivityResults.Add(entity);
        await _db.SaveChangesAsync();
        return Ok(new { id = entity.Id });
    }

    [Authorize(Policy = "ChiefOrAdmin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ActivityResultCreateDto dto)
    {
        var entity = await _db.ActivityResults
            .Include(a => a.DetentionResults)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (entity == null) return NotFound();

        entity.InspectorId = dto.InspectorId;
        entity.SubdivisionId = dto.SubdivisionId;
        entity.PeriodStart = DateTime.SpecifyKind(dto.PeriodStart, DateTimeKind.Utc);
        entity.PeriodEnd = DateTime.SpecifyKind(dto.PeriodEnd, DateTimeKind.Utc);
        entity.ReceivedInfoCount = dto.ReceivedInfoCount;
        entity.VerifiedInfoCount = dto.VerifiedInfoCount;
        entity.RealizedInfoCount = dto.RealizedInfoCount;
        entity.NonRealizationReasons = dto.NonRealizationReasons;
        entity.OtherWork = dto.OtherWork;
        entity.PreventiveWork = dto.PreventiveWork;
        entity.UpdatedAt = DateTime.UtcNow;

        // Replace detention results
        _db.DetentionResults.RemoveRange(entity.DetentionResults);
        entity.DetentionResults = (dto.DetentionResults ?? new()).Select(d => new DetentionResult
        {
            ArticleId = d.ArticleId,
            Count = d.Count,
        }).ToList();

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _db.ActivityResults
            .Include(a => a.DetentionResults)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (entity == null) return NotFound();

        _db.DetentionResults.RemoveRange(entity.DetentionResults);
        _db.ActivityResults.Remove(entity);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
