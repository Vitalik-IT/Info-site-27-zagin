using BorderGuard.Core.DTOs;

namespace BorderGuard.Core.Interfaces;

public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
    Task<UserDto?> GetCurrentUserAsync(int userId);
    string HashPassword(string password);
}
