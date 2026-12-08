using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public sealed record ResetPasswordRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required, RegularExpression(@"^\d{6}$", ErrorMessage = "Enter the 6-digit reset code.")]
    public required string Code { get; init; }

    [Required, MinLength(8), MaxLength(128)]
    public required string NewPassword { get; init; }
}
