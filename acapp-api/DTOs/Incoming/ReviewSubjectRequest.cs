using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class ReviewSubjectRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;

    [StringLength(500)]
    public string? ReviewNote { get; set; }
}
