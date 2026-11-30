using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

/// <summary>Notification identifiers the signed-in user has read.</summary>
public sealed record MarkNotificationsReadRequest
{
    [Required, MinLength(1), MaxLength(300)]
    public required IReadOnlyList<string> NotificationIds { get; init; }
}
