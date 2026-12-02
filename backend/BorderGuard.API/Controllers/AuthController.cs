using Microsoft.AspNetCore.Mvc;

namespace BorderGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [HttpPost("login")]
    public IActionResult Login()
    {
        // TODO: Implement in Step 2
        return Ok(new { message = "Auth endpoint - not implemented yet" });
    }
}
