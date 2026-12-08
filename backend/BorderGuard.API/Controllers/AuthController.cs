using System.Security.Claims;
using BorderGuard.Core.DTOs;
using BorderGuard.Core.Interfaces;
using BorderGuard.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly AppDbContext _context;

    public AuthController(IAuthService authService, AppDbContext context)
    {
        _authService = authService;
        _context = context;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);

        if (result == null)
            return Unauthorized(new { message = "Невірний логін або пароль" });

        return Ok(result);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _authService.GetCurrentUserAsync(userId);
        if (user == null)
            return Unauthorized();

        return Ok(user);
    }

    [Authorize]
    [HttpGet("available-inspectors")]
    public async Task<IActionResult> GetAvailableInspectors()
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var currentUser = await _context.Users.FindAsync(userId);
        if (currentUser == null) return Unauthorized();

        var query = _context.Inspectors
            .Include(i => i.Position)
            .Include(i => i.Subdivision)
            .Where(i => !i.IsVacant && i.UserId == null);

        if (currentUser.SubdivisionId.HasValue)
            query = query.Where(i => i.SubdivisionId == currentUser.SubdivisionId.Value);

        var inspectors = await query
            .OrderBy(i => i.LastName)
            .Select(i => new
            {
                i.Id,
                FullName = $"{i.LastName} {i.FirstName} {i.Patronymic}".Trim(),
                PositionTitle = i.Position.Title,
                SubdivisionName = i.Subdivision.Name,
            })
            .ToListAsync();

        return Ok(inspectors);
    }

    [Authorize]
    [HttpPost("link-inspector")]
    public async Task<IActionResult> LinkInspector([FromBody] LinkInspectorRequest request)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        // Check inspector exists and is not linked
        var inspector = await _context.Inspectors.FindAsync(request.InspectorId);
        if (inspector == null)
            return NotFound("Інспектора не знайдено");
        if (inspector.UserId != null)
            return BadRequest("Цей інспектор вже прив'язаний до іншого користувача");
        if (inspector.IsVacant)
            return BadRequest("Не можна прив'язати вакантну посаду");

        // Unlink previous inspector if any
        var oldInspector = await _context.Inspectors.FirstOrDefaultAsync(i => i.UserId == userId);
        if (oldInspector != null)
            oldInspector.UserId = null;

        inspector.UserId = userId;
        await _context.SaveChangesAsync();

        // Return updated user data
        var user = await _authService.GetCurrentUserAsync(userId);
        return Ok(user);
    }

    public class LinkInspectorRequest
    {
        public int InspectorId { get; set; }
    }

    [Authorize]
    [HttpPut("change-credentials")]
    public async Task<IActionResult> ChangeCredentials([FromBody] ChangeCredentialsRequest request)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _context.Users.FindAsync(userId);
        if (user == null || !user.IsActive)
            return Unauthorized();

        // Verify current password
        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            return BadRequest(new { error = "Невірний поточний пароль" });

        // Update login if provided and changed
        if (!string.IsNullOrWhiteSpace(request.NewLogin) && request.NewLogin != user.Login)
        {
            var loginExists = await _context.Users.AnyAsync(u => u.Login == request.NewLogin && u.Id != userId);
            if (loginExists)
                return BadRequest(new { error = "Цей логін вже зайнятий" });
            user.Login = request.NewLogin;
        }

        // Update password if provided
        if (!string.IsNullOrWhiteSpace(request.NewPassword))
        {
            if (request.NewPassword.Length < 6)
                return BadRequest(new { error = "Пароль повинен містити мінімум 6 символів" });
            user.PasswordHash = _authService.HashPassword(request.NewPassword);
        }

        await _context.SaveChangesAsync();

        // Return updated user + new token (login may have changed)
        var updatedUser = await _authService.GetCurrentUserAsync(userId);
        var result = await _authService.LoginAsync(new LoginRequest { Login = user.Login, Password = request.NewPassword ?? request.CurrentPassword });

        return Ok(new { user = updatedUser, token = result?.Token });
    }

    public class ChangeCredentialsRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string? NewLogin { get; set; }
        public string? NewPassword { get; set; }
    }
}
