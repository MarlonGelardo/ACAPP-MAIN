using System;
using System.ComponentModel.DataAnnotations;
namespace dotnet8_acapp_api.DTOs.Incoming;

    public class LoginRequest
    {
        // Accepts either email address or username.
        [Required]
        public string Identifier { get; set; } = string.Empty;
        [Required]
        public string Password { get; set; } = string.Empty;
    }

