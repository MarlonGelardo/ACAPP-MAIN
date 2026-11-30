using System.Security.Claims;
using acapp_api.Services;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize(Roles = "Student,Faculty,Admin")]
public sealed class NotificationsController(INotificationReadStateService notificationReadStateService)
    : ControllerBase
{
    /// <summary>Lists read notification identifiers for the signed-in user.</summary>
    [HttpGet("read")]
    [ProducesResponseType(typeof(NotificationReadStatesResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetReadNotificationIds(CancellationToken cancellationToken)
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Forbid();

        var response = await notificationReadStateService.GetReadNotificationIdsAsync(userId, cancellationToken);
        return Ok(response);
    }

    /// <summary>Stores notification identifiers as read for the signed-in user.</summary>
    [HttpPut("read")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> MarkNotificationsRead(
        [FromBody] MarkNotificationsReadRequest request,
        CancellationToken cancellationToken)
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return Forbid();

        if (request.NotificationIds.Any(id => string.IsNullOrWhiteSpace(id) || id.Length > 256))
        {
            return BadRequest(new
            {
                message = "Each notification identifier must contain 1 to 256 characters.",
            });
        }

        await notificationReadStateService.MarkReadAsync(userId, request.NotificationIds, cancellationToken);
        return NoContent();
    }
}
