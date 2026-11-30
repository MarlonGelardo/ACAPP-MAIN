namespace dotnet8_acapp_api.DTOs.Incoming;

/// <summary>Optional message ID to mark through; omitting it marks the latest message.</summary>
public sealed record MarkChatReadRequest(int? MessageId);
