using acapp_api.Services;
using dotnet8_acapp_api.DTOs.Incoming;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/password-reset")]
public sealed class PasswordResetController(
    IPasswordResetService passwordResetService,
    ILogger<PasswordResetController> logger) : ControllerBase
{
    [HttpPost("request-code")]
    [EnableRateLimiting("PasswordReset")]
    public async Task<IActionResult> RequestCode(
        [FromBody] RequestPasswordResetCodeRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            await passwordResetService.RequestCodeAsync(request.Email, cancellationToken);
        }
        catch (EmailDeliveryException exception)
        {
            logger.LogWarning(exception, "Password reset code delivery failed.");
        }

        return Ok(new
        {
            message = "If an account uses this email, a reset code has been sent. Codes expire in 10 minutes; wait 60 seconds before requesting another.",
        });
    }

    [HttpPost("verify-code")]
    [EnableRateLimiting("PasswordReset")]
    public async Task<IActionResult> VerifyCode(
        [FromBody] VerifyPasswordResetCodeRequest request,
        CancellationToken cancellationToken)
    {
        var isValid = await passwordResetService.VerifyCodeAsync(request.Email, request.Code, cancellationToken);
        if (!isValid)
            return BadRequest(new { message = "The reset code is invalid or expired. Request a new code and try again." });

        return Ok(new { message = "Code verified. You can now choose a new password." });
    }

    [HttpPost("reset")]
    [EnableRateLimiting("PasswordReset")]
    public async Task<IActionResult> ResetPassword(
        [FromBody] ResetPasswordRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var changed = await passwordResetService.ResetPasswordAsync(
                request.Email,
                request.Code,
                request.NewPassword,
                cancellationToken);
            if (!changed)
                return BadRequest(new { message = "The reset code is invalid or expired. Request a new code and try again." });

            return Ok(new { message = "Your password has been reset. You can now sign in." });
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
