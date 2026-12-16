using System.Security.Claims;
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

    [HttpGet("inspector-results")]
    public async Task<IActionResult> InspectorResults(
        [FromQuery] int? subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var data = await GetInspectorResultsData(subdivisionId, from, to);
        return Ok(data);
    }

    [HttpGet("comparative")]
    public async Task<IActionResult> Comparative(
        [FromQuery] int? subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        var duration = to - from;
        var prevTo = from.AddDays(-1);
        var prevFrom = prevTo - duration;

        var current = await GetSubdivisionData(from, to);
        var previous = await GetSubdivisionData(prevFrom, prevTo);

        return Ok(new { current, previous });
    }

    [HttpGet("report-notes")]
    public async Task<IActionResult> GetReportNote(
        [FromQuery] int? subdivisionId,
        [FromQuery] DateTime from,
        [FromQuery] DateTime to)
    {
        from = ToUtc(from); to = ToUtc(to);
        var note = await _db.ReportNotes
            .Where(n => n.SubdivisionId == subdivisionId && n.PeriodStart == from && n.PeriodEnd == to)
            .Select(n => new { n.Id, n.Content, n.UpdatedAt })
            .FirstOrDefaultAsync();

        return Ok(note ?? new { Id = 0, Content = "", UpdatedAt = DateTime.UtcNow });
    }

    [HttpPut("report-notes")]
    public async Task<IActionResult> SaveReportNote([FromBody] SaveReportNoteRequest request)
    {
        var from = ToUtc(request.PeriodStart);
        var to = ToUtc(request.PeriodEnd);

        var note = await _db.ReportNotes
            .FirstOrDefaultAsync(n => n.SubdivisionId == request.SubdivisionId && n.PeriodStart == from && n.PeriodEnd == to);

        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        int? userId = userIdClaim != null ? int.Parse(userIdClaim) : null;

        if (note == null)
        {
            note = new BorderGuard.Core.Entities.ReportNote
            {
                SubdivisionId = request.SubdivisionId,
                PeriodStart = from,
                PeriodEnd = to,
                Content = request.Content,
                UserId = userId,
            };
            _db.ReportNotes.Add(note);
        }
        else
        {
            note.Content = request.Content;
            note.UpdatedAt = DateTime.UtcNow;
            note.UserId = userId;
        }

        await _db.SaveChangesAsync();
        return Ok(new { note.Id });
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
        const int totalCols = 25;

        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("27 ПРИКЗ");

        ws.Cell(1, 1).Value = $"Звіт ПМО 27 ПРИКЗ ({from:dd.MM.yyyy} — {to:dd.MM.yyyy})";
        ws.Range(1, 1, 1, totalCols).Merge().Style.Font.Bold = true;
        ws.Range(1, 1, 1, totalCols).Style.Font.FontSize = 14;

        // Row 3: Group headers (first level)
        void MergeHeader(int r, int c, int span, string text)
        {
            ws.Cell(r, c).Value = text;
            if (span > 1) ws.Range(r, c, r, c + span - 1).Merge();
        }
        MergeHeader(3, 1, 1, "Підрозділ"); ws.Range(3, 1, 4, 1).Merge();
        MergeHeader(3, 2, 4, "О/с штат");
        MergeHeader(3, 6, 5, "О/с список");
        MergeHeader(3, 11, 1, "Укомпл. %"); ws.Range(3, 11, 4, 11).Merge();
        MergeHeader(3, 12, 1, "Пройшли навч."); ws.Range(3, 12, 4, 12).Merge();
        MergeHeader(3, 13, 2, "Вод. посвідчень");
        MergeHeader(3, 15, 2, "Забезп. технікою штат");
        MergeHeader(3, 17, 2, "Забезп. технікою список");
        MergeHeader(3, 19, 2, "Технічні засоби");
        MergeHeader(3, 21, 2, "Виконання завдань");
        MergeHeader(3, 23, 2, "Стан роботи з інф.");

        // Row 4: Sub-column headers (second level)
        string[] subHeaders = [
            "", // col 1 merged
            "НГ", "ІПС 1 кат", "ІПС 1 кат-водій", "всього",
            "НВ", "НГ/СІПС", "ІПС 1 кат", "ІПС 1 кат-водій", "всього",
            "", // col 11 merged
            "", // col 12 merged
            "кат А", "кат В,С",
            "Авто", "Мотоцикли",
            "Авто", "Мотоцикли",
            "Відеореєстр.", "Планшети",
            "участь у сл. п/н", "виконання завдань",
            "отримано", "реалізовано"
        ];
        // Only write non-merged sub-headers
        int[] subCols = [2,3,4,5, 6,7,8,9,10, 13,14, 15,16, 17,18, 19,20, 21,22, 23,24];
        // Map subHeaders by position
        for (int i = 0; i < subHeaders.Length; i++)
        {
            if (!string.IsNullOrEmpty(subHeaders[i]))
                ws.Cell(4, i + 1).Value = subHeaders[i];
        }

        // Style both header rows
        StyleHeaderRow(ws, 3, totalCols);
        StyleHeaderRow(ws, 4, totalCols);
        ws.Range(3, 1, 4, totalCols).Style.Alignment.Horizontal = XLAlignmentHorizontalValues.Center;
        ws.Range(3, 1, 4, totalCols).Style.Alignment.Vertical = XLAlignmentVerticalValues.Center;
        ws.Range(3, 1, 4, totalCols).Style.Alignment.WrapText = true;

        // Data rows
        int row = 5;
        foreach (var item in data)
        {
            bool isParent = item.ParentId == null;
            ws.Cell(row, 1).Value = item.SubdivisionName;
            ws.Cell(row, 2).Value = item.StaffNg;
            ws.Cell(row, 3).Value = item.StaffIps1;
            ws.Cell(row, 4).Value = item.StaffIps1Driver;
            ws.Cell(row, 5).Value = item.StaffTotal;
            ws.Cell(row, 6).Value = item.ActualNv;
            ws.Cell(row, 7).Value = item.ActualNg;
            ws.Cell(row, 8).Value = item.ActualIps1;
            ws.Cell(row, 9).Value = item.ActualIps1Driver;
            ws.Cell(row, 10).Value = item.ActualTotal;
            ws.Cell(row, 11).Value = Math.Round(item.StaffPercentage, 1);
            ws.Cell(row, 11).Style.NumberFormat.Format = "0.0\"%\"";
            ws.Cell(row, 12).Value = item.TrainedCount;
            ws.Cell(row, 13).Value = item.DriverLicenseA;
            ws.Cell(row, 14).Value = item.DriverLicenseBC;
            ws.Cell(row, 15).Value = item.VehicleAutoAuthorized;
            ws.Cell(row, 16).Value = item.VehicleMotoAuthorized;
            ws.Cell(row, 17).Value = item.VehicleAutoActual;
            ws.Cell(row, 18).Value = item.VehicleMotoActual;
            ws.Cell(row, 19).Value = item.VideoRecorders;
            ws.Cell(row, 20).Value = item.Tablets;
            ws.Cell(row, 21).Value = item.ServiceParticipation;
            ws.Cell(row, 22).Value = item.TaskExecution;
            ws.Cell(row, 23).Value = item.ReceivedInfoCount;
            ws.Cell(row, 24).Value = item.RealizedInfoCount;
            if (isParent)
            {
                ws.Range(row, 1, row, totalCols).Style.Font.Bold = true;
                ws.Range(row, 1, row, totalCols).Style.Fill.BackgroundColor = XLColor.FromHtml("#E8F5E9");
            }
            row++;
        }

        // Totals row
        ws.Cell(row, 1).Value = "27 ПРИКЗ";
        ws.Cell(row, 2).Value = data.Sum(x => x.StaffNg);
        ws.Cell(row, 3).Value = data.Sum(x => x.StaffIps1);
        ws.Cell(row, 4).Value = data.Sum(x => x.StaffIps1Driver);
        ws.Cell(row, 5).Value = data.Sum(x => x.StaffTotal);
        ws.Cell(row, 6).Value = data.Sum(x => x.ActualNv);
        ws.Cell(row, 7).Value = data.Sum(x => x.ActualNg);
        ws.Cell(row, 8).Value = data.Sum(x => x.ActualIps1);
        ws.Cell(row, 9).Value = data.Sum(x => x.ActualIps1Driver);
        ws.Cell(row, 10).Value = data.Sum(x => x.ActualTotal);
        var totalStaff = data.Sum(x => x.StaffTotal);
        ws.Cell(row, 11).Value = totalStaff > 0 ? Math.Round((double)data.Sum(x => x.ActualTotal) / totalStaff * 100, 1) : 0;
        ws.Cell(row, 11).Style.NumberFormat.Format = "0.0\"%\"";
        ws.Cell(row, 12).Value = data.Sum(x => x.TrainedCount);
        ws.Cell(row, 13).Value = data.Sum(x => x.DriverLicenseA);
        ws.Cell(row, 14).Value = data.Sum(x => x.DriverLicenseBC);
        ws.Cell(row, 15).Value = data.Sum(x => x.VehicleAutoAuthorized);
        ws.Cell(row, 16).Value = data.Sum(x => x.VehicleMotoAuthorized);
        ws.Cell(row, 17).Value = data.Sum(x => x.VehicleAutoActual);
        ws.Cell(row, 18).Value = data.Sum(x => x.VehicleMotoActual);
        ws.Cell(row, 19).Value = data.Sum(x => x.VideoRecorders);
        ws.Cell(row, 20).Value = data.Sum(x => x.Tablets);
        ws.Cell(row, 21).Value = data.Sum(x => x.ServiceParticipation);
        ws.Cell(row, 22).Value = data.Sum(x => x.TaskExecution);
        ws.Cell(row, 23).Value = data.Sum(x => x.ReceivedInfoCount);
        ws.Cell(row, 24).Value = data.Sum(x => x.RealizedInfoCount);
        StyleTotalsRow(ws, row, totalCols);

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
        string[] headers = [
            "Підрозділ",
            "НГ шт", "ІПС1 шт", "ІПС1-в шт", "всього шт",
            "НВ сп", "НГ сп", "ІПС1 сп", "ІПС1-в сп", "всього сп",
            "Укомпл.%", "Навч.",
            "кат А", "кат В,С",
            "Авто шт", "Мото шт", "Авто сп", "Мото сп",
            "Відео", "Планш.",
            "уч. сл.", "вик. завд.",
            "отрим.", "реаліз."
        ];
        var rows = data.Select(d => new[] {
            d.SubdivisionName,
            d.StaffNg.ToString(), d.StaffIps1.ToString(), d.StaffIps1Driver.ToString(), d.StaffTotal.ToString(),
            d.ActualNv.ToString(), d.ActualNg.ToString(), d.ActualIps1.ToString(), d.ActualIps1Driver.ToString(), d.ActualTotal.ToString(),
            $"{Math.Round(d.StaffPercentage, 1)}%", d.TrainedCount.ToString(),
            d.DriverLicenseA.ToString(), d.DriverLicenseBC.ToString(),
            d.VehicleAutoAuthorized.ToString(), d.VehicleMotoAuthorized.ToString(), d.VehicleAutoActual.ToString(), d.VehicleMotoActual.ToString(),
            d.VideoRecorders.ToString(), d.Tablets.ToString(),
            d.ServiceParticipation.ToString(), d.TaskExecution.ToString(),
            d.ReceivedInfoCount.ToString(), d.RealizedInfoCount.ToString()
        }).ToList();
        var totalStaff = data.Sum(x => x.StaffTotal);
        var totalPct = totalStaff > 0 ? Math.Round((double)data.Sum(x => x.ActualTotal) / totalStaff * 100, 1) : 0;
        rows.Add([
            "27 ПРИКЗ",
            data.Sum(x => x.StaffNg).ToString(), data.Sum(x => x.StaffIps1).ToString(), data.Sum(x => x.StaffIps1Driver).ToString(), data.Sum(x => x.StaffTotal).ToString(),
            data.Sum(x => x.ActualNv).ToString(), data.Sum(x => x.ActualNg).ToString(), data.Sum(x => x.ActualIps1).ToString(), data.Sum(x => x.ActualIps1Driver).ToString(), data.Sum(x => x.ActualTotal).ToString(),
            $"{totalPct}%", data.Sum(x => x.TrainedCount).ToString(),
            data.Sum(x => x.DriverLicenseA).ToString(), data.Sum(x => x.DriverLicenseBC).ToString(),
            data.Sum(x => x.VehicleAutoAuthorized).ToString(), data.Sum(x => x.VehicleMotoAuthorized).ToString(), data.Sum(x => x.VehicleAutoActual).ToString(), data.Sum(x => x.VehicleMotoActual).ToString(),
            data.Sum(x => x.VideoRecorders).ToString(), data.Sum(x => x.Tablets).ToString(),
            data.Sum(x => x.ServiceParticipation).ToString(), data.Sum(x => x.TaskExecution).ToString(),
            data.Sum(x => x.ReceivedInfoCount).ToString(), data.Sum(x => x.RealizedInfoCount).ToString()
        ]);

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
            .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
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
            .Where(a => a.SubdivisionId == subdivisionId && a.PeriodStart <= to && a.PeriodEnd >= from)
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
            .Where(d => d.ActivityResult.PeriodStart <= to && d.ActivityResult.PeriodEnd >= from)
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

        // Position title classification helpers
        static bool IsNg(string title) => title.Contains("НГ");
        static bool IsIps1(string title) => (title == "ІПС-1 категорії" || title == "ІПС-2 категорії");
        static bool IsIps1Driver(string title) => title.Contains("водій");

        var subdivisions = await _db.Subdivisions
            .Where(s => s.IsActive)
            .OrderBy(s => s.ParentId.HasValue ? s.ParentId.Value : s.Id)
            .ThenBy(s => s.ParentId.HasValue ? 1 : 0)
            .ThenBy(s => s.SortOrder)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.ParentId,
                // All inspectors with position info (for штат = all, список = non-vacant)
                Inspectors = s.Inspectors.Select(i => new
                {
                    i.IsVacant,
                    PositionTitle = i.Position.Title,
                    DriverCategories = i.DriverLicenses.Select(dl => dl.Category).ToList(),
                }).ToList(),
                // Staffing data
                AutoAuthorized = s.Staffings
                    .Where(st => st.ResourceType == "ТЗСП")
                    .Select(st => st.Authorized)
                    .FirstOrDefault(),
                AutoActual = s.Staffings
                    .Where(st => st.ResourceType == "ТЗСП")
                    .Select(st => st.Actual)
                    .FirstOrDefault(),
                MotoAuthorized = s.Staffings
                    .Where(st => st.ResourceType == "Мотоцикл")
                    .Select(st => st.Authorized)
                    .FirstOrDefault(),
                MotoActual = s.Staffings
                    .Where(st => st.ResourceType == "Мотоцикл")
                    .Select(st => st.Actual)
                    .FirstOrDefault(),
            })
            .ToListAsync();

        var activityData = await _db.ActivityResults
            .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
            .GroupBy(a => a.SubdivisionId)
            .Select(g => new
            {
                SubdivisionId = g.Key,
                ReceivedInfoCount = g.Sum(x => x.ReceivedInfoCount),
                RealizedInfoCount = g.Sum(x => x.RealizedInfoCount),
                ServiceParticipation = g.Select(x => x.InspectorId).Distinct().Count(),
                TaskExecution = g.Count(),
            })
            .ToListAsync();

        var activityMap = activityData.ToDictionary(a => a.SubdivisionId);

        return subdivisions.Select(s =>
        {
            activityMap.TryGetValue(s.Id, out var act);

            // О/с штат — all inspectors (including vacant = authorized positions)
            var allInsp = s.Inspectors;
            int staffNg = allInsp.Count(i => IsNg(i.PositionTitle));
            int staffIps1 = allInsp.Count(i => IsIps1(i.PositionTitle));
            int staffIps1Driver = allInsp.Count(i => IsIps1Driver(i.PositionTitle));
            int staffTotal = allInsp.Count;

            // О/с список — non-vacant only
            var actualInsp = allInsp.Where(i => !i.IsVacant).ToList();
            int actualNg = actualInsp.Count(i => IsNg(i.PositionTitle));
            int actualIps1 = actualInsp.Count(i => IsIps1(i.PositionTitle));
            int actualIps1Driver = actualInsp.Count(i => IsIps1Driver(i.PositionTitle));
            int actualTotal = actualInsp.Count;

            // Driver licenses — count non-vacant inspectors who have category А or В/С
            int driverA = actualInsp.Count(i => i.DriverCategories.Any(c => c.Contains("А") || c.Contains("A")));
            int driverBC = actualInsp.Count(i => i.DriverCategories.Any(c => c.Contains("В") || c.Contains("С") || c.Contains("B") || c.Contains("C")));

            return new PrikzSummaryRow
            {
                SubdivisionId = s.Id,
                SubdivisionName = s.Name,
                ParentId = s.ParentId,
                StaffNg = staffNg,
                StaffIps1 = staffIps1,
                StaffIps1Driver = staffIps1Driver,
                StaffTotal = staffTotal,
                ActualNv = 0,
                ActualNg = actualNg,
                ActualIps1 = actualIps1,
                ActualIps1Driver = actualIps1Driver,
                ActualTotal = actualTotal,
                StaffPercentage = staffTotal > 0 ? (double)actualTotal / staffTotal * 100 : 0,
                TrainedCount = 0,
                DriverLicenseA = driverA,
                DriverLicenseBC = driverBC,
                VehicleAutoAuthorized = s.AutoAuthorized,
                VehicleMotoAuthorized = s.MotoAuthorized,
                VehicleAutoActual = s.AutoActual,
                VehicleMotoActual = s.MotoActual,
                VideoRecorders = 0,
                Tablets = 0,
                ServiceParticipation = act?.ServiceParticipation ?? 0,
                TaskExecution = act?.TaskExecution ?? 0,
                ReceivedInfoCount = act?.ReceivedInfoCount ?? 0,
                RealizedInfoCount = act?.RealizedInfoCount ?? 0,
            };
        }).ToList();
    }

    private async Task<List<InspectorResultRow>> GetInspectorResultsData(int? subdivisionId, DateTime from, DateTime to)
    {
        from = ToUtc(from); to = ToUtc(to);

        var query = _db.Inspectors
            .Where(i => !i.IsVacant);

        if (subdivisionId.HasValue)
            query = query.Where(i => i.SubdivisionId == subdivisionId.Value);

        return await query
            .OrderBy(i => i.Subdivision.SortOrder)
            .ThenBy(i => i.LastName)
            .Select(i => new InspectorResultRow
            {
                InspectorId = i.Id,
                SubdivisionId = i.SubdivisionId,
                SubdivisionName = i.Subdivision.Name,
                FullName = i.LastName + " " + i.FirstName + " " + i.Patronymic,
                Position = i.Position.Title,
                Rank = i.MilitaryRank,
                AppointmentDate = i.AppointmentDate,
                DriverLicenses = string.Join(", ", i.DriverLicenses.Select(d => d.Category)),
                Vehicles = string.Join(", ", i.InspectorVehicles.Select(iv =>
                    iv.Vehicle.Brand + " " + iv.Vehicle.Model + " (" + iv.Vehicle.RegistrationNumber + ")")),
                ReceivedInfoCount = i.ActivityResults
                    .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
                    .Sum(a => a.ReceivedInfoCount),
                VerifiedInfoCount = i.ActivityResults
                    .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
                    .Sum(a => a.VerifiedInfoCount),
                RealizedInfoCount = i.ActivityResults
                    .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
                    .Sum(a => a.RealizedInfoCount),
                TotalDetentions = i.ActivityResults
                    .Where(a => a.PeriodStart <= to && a.PeriodEnd >= from)
                    .SelectMany(a => a.DetentionResults)
                    .Sum(d => d.Count),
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
        public int? ParentId { get; set; }
        // О/с штат (all inspectors including vacant = authorized positions)
        public int StaffNg { get; set; }
        public int StaffIps1 { get; set; }
        public int StaffIps1Driver { get; set; }
        public int StaffTotal { get; set; }
        // О/с список (non-vacant only = actual)
        public int ActualNv { get; set; }
        public int ActualNg { get; set; }
        public int ActualIps1 { get; set; }
        public int ActualIps1Driver { get; set; }
        public int ActualTotal { get; set; }
        // Percentage
        public double StaffPercentage { get; set; }
        // Training
        public int TrainedCount { get; set; }
        // Driver licenses
        public int DriverLicenseA { get; set; }
        public int DriverLicenseBC { get; set; }
        // Vehicle staffing
        public int VehicleAutoAuthorized { get; set; }
        public int VehicleMotoAuthorized { get; set; }
        public int VehicleAutoActual { get; set; }
        public int VehicleMotoActual { get; set; }
        // Technical equipment (0 for now)
        public int VideoRecorders { get; set; }
        public int Tablets { get; set; }
        // Task execution
        public int ServiceParticipation { get; set; }
        public int TaskExecution { get; set; }
        // Information work
        public int ReceivedInfoCount { get; set; }
        public int RealizedInfoCount { get; set; }
    }

    private class InspectorResultRow
    {
        public int InspectorId { get; set; }
        public int SubdivisionId { get; set; }
        public string SubdivisionName { get; set; } = "";
        public string FullName { get; set; } = "";
        public string Position { get; set; } = "";
        public string Rank { get; set; } = "";
        public DateTime? AppointmentDate { get; set; }
        public string DriverLicenses { get; set; } = "";
        public string Vehicles { get; set; } = "";
        public int ReceivedInfoCount { get; set; }
        public int VerifiedInfoCount { get; set; }
        public int RealizedInfoCount { get; set; }
        public int TotalDetentions { get; set; }
    }

    public class SaveReportNoteRequest
    {
        public int? SubdivisionId { get; set; }
        public DateTime PeriodStart { get; set; }
        public DateTime PeriodEnd { get; set; }
        public string Content { get; set; } = "";
    }
}
