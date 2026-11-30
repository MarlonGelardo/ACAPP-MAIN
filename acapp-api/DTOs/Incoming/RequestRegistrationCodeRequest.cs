using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

/// <summary>Requests an email verification code before account registration.</summary>
public sealed record RequestRegistrationCodeRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }
}
