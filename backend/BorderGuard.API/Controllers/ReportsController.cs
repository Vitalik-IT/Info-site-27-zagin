using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[Authorize(Policy = "ChiefOrAdmin")]
[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ReportsController(AppDbContext db) => _db = db;

    /// <summary>
    /// Aggregated report by subdivision for a given period
    /// </summary>
    [HttpGet("by-subdivision")]
    public async Task<IActionResult> BySubdivision([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await _db.ActivityResults
            .Where(a => a.PeriodStart >= from && a.PeriodEnd <= to)
            .GroupBy(a => new { a.SubdivisionId, a.Subdivision.Name })
            .Select(g => new
            {
                SubdivisionId = g.Key.SubdivisionId,
                SubdivisionName = g.Key.Name,
                ReceivedInfoCount = g.Sum(x => x.ReceivedInfoCount),
                VerifiedInfoCount = g.Sum(x => x.VerifiedInfoCount),
                RealizedInfoCount = g.Sum(x => x.RealizedInfoCount),
                TotalDetentions = g.SelectMany(x => x.DetentionResults).Sum(d => d.Count),
                RecordCount = g.Count(),
            })
            .OrderBy(x => x.SubdivisionName)
            .ToListAsync();

        return Ok(data);
    }

    /// <summary>
    /// Aggregated report by inspector for a given subdivision and period
    /// </summary>
    [HttpGet("by-inspector")]
    public async Task<IActionResult> ByInspector(
        [FromQuery] int subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var data = await _db.ActivityResults
            .Where(a => a.SubdivisionId == subdivisionId && a.PeriodStart >= from && a.PeriodEnd <= to)
            .GroupBy(a => new { a.InspectorId, a.Inspector.LastName, a.Inspector.FirstName, a.Inspector.Patronymic })
            .Select(g => new
            {
                InspectorId = g.Key.InspectorId,
                InspectorFullName = g.Key.LastName + " " + g.Key.FirstName + " " + g.Key.Patronymic,
                ReceivedInfoCount = g.Sum(x => x.ReceivedInfoCount),
                VerifiedInfoCount = g.Sum(x => x.VerifiedInfoCount),
                RealizedInfoCount = g.Sum(x => x.RealizedInfoCount),
                TotalDetentions = g.SelectMany(x => x.DetentionResults).Sum(d => d.Count),
                RecordCount = g.Count(),
            })
            .OrderBy(x => x.InspectorFullName)
            .ToListAsync();

        return Ok(data);
    }

    /// <summary>
    /// Detention statistics by article for a given period
    /// </summary>
    [HttpGet("detentions-by-article")]
    public async Task<IActionResult> DetentionsByArticle([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await _db.DetentionResults
            .Where(d => d.ActivityResult.PeriodStart >= from && d.ActivityResult.PeriodEnd <= to)
            .GroupBy(d => new { d.ArticleId, d.Article.Code, d.Article.Description })
            .Select(g => new
            {
                ArticleId = g.Key.ArticleId,
                ArticleCode = g.Key.Code,
                ArticleDescription = g.Key.Description,
                TotalCount = g.Sum(x => x.Count),
            })
            .OrderByDescending(x => x.TotalCount)
            .ToListAsync();

        return Ok(data);
    }

    /// <summary>
    /// Staffing summary across all subdivisions
    /// </summary>
    [HttpGet("staffing-summary")]
    public async Task<IActionResult> StaffingSummary()
    {
        var data = await _db.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Type,
                InspectorCount = s.Inspectors.Count(i => !i.IsVacant),
                VacantCount = s.Inspectors.Count(i => i.IsVacant),
                Staffings = s.Staffings.Select(st => new
                {
                    st.ResourceType,
                    st.Authorized,
                    st.Actual,
                    Percentage = st.Authorized > 0 ? (double)st.Actual / st.Authorized * 100 : 0,
                }).ToList(),
            })
            .ToListAsync();

        return Ok(data);
    }
}
