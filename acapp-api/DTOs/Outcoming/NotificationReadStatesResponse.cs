namespace dotnet8_acapp_api.DTOs.Outcoming;

/// <summary>Notification identifiers already read by the signed-in user.</summary>
public sealed record NotificationReadStatesResponse(IReadOnlyList<string> NotificationIds);
