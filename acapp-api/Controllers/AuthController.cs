using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.Services;
using System.Security.Claims;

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
                {
                    if (response.AccountStatus == "PendingApproval")
                        return BadRequest(new
                        {
                            message = response.Message,
                            accountStatus = response.AccountStatus,
                            firstName = response.FirstName,
                            lastName = response.LastName,
                            email = response.Email,
                            role = response.Role,
                        });
                    return BadRequest(new { message = response.Message });
                }
                return Ok(response);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequest request,
            CancellationToken cancellationToken)
        {
            try
            {
                var response = await _authService.RegisterAsync(request, cancellationToken);
                return Ok(new { message = response.Message });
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

        [HttpGet("users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _authService.GetAllUsersAsync();
            return Ok(users.ToArray());
        }

        [HttpGet("user-activity")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUserActivity([FromQuery] int limit = 100)
        {
            var activity = await _authService.GetUserActivityAsync(limit);
            return Ok(activity);
        }

        [HttpGet("users/me")]
        [Authorize]
        public async Task<IActionResult> GetMe([FromQuery] string email)
        {
            var authenticatedEmail = User.FindFirstValue(ClaimTypes.Email);
            if (!string.Equals(email, authenticatedEmail, StringComparison.OrdinalIgnoreCase))
                return Forbid();
            if (!TryGetAuthenticatedUserId(out var userId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            var profile = await _authService.GetMyProfileAsync(userId);
            return profile == null ? NotFound(new { message = "Account not found." }) : Ok(profile);
        }

        [HttpPost("users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateAdminUser([FromBody] AdminCreateUserRequest request)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var user = await _authService.CreateAdminUserAsync(request, adminUserId);
                return Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        [HttpPut("users/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateAdminUser(int id, [FromBody] AdminUpdateUserRequest request)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var user = await _authService.UpdateAdminUserAsync(id, request, adminUserId);
                return user == null ? NotFound(new { message = "User not found." }) : Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPost("users/{id:int}/approve")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ApproveUser(int id)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var user = await _authService.ApproveUserAsync(id, adminUserId);
                return user == null ? NotFound(new { message = "User not found." }) : Ok(user);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpPost("users/{id:int}/reject")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RejectUser(int id)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var user = await _authService.RejectUserAsync(id, adminUserId);
                return user == null ? NotFound(new { message = "User not found." }) : Ok(user);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpDelete("users/{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteAdminUser(int id)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var deleted = await _authService.DeleteUserPermanentlyAsync(id, adminUserId);
                return deleted
                    ? Ok(new { message = "User account permanently deleted." })
                    : NotFound(new { message = "User not found." });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpGet("profile")]
        [Authorize]
        public async Task<IActionResult> GetMyProfile()
        {
            if (!TryGetAuthenticatedUserId(out var userId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            var profile = await _authService.GetMyProfileAsync(userId);
            return profile == null ? NotFound(new { message = "Account not found." }) : Ok(profile);
        }

        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateMyProfileRequest request)
        {
            if (!TryGetAuthenticatedUserId(out var userId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var profile = await _authService.UpdateMyProfileAsync(userId, request);
                return profile == null ? NotFound(new { message = "Account not found." }) : Ok(profile);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT /api/Auto/users/{id}/role — update a user's role and sub-role
        [HttpPut("users/{id}/role")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateRole(int id, [FromBody] UpdateRoleRequest request)
        {
            if (!TryGetAuthenticatedUserId(out var adminUserId))
                return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

            try
            {
                var user = await _authService.UpdateRoleAsync(id, request, adminUserId);
                if (user == null)
                    return NotFound(new { message = "User not found." });
                return Ok(new { message = $"Role updated to {request.Role}.", user });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        private bool TryGetAuthenticatedUserId(out int userId)
        {
            return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
        }
    }
}
