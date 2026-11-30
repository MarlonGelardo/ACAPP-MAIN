using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class ReviewSubjectJoinRequestRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}
