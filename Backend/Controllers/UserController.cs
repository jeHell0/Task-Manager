using Microsoft.AspNetCore.Mvc;
using MyBackend.Models;

namespace MyBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private static readonly List<User> _users = new List<User>
    {
        new User { Id = 1, Username = "admin", Password = "password" },
        new User { Id = 2, Username = "testuser", Password = "password" }
    };

    [HttpPost("register")]
    public IActionResult Register([FromBody] User request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { Message = "Username and password are required." });
        }

        if (_users.Any(u => u.Username.Equals(request.Username, StringComparison.OrdinalIgnoreCase)))
        {
            return BadRequest(new { Message = "Username is already taken." });
        }

        request.Id = _users.Any() ? _users.Max(u => u.Id) + 1 : 1;
        _users.Add(request);

        return Ok(new { UserId = request.Id, Username = request.Username });
    }

    [HttpPost("login")]
    public IActionResult Login([FromBody] User request)
    {
        var user = _users.FirstOrDefault(u => u.Username.Equals(request.Username, StringComparison.OrdinalIgnoreCase) && u.Password == request.Password);
        if (user == null)
        {
            return Unauthorized(new { Message = "Invalid username or password." });
        }

        return Ok(new { UserId = user.Id, Username = user.Username });
    }
}
