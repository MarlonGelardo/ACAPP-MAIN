using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public sealed class UpdateCourseAssignmentDueDateRequest
{
    [Required]
    public DateTimeOffset DueAt { get; set; }
}
