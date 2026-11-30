namespace dotnet8_acapp_api.DTOs.Outcoming;

/// <summary>Reports whether Gmail OAuth is configured and which sender is connected.</summary>
public sealed record GmailConnectionStatusResponse(bool Configured, bool Connected, string? SenderEmail);
