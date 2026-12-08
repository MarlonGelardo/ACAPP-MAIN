using acapp_api.Services;
using dotnet8_acapp_api.DTOs.Incoming;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/registration")]
public sealed class RegistrationVerificationController(
    IRegistrationEmailVerificationService verificationService) : ControllerBase
{
    /// <summary>Sends a verification code to an email address eligible for registration.</summary>
    [HttpPost("verification-code")]
    [EnableRateLimiting("RegistrationVerification")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> RequestVerificationCode(
        [FromBody] RequestRegistrationCodeRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            await verificationService.RequestCodeAsync(request.Email, cancellationToken);
            return Ok(new
            {
                message = "If this email can be used to register, a verification code has been sent.",
            });
        }
        catch (EmailVerificationRateLimitException exception)
        {
            Response.Headers.RetryAfter = exception.RetryAfterSeconds.ToString();
            return StatusCode(StatusCodes.Status429TooManyRequests, new { message = exception.Message });
        }
        catch (RegistrationEmailAlreadyInUseException exception)
        {
            return Conflict(new { message = exception.Message });
        }
        catch (EmailDeliveryException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = exception.Message });
        }
    }
}
