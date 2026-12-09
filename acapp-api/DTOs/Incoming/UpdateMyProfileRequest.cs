using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class UpdateMyProfileRequest
{
    [Required]
    [StringLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string LastName { get; set; } = string.Empty;

    [StringLength(50)]
    public string? Username { get; set; }

    [Required]
    [EmailAddress]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    [StringLength(30)]
    public string? PhoneNumber { get; set; }

    [StringLength(20)]
    public string? StudentStatus { get; set; }
    [Range(1, 4)]
    public int? YearLevel { get; set; }
    [StringLength(100)]
    public string? Department { get; set; }
}
