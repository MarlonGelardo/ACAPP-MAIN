using System.Security.Claims;
using acapp_api.Services;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/admin/gmail")]
public sealed class AdminGmailController(
    IGmailOAuthService gmailOAuthService,
    ILogger<AdminGmailController> logger) : ControllerBase
{
    /// <summary>Reports whether the Google OAuth sender is configured and connected.</summary>
    [HttpGet("status")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(GmailConnectionStatusResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStatus(CancellationToken cancellationToken)
    {
        var status = await gmailOAuthService.GetStatusAsync(cancellationToken);
        return Ok(status);
    }

    /// <summary>Creates the Google consent URL to connect the application sender.</summary>
    [HttpPost("connect")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(GmailAuthorizationUrlResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public IActionResult Connect()
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var adminUserId))
            return Unauthorized(new { message = "Your session is invalid. Please sign in again." });

        try
        {
            var authorizationUrl = gmailOAuthService.CreateAuthorizationUrl(adminUserId);
            return Ok(new GmailAuthorizationUrlResponse(authorizationUrl));
        }
        catch (EmailDeliveryException exception)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = exception.Message });
        }
    }

    /// <summary>Handles Google's OAuth redirect and returns the administrator to settings.</summary>
    [HttpGet("oauth-callback")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status302Found)]
    public async Task<IActionResult> OAuthCallback(
        [FromQuery] string? code,
        [FromQuery] string? state,
        [FromQuery] string? error,
        CancellationToken cancellationToken)
    {
        if (!string.IsNullOrWhiteSpace(error) || string.IsNullOrWhiteSpace(code) || string.IsNullOrWhiteSpace(state))
            return Redirect(gmailOAuthService.GetSettingsRedirect(false));

        try
        {
            await gmailOAuthService.CompleteAuthorizationAsync(code, state, cancellationToken);
            return Redirect(gmailOAuthService.GetSettingsRedirect(true));
        }
        catch (EmailDeliveryException exception)
        {
            logger.LogWarning(exception, "Gmail OAuth connection did not complete.");
            return Redirect(gmailOAuthService.GetSettingsRedirect(false));
        }
    }
}
