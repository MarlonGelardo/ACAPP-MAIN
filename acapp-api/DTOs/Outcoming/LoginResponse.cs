using System;
using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Outcoming;

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime Expiration { get; set; } = DateTime.UtcNow;
   public string Role { get; set; } = string.Empty;
   public string? AccountStatus { get; set; }
   public string? FirstName { get; set; }
   public string? LastName { get; set; }
   public string? Email { get; set; }
}
