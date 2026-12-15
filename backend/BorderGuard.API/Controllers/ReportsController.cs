using BorderGuard.Infrastructure.Data;
using ClosedXML.Excel;
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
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

    [HttpGet("27prikz-summary")]
    public async Task<IActionResult> PrikzSummary([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await Get27PrikzData(from, to);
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

    [HttpGet("export/27prikz-summary")]
    public async Task<IActionResult> ExportPrikzSummary([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await Get27PrikzData(from, to);

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("27 ПРИКЗ");

        ws.Cell(1, 1).Value = $"Звіт ПМО 27 ПРИКЗ ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})";
        ws.Range(1, 1, 1, 11).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, 11).Style.Font.FontSize = 14;

        string[] headers = ["Підрозділ", "О/с штат", "О/с список", "Укомпл. %", "Вод. посв. кат. А", "Вод. посв. кат. В,С", "Авто. техніка (штат/список)", "Отримано інф.", "Перевірено", "Реалізовано", "Затримання"];
        for (int i = 0; i < headers.Length; i++)
            ws.Cell(3, i + 1).Value = headers[i];
        StyleHeaderRow(ws, 3, headers.Length);

        int row = 4;
        foreach (var item in data)
        {
            ws.Cell(row, 1).Value = item.SubdivisionName;
            ws.Cell(row, 2).Value = item.StaffAuthorized;
            ws.Cell(row, 3).Value = item.StaffActual;
            ws.Cell(row, 4).Value = Math.Round(item.StaffPercentage, 1);
            ws.Cell(row, 4).Style.NumberFormat.Format = "0.0\"%\"";
            ws.Cell(row, 5).Value = item.DriverLicenseA;
            ws.Cell(row, 6).Value = item.DriverLicenseBC;
            ws.Cell(row, 7).Value = item.VehicleInfo;
            ws.Cell(row, 8).Value = item.ReceivedInfoCount;
            ws.Cell(row, 9).Value = item.VerifiedInfoCount;
            ws.Cell(row, 10).Value = item.RealizedInfoCount;
            ws.Cell(row, 11).Value = item.TotalDetentions;
            row++;
        }

        ws.Cell(row, 1).Value = "ВСЬОГО";
        ws.Cell(row, 2).Value = data.Sum(x => x.StaffAuthorized);
        ws.Cell(row, 3).Value = data.Sum(x => x.StaffActual);
        var totalAuth = data.Sum(x => x.StaffAuthorized);
        ws.Cell(row, 4).Value = totalAuth > 0 ? Math.Round((double)data.Sum(x => x.StaffActual) / totalAuth * 100, 1) : 0;
        ws.Cell(row, 4).Style.NumberFormat.Format = "0.0\"%\"";
        ws.Cell(row, 5).Value = data.Sum(x => x.DriverLicenseA);
        ws.Cell(row, 6).Value = data.Sum(x => x.DriverLicenseBC);
        ws.Cell(row, 7).Value = "";
        ws.Cell(row, 8).Value = data.Sum(x => x.ReceivedInfoCount);
        ws.Cell(row, 9).Value = data.Sum(x => x.VerifiedInfoCount);
        ws.Cell(row, 10).Value = data.Sum(x => x.RealizedInfoCount);
        ws.Cell(row, 11).Value = data.Sum(x => x.TotalDetentions);
        StyleTotalsRow(ws, row, headers.Length);

        ws.Columns().AdjustToContents();

        return ExcelFile(wb, $"27ПРИКЗ_звіт_{from:yyyyMMdd}_{to:yyyyMMdd}.xlsx");
    }

    // ─── Word export endpoints ───

    [HttpGet("export-word/by-subdivision")]
    public async Task<IActionResult> ExportWordBySubdivision([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetSubdivisionData(from, to);
        string[] headers = ["Підрозділ", "Отримано інф.", "Перевірено", "Реалізовано", "Затримання", "К-сть записів"];
        var rows = data.Select(d => new[] { d.SubdivisionName, d.ReceivedInfoCount.ToString(), d.VerifiedInfoCount.ToString(), d.RealizedInfoCount.ToString(), d.TotalDetentions.ToString(), d.RecordCount.ToString() }).ToList();
        rows.Add(["ВСЬОГО", data.Sum(x => x.ReceivedInfoCount).ToString(), data.Sum(x => x.VerifiedInfoCount).ToString(), data.Sum(x => x.RealizedInfoCount).ToString(), data.Sum(x => x.TotalDetentions).ToString(), data.Sum(x => x.RecordCount).ToString()]);

        var ms = BuildWordTable($"Звіт за підрозділами ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})", headers, rows);
        return WordFile(ms, $"Звіт_підрозділи_{from:yyyyMMdd}_{to:yyyyMMdd}.docx");
    }

    [HttpGet("export-word/by-inspector")]
    public async Task<IActionResult> ExportWordByInspector(
        [FromQuery] int subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var data = await GetInspectorData(subdivisionId, from, to);
        var subName = await _db.Subdivisions.Where(s => s.Id == subdivisionId).Select(s => s.Name).FirstOrDefaultAsync() ?? "Підрозділ";
        string[] headers = ["Інспектор", "Отримано інф.", "Перевірено", "Реалізовано", "Затримання", "К-сть записів"];
        var rows = data.Select(d => new[] { d.InspectorFullName, d.ReceivedInfoCount.ToString(), d.VerifiedInfoCount.ToString(), d.RealizedInfoCount.ToString(), d.TotalDetentions.ToString(), d.RecordCount.ToString() }).ToList();
        rows.Add(["ВСЬОГО", data.Sum(x => x.ReceivedInfoCount).ToString(), data.Sum(x => x.VerifiedInfoCount).ToString(), data.Sum(x => x.RealizedInfoCount).ToString(), data.Sum(x => x.TotalDetentions).ToString(), data.Sum(x => x.RecordCount).ToString()]);

        var ms = BuildWordTable($"Звіт за інспекторами — {subName} ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})", headers, rows);
        return WordFile(ms, $"Звіт_інспектори_{from:yyyyMMdd}_{to:yyyyMMdd}.docx");
    }

    [HttpGet("export-word/detentions-by-article")]
    public async Task<IActionResult> ExportWordDetentionsByArticle([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await GetArticleData(from, to);
        string[] headers = ["Код статті", "Опис", "Кількість затримань"];
        var rows = data.Select(d => new[] { d.ArticleCode, d.ArticleDescription, d.TotalCount.ToString() }).ToList();
        rows.Add(["ВСЬОГО", "", data.Sum(x => x.TotalCount).ToString()]);

        var ms = BuildWordTable($"Затримання за статтями ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})", headers, rows);
        return WordFile(ms, $"Затримання_статті_{from:yyyyMMdd}_{to:yyyyMMdd}.docx");
    }

    [HttpGet("export-word/staffing-summary")]
    public async Task<IActionResult> ExportWordStaffingSummary()
    {
        var data = await GetStaffingData();
        string[] headers = ["Підрозділ", "Тип", "Ресурс", "Штат", "Список", "% укомплект."];
        var rows = new List<string[]>();
        foreach (var sub in data)
            foreach (var st in sub.Staffings)
                rows.Add([sub.Name, sub.Type, st.ResourceType, st.Authorized.ToString(), st.Actual.ToString(), $"{Math.Round(st.Percentage, 1)}%"]);

        var ms = BuildWordTable("Зведення укомплектованості підрозділів", headers, rows);
        return WordFile(ms, "Укомплектованість_зведення.docx");
    }

    [HttpGet("export-word/27prikz-summary")]
    public async Task<IActionResult> ExportWordPrikzSummary([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        var data = await Get27PrikzData(from, to);
        string[] headers = ["Підрозділ", "О/с штат", "О/с список", "Укомпл. %", "Кат. А", "Кат. В,С", "Авто.", "Отримано", "Перевірено", "Реалізовано", "Затримання"];
        var rows = data.Select(d => new[] {
            d.SubdivisionName, d.StaffAuthorized.ToString(), d.StaffActual.ToString(),
            $"{Math.Round(d.StaffPercentage, 1)}%", d.DriverLicenseA.ToString(), d.DriverLicenseBC.ToString(),
            d.VehicleInfo, d.ReceivedInfoCount.ToString(), d.VerifiedInfoCount.ToString(),
            d.RealizedInfoCount.ToString(), d.TotalDetentions.ToString()
        }).ToList();
        var totalAuth = data.Sum(x => x.StaffAuthorized);
        var totalPct = totalAuth > 0 ? Math.Round((double)data.Sum(x => x.StaffActual) / totalAuth * 100, 1) : 0;
        rows.Add(["ВСЬОГО", data.Sum(x => x.StaffAuthorized).ToString(), data.Sum(x => x.StaffActual).ToString(),
            $"{totalPct}%", data.Sum(x => x.DriverLicenseA).ToString(), data.Sum(x => x.DriverLicenseBC).ToString(),
            "", data.Sum(x => x.ReceivedInfoCount).ToString(), data.Sum(x => x.VerifiedInfoCount).ToString(),
            data.Sum(x => x.RealizedInfoCount).ToString(), data.Sum(x => x.TotalDetentions).ToString()]);

        var ms = BuildWordTable($"Звіт ПМО 27 ПРИКЗ ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})", headers, rows);
        return WordFile(ms, $"27ПРИКЗ_звіт_{from:yyyyMMdd}_{to:yyyyMMdd}.docx");
    }

    // ─── Private data methods ───

    private static DateTime ToUtc(DateTime dt) =>
        dt.Kind == DateTimeKind.Unspecified ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : dt.ToUniversalTime();

    private async Task<List<SubdivisionReportRow>> GetSubdivisionData(DateTime from, DateTime to)
    {
        from = ToUtc(from); to = ToUtc(to);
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
        from = ToUtc(from); to = ToUtc(to);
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
        from = ToUtc(from); to = ToUtc(to);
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

    private async Task<List<PrikzSummaryRow>> Get27PrikzData(DateTime from, DateTime to)
    {
        from = ToUtc(from); to = ToUtc(to);

        var subdivisions = await _db.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.SortOrder)
            .Select(s => new
            {
                s.Id,
                s.Name,
                StaffAuthorized = s.Staffings
                    .Where(st => st.ResourceType == "Особовий склад")
                    .Select(st => st.Authorized)
                    .FirstOrDefault(),
                StaffActual = s.Staffings
                    .Where(st => st.ResourceType == "Особовий склад")
                    .Select(st => st.Actual)
                    .FirstOrDefault(),
                DriverLicenseA = s.Inspectors
                    .SelectMany(i => i.DriverLicenses)
                    .Count(dl => dl.Category == "A"),
                DriverLicenseBC = s.Inspectors
                    .SelectMany(i => i.DriverLicenses)
                    .Count(dl => dl.Category == "B" || dl.Category == "C"),
                VehicleAuthorized = s.Staffings
                    .Where(st => st.ResourceType == "Автомобільна техніка")
                    .Select(st => st.Authorized)
                    .FirstOrDefault(),
                VehicleActual = s.Vehicles.Count(),
            })
            .ToListAsync();

        var activityData = await _db.ActivityResults
            .Where(a => a.PeriodStart >= from && a.PeriodEnd <= to)
            .GroupBy(a => a.SubdivisionId)
            .Select(g => new
            {
                SubdivisionId = g.Key,
                ReceivedInfoCount = g.Sum(x => x.ReceivedInfoCount),
                VerifiedInfoCount = g.Sum(x => x.VerifiedInfoCount),
                RealizedInfoCount = g.Sum(x => x.RealizedInfoCount),
                TotalDetentions = g.SelectMany(x => x.DetentionResults).Sum(d => d.Count),
            })
            .ToListAsync();

        var activityMap = activityData.ToDictionary(a => a.SubdivisionId);

        return subdivisions.Select(s =>
        {
            activityMap.TryGetValue(s.Id, out var act);
            return new PrikzSummaryRow
            {
                SubdivisionId = s.Id,
                SubdivisionName = s.Name,
                StaffAuthorized = s.StaffAuthorized,
                StaffActual = s.StaffActual,
                StaffPercentage = s.StaffAuthorized > 0 ? (double)s.StaffActual / s.StaffAuthorized * 100 : 0,
                DriverLicenseA = s.DriverLicenseA,
                DriverLicenseBC = s.DriverLicenseBC,
                VehicleInfo = $"{s.VehicleAuthorized}/{s.VehicleActual}",
                ReceivedInfoCount = act?.ReceivedInfoCount ?? 0,
                VerifiedInfoCount = act?.VerifiedInfoCount ?? 0,
                RealizedInfoCount = act?.RealizedInfoCount ?? 0,
                TotalDetentions = act?.TotalDetentions ?? 0,
            };
        }).ToList();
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

    private FileContentResult WordFile(MemoryStream ms, string fileName)
    {
        return File(
            ms.ToArray(),
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            fileName);
    }

    private static MemoryStream BuildWordTable(string title, string[] headers, List<string[]> rows)
    {
        var ms = new MemoryStream();
        using (var doc = WordprocessingDocument.Create(ms, WordprocessingDocumentType.Document, true))
        {
            var mainPart = doc.AddMainDocumentPart();
            mainPart.Document = new Document(new Body());
            var body = mainPart.Document.Body!;

            // Title
            body.Append(new Paragraph(
                new ParagraphProperties(new SpacingBetweenLines { After = "200" }),
                new Run(
                    new RunProperties(new Bold(), new FontSize { Val = "28" }),
                    new Text(title))));

            // Table
            var table = new Table();
            var tblProps = new TableProperties(
                new TableBorders(
                    new TopBorder { Val = BorderValues.Single, Size = 4 },
                    new BottomBorder { Val = BorderValues.Single, Size = 4 },
                    new LeftBorder { Val = BorderValues.Single, Size = 4 },
                    new RightBorder { Val = BorderValues.Single, Size = 4 },
                    new InsideHorizontalBorder { Val = BorderValues.Single, Size = 4 },
                    new InsideVerticalBorder { Val = BorderValues.Single, Size = 4 }),
                new TableWidth { Type = TableWidthUnitValues.Pct, Width = "5000" });
            table.AppendChild(tblProps);

            // Header row
            var headerRow = new TableRow();
            foreach (var h in headers)
            {
                headerRow.Append(new TableCell(
                    new TableCellProperties(new Shading { Fill = "2E7D32", Val = ShadingPatternValues.Clear }),
                    new Paragraph(new Run(
                        new RunProperties(new Bold(), new Color { Val = "FFFFFF" }),
                        new Text(h)))));
            }
            table.Append(headerRow);

            // Data rows
            for (int i = 0; i < rows.Count; i++)
            {
                var isLast = i == rows.Count - 1 && rows[i][0] == "ВСЬОГО";
                var tr = new TableRow();
                foreach (var cell in rows[i])
                {
                    var runProps = isLast ? new RunProperties(new Bold()) : new RunProperties();
                    var cellProps = new TableCellProperties();
                    if (isLast)
                        cellProps.Append(new Shading { Fill = "E0E0E0", Val = ShadingPatternValues.Clear });
                    tr.Append(new TableCell(cellProps, new Paragraph(new Run(runProps, new Text(cell)))));
                }
                table.Append(tr);
            }

            body.Append(table);
        }

        ms.Position = 0;
        return ms;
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

    private class PrikzSummaryRow
    {
        public int SubdivisionId { get; set; }
        public string SubdivisionName { get; set; } = "";
        public int StaffAuthorized { get; set; }
        public int StaffActual { get; set; }
        public double StaffPercentage { get; set; }
        public int DriverLicenseA { get; set; }
        public int DriverLicenseBC { get; set; }
        public string VehicleInfo { get; set; } = "";
        public int ReceivedInfoCount { get; set; }
        public int VerifiedInfoCount { get; set; }
        public int RealizedInfoCount { get; set; }
        public int TotalDetentions { get; set; }
    }
}
