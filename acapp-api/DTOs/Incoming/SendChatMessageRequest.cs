using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

/// <summary>Text content for a new conversation message.</summary>
public sealed record SendChatMessageRequest
{
    /// <summary>Message body, limited to 4,000 characters.</summary>
    [StringLength(4000)]
    public string? Text { get; init; }
}
