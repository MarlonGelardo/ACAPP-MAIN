using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

/// <summary>Optional text and the single file attached to a new message.</summary>
public sealed record SendChatAttachmentRequest
{
    /// <summary>Optional caption, limited to 4,000 characters.</summary>
    [StringLength(4000)]
    public string? Text { get; init; }

    /// <summary>One supported file up to 10 MB.</summary>
    [Required]
    public IFormFile? File { get; init; }
}
