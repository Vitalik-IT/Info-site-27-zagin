using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BorderGuard.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ActivityResultsController : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        return Ok(new { message = "Activity results endpoint - not implemented yet" });
    }
}
