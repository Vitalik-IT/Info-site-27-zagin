using BorderGuard.Infrastructure.Data;
using ClosedXML.Excel;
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

    // ─── JSON endpoints ───

    [HttpGet("by-subdivision")]
    public async Task<IActionResult> BySubdivision([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetSubdivisionData(from, to);
        return Ok(data);
    }

    [HttpGet("by-inspector")]
    public async Task<IActionResult> ByInspector(
        [FromQuery] int subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var data = await GetInspectorData(subdivisionId, from, to);
        return Ok(data);
    }

    [HttpGet("detentions-by-article")]
    public async Task<IActionResult> DetentionsByArticle([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetArticleData(from, to);
        return Ok(data);
    }

    [HttpGet("staffing-summary")]
    public async Task<IActionResult> StaffingSummary()
    {
        var data = await GetStaffingData();
        return Ok(data);
    }

    // ─── Excel export endpoints ───

    [HttpGet("export/by-subdivision")]
    public async Task<IActionResult> ExportBySubdivision([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetSubdivisionData(from, to);

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("За підрозділами");

        // Title
        ws.Cell(1, 1).Value = $"Звіт за підрозділами ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})";
        ws.Range(1, 1, 1, 6).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, 6).Style.Font.FontSize = 14;

        // Headers
        string[] headers = ["Підрозділ", "Отримано інф.", "Перевірено", "Реалізовано", "Затримання", "К-сть записів"];
        for (int i = 0; i < headers.Length; i++)
        {
            ws.Cell(3, i + 1).Value = headers[i];
        }
        StyleHeaderRow(ws, 3, headers.Length);

        // Data
        int row = 4;
        foreach (var item in data)
        {
            ws.Cell(row, 1).Value = item.SubdivisionName;
            ws.Cell(row, 2).Value = item.ReceivedInfoCount;
            ws.Cell(row, 3).Value = item.VerifiedInfoCount;
            ws.Cell(row, 4).Value = item.RealizedInfoCount;
            ws.Cell(row, 5).Value = item.TotalDetentions;
            ws.Cell(row, 6).Value = item.RecordCount;
            row++;
        }

        // Totals
        ws.Cell(row, 1).Value = "ВСЬОГО";
        ws.Cell(row, 2).Value = data.Sum(x => x.ReceivedInfoCount);
        ws.Cell(row, 3).Value = data.Sum(x => x.VerifiedInfoCount);
        ws.Cell(row, 4).Value = data.Sum(x => x.RealizedInfoCount);
        ws.Cell(row, 5).Value = data.Sum(x => x.TotalDetentions);
        ws.Cell(row, 6).Value = data.Sum(x => x.RecordCount);
        StyleTotalsRow(ws, row, headers.Length);

        ws.Columns().AdjustToContents();

        return ExcelFile(wb, $"Звіт_підрозділи_{from:yyyyMMdd}_{to:yyyyMMdd}.xlsx");
    }

    [HttpGet("export/by-inspector")]
    public async Task<IActionResult> ExportByInspector(
        [FromQuery] int subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var data = await GetInspectorData(subdivisionId, from, to);
        var subName = await _db.Subdivisions.Where(s => s.Id == subdivisionId).Select(s => s.Name).FirstOrDefaultAsync() ?? "Підрозділ";

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("За інспекторами");

        ws.Cell(1, 1).Value = $"Звіт за інспекторами — {subName} ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})";
        ws.Range(1, 1, 1, 6).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, 6).Style.Font.FontSize = 14;

        string[] headers = ["Інспектор", "Отримано інф.", "Перевірено", "Реалізовано", "Затримання", "К-сть записів"];
        for (int i = 0; i < headers.Length; i++)
            ws.Cell(3, i + 1).Value = headers[i];
        StyleHeaderRow(ws, 3, headers.Length);

        int row = 4;
        foreach (var item in data)
        {
            ws.Cell(row, 1).Value = item.InspectorFullName;
            ws.Cell(row, 2).Value = item.ReceivedInfoCount;
            ws.Cell(row, 3).Value = item.VerifiedInfoCount;
            ws.Cell(row, 4).Value = item.RealizedInfoCount;
            ws.Cell(row, 5).Value = item.TotalDetentions;
            ws.Cell(row, 6).Value = item.RecordCount;
            row++;
        }

        ws.Cell(row, 1).Value = "ВСЬОГО";
        ws.Cell(row, 2).Value = data.Sum(x => x.ReceivedInfoCount);
        ws.Cell(row, 3).Value = data.Sum(x => x.VerifiedInfoCount);
        ws.Cell(row, 4).Value = data.Sum(x => x.RealizedInfoCount);
        ws.Cell(row, 5).Value = data.Sum(x => x.TotalDetentions);
        ws.Cell(row, 6).Value = data.Sum(x => x.RecordCount);
        StyleTotalsRow(ws, row, headers.Length);

        ws.Columns().AdjustToContents();

        return ExcelFile(wb, $"Звіт_інспектори_{from:yyyyMMdd}_{to:yyyyMMdd}.xlsx");
    }

    [HttpGet("export/detentions-by-article")]
    public async Task<IActionResult> ExportDetentionsByArticle([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetArticleData(from, to);

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("За статтями");

        ws.Cell(1, 1).Value = $"Затримання за статтями ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})";
        ws.Range(1, 1, 1, 3).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, 3).Style.Font.FontSize = 14;

        string[] headers = ["Код статті", "Опис", "Кількість затримань"];
        for (int i = 0; i < headers.Length; i++)
            ws.Cell(3, i + 1).Value = headers[i];
        StyleHeaderRow(ws, 3, headers.Length);

        int row = 4;
        foreach (var item in data)
        {
            ws.Cell(row, 1).Value = item.ArticleCode;
            ws.Cell(row, 2).Value = item.ArticleDescription;
            ws.Cell(row, 3).Value = item.TotalCount;
            row++;
        }

        ws.Cell(row, 1).Value = "ВСЬОГО";
        ws.Cell(row, 2).Value = "";
        ws.Cell(row, 3).Value = data.Sum(x => x.TotalCount);
        StyleTotalsRow(ws, row, headers.Length);

        ws.Columns().AdjustToContents();

        return ExcelFile(wb, $"Затримання_статті_{from:yyyyMMdd}_{to:yyyyMMdd}.xlsx");
    }

    [HttpGet("export/staffing-summary")]
    public async Task<IActionResult> ExportStaffingSummary()
    {
        var data = await GetStaffingData();

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Укомплектованість");

        ws.Cell(1, 1).Value = "Зведення укомплектованості підрозділів";
        ws.Range(1, 1, 1, 6).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, 6).Style.Font.FontSize = 14;

        string[] headers = ["Підрозділ", "Тип", "Ресурс", "Штат", "Список", "% укомплект."];
        for (int i = 0; i < headers.Length; i++)
            ws.Cell(3, i + 1).Value = headers[i];
        StyleHeaderRow(ws, 3, headers.Length);

        int row = 4;
        foreach (var sub in data)
        {
            foreach (var st in sub.Staffings)
            {
                ws.Cell(row, 1).Value = sub.Name;
                ws.Cell(row, 2).Value = sub.Type;
                ws.Cell(row, 3).Value = st.ResourceType;
                ws.Cell(row, 4).Value = st.Authorized;
                ws.Cell(row, 5).Value = st.Actual;
                ws.Cell(row, 6).Value = Math.Round(st.Percentage, 1);
                ws.Cell(row, 6).Style.NumberFormat.Format = "0.0\"%\"";
                row++;
            }
        }

        ws.Columns().AdjustToContents();

        return ExcelFile(wb, "Укомплектованість_зведення.xlsx");
    }

    // ─── Private data methods ───

    private async Task<List<SubdivisionReportRow>> GetSubdivisionData(DateTime from, DateTime to)
    {
        return await _db.ActivityResults
            .Where(a => a.PeriodStart >= from && a.PeriodEnd <= to)
            .GroupBy(a => new { a.SubdivisionId, a.Subdivision.Name })
            .Select(g => new SubdivisionReportRow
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
    }

    private async Task<List<InspectorReportRow>> GetInspectorData(int subdivisionId, DateTime from, DateTime to)
    {
        return await _db.ActivityResults
            .Where(a => a.SubdivisionId == subdivisionId && a.PeriodStart >= from && a.PeriodEnd <= to)
            .GroupBy(a => new { a.InspectorId, a.Inspector.LastName, a.Inspector.FirstName, a.Inspector.Patronymic })
            .Select(g => new InspectorReportRow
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
    }

    private async Task<List<ArticleReportRow>> GetArticleData(DateTime from, DateTime to)
    {
        return await _db.DetentionResults
            .Where(d => d.ActivityResult.PeriodStart >= from && d.ActivityResult.PeriodEnd <= to)
            .GroupBy(d => new { d.ArticleId, d.Article.Code, d.Article.Description })
            .Select(g => new ArticleReportRow
            {
                ArticleId = g.Key.ArticleId,
                ArticleCode = g.Key.Code,
                ArticleDescription = g.Key.Description,
                TotalCount = g.Sum(x => x.Count),
            })
            .OrderByDescending(x => x.TotalCount)
            .ToListAsync();
    }

    private async Task<List<StaffingReportRow>> GetStaffingData()
    {
        return await _db.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Select(s => new StaffingReportRow
            {
                Id = s.Id,
                Name = s.Name,
                Type = s.Type,
                InspectorCount = s.Inspectors.Count(i => !i.IsVacant),
                VacantCount = s.Inspectors.Count(i => i.IsVacant),
                Staffings = s.Staffings.Select(st => new StaffingItemRow
                {
                    ResourceType = st.ResourceType,
                    Authorized = st.Authorized,
                    Actual = st.Actual,
                    Percentage = st.Authorized > 0 ? (double)st.Actual / st.Authorized * 100 : 0,
                }).ToList(),
            })
            .ToListAsync();
    }

    // ─── Helpers ───

    private FileContentResult ExcelFile(XLWorkbook wb, string fileName)
    {
        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return File(
            ms.ToArray(),
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            fileName);
    }

    private static void StyleHeaderRow(IXLWorksheet ws, int row, int colCount)
    {
        var range = ws.Range(row, 1, row, colCount);
        range.Style.Font.Bold = true;
        range.Style.Fill.BackgroundColor = XLColor.DarkGreen;
        range.Style.Font.FontColor = XLColor.White;
        range.Style.Border.BottomBorder = XLBorderStyleValues.Medium;
    }

    private static void StyleTotalsRow(IXLWorksheet ws, int row, int colCount)
    {
        var range = ws.Range(row, 1, row, colCount);
        range.Style.Font.Bold = true;
        range.Style.Border.TopBorder = XLBorderStyleValues.Double;
        range.Style.Fill.BackgroundColor = XLColor.LightGray;
    }

    // ─── DTOs ───

    private class SubdivisionReportRow
    {
        public int SubdivisionId { get; set; }
        public string SubdivisionName { get; set; } = "";
        public int ReceivedInfoCount { get; set; }
        public int VerifiedInfoCount { get; set; }
        public int RealizedInfoCount { get; set; }
        public int TotalDetentions { get; set; }
        public int RecordCount { get; set; }
    }

    private class InspectorReportRow
    {
        public int InspectorId { get; set; }
        public string InspectorFullName { get; set; } = "";
        public int ReceivedInfoCount { get; set; }
        public int VerifiedInfoCount { get; set; }
        public int RealizedInfoCount { get; set; }
        public int TotalDetentions { get; set; }
        public int RecordCount { get; set; }
    }

    private class ArticleReportRow
    {
        public int ArticleId { get; set; }
        public string ArticleCode { get; set; } = "";
        public string ArticleDescription { get; set; } = "";
        public int TotalCount { get; set; }
    }

    private class StaffingReportRow
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string Type { get; set; } = "";
        public int InspectorCount { get; set; }
        public int VacantCount { get; set; }
        public List<StaffingItemRow> Staffings { get; set; } = new();
    }

    private class StaffingItemRow
    {
        public string ResourceType { get; set; } = "";
        public int Authorized { get; set; }
        public int Actual { get; set; }
        public double Percentage { get; set; }
    }
}
