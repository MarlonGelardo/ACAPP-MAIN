using Microsoft.AspNetCore.Mvc;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.Services;

namespace acapp_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AutoController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AutoController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var response = await _authService.LoginAsync(request);
                if (string.IsNullOrEmpty(response.Token))
                    return BadRequest(new { message = response.Message });
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                var response = await _authService.RegisterAsync(request);
                return Ok(new { message = "Registration successful" });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET /api/Auto/users — returns all users (admin only in production)
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            try
            {
                var users = await _authService.GetAllUsersAsync();
                return Ok(users.ToArray());   // plain array, no OData envelope
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET /api/Auto/users/me?email=... — fetch a single user's current role/subRole
        [HttpGet("users/me")]
        public async Task<IActionResult> GetMe([FromQuery] string email)
        {
            try
            {
                var users = await _authService.GetAllUsersAsync();
                var user  = users.FirstOrDefault(u =>
                    string.Equals(u.Email, email, StringComparison.OrdinalIgnoreCase));
                if (user == null) return NotFound(new { message = "User not found." });
                return Ok(user);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT /api/Auto/users/{id}/role — update a user's role and sub-role
        [HttpPut("users/{id}/role")]
        public async Task<IActionResult> UpdateRole(int id, [FromBody] UpdateRoleRequest request)
        {
            try
            {
                var user = await _authService.UpdateRoleAsync(id, request);
                if (user == null)
                    return NotFound(new { message = "User not found." });
                return Ok(new { message = $"Role updated to {request.Role}.", user });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
