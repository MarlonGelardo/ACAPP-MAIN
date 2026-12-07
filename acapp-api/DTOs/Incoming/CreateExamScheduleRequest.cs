using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class CreateExamScheduleRequest
{
    [Range(1, int.MaxValue)]
    public int SubjectId { get; set; }

    [Required]
    [StringLength(150)]
    public string Title { get; set; } = string.Empty;

    public DateTimeOffset StartsAt { get; set; }

    [Range(15, 480)]
    public int DurationMinutes { get; set; } = 120;

    [Required]
    [StringLength(50)]
    public string Room { get; set; } = string.Empty;

    [StringLength(3000)]
    public string Details { get; set; } = string.Empty;
}
