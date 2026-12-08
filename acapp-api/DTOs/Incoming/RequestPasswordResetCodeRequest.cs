using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public sealed record RequestPasswordResetCodeRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }
}
