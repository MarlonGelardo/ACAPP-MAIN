using System;
using System.ComponentModel.DataAnnotations;
namespace dotnet8_acapp_api.DTOs.Incoming;

    public class RegisterRequest
    {
        [Required]
        public string FirstName { get; set; } = string.Empty;
        [Required]
        public string LastName { get; set; } = string.Empty;
        [Required]
        public string Username { get; set; } = string.Empty;
        [MaxLength(30)]
        public string PhoneNumber { get; set; } = string.Empty;
        [Required, EmailAddress, MaxLength(256)]
        public string Email { get; set; } = string.Empty;
        [Required, StringLength(6, MinimumLength = 6)]
        [RegularExpression(@"^\d{6}$", ErrorMessage = "Enter the 6-digit email verification code.")]
        public string VerificationCode { get; set; } = string.Empty;
        [Required]
        public string Password { get; set; } = string.Empty;
        [Required]
        public string Role { get; set; } = String.Empty;
        [StringLength(100)]
        public string Department { get; set; } = string.Empty;
        [Range(1, 4, ErrorMessage = "Year level must be from 1st to 4th year.")]
        public int? YearLevel { get; set; }
    }
