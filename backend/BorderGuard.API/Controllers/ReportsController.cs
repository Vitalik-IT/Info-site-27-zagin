using Microsoft.AspNetCore.Mvc;

namespace BorderGuard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        return Ok(new { message = "Reports endpoint - not implemented yet" });
    }
}
