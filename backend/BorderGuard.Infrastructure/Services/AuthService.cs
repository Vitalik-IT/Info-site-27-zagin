using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BorderGuard.Core.DTOs;
using BorderGuard.Core.Interfaces;
using BorderGuard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace BorderGuard.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Subdivision)
            .Include(u => u.Inspector)
            .FirstOrDefaultAsync(u => u.Login == request.Login && u.IsActive);

        if (user == null)
            return null;

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = GenerateJwtToken(user);

        return new AuthResponse
        {
            Token = token,
            User = MapToDto(user)
        };
    }

    public async Task<UserDto?> GetCurrentUserAsync(int userId)
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Subdivision)
            .Include(u => u.Inspector)
            .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);

        return user == null ? null : MapToDto(user);
    }

    public string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password);
    }

    private string GenerateJwtToken(Core.Entities.User user)
    {
        var key = _configuration["Jwt:Key"] ?? "SuperSecretKeyForDev_ChangeInProduction_MinLength32!";
        var issuer = _configuration["Jwt:Issuer"] ?? "BorderGuardAPI";
        var audience = _configuration["Jwt:Audience"] ?? "BorderGuardClient";
        var expirationMinutes = int.Parse(_configuration["Jwt:ExpirationInMinutes"] ?? "480");

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Login),
            new Claim(ClaimTypes.Role, user.Role.Name),
            new Claim("subdivisionId", user.SubdivisionId?.ToString() ?? "")
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserDto MapToDto(Core.Entities.User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Login = user.Login,
            Role = user.Role.Name,
            RoleId = user.RoleId,
            SubdivisionId = user.SubdivisionId,
            SubdivisionName = user.Subdivision?.Name,
            InspectorId = user.Inspector?.Id
        };
    }
}
