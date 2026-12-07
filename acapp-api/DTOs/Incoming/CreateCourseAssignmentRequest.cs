using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class CreateCourseAssignmentRequest
{
    [Range(1, int.MaxValue)]
    public int SubjectId { get; set; }

    [Required]
    [StringLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(3000)]
    public string Instructions { get; set; } = string.Empty;

    [Required, RegularExpression("^(1st|2nd)$")]
    public string Semester { get; set; } = "1st";

    [Range(typeof(decimal), "0.01", "9999999.99")]
    public decimal MaxScore { get; set; } = 100;

    public DateTimeOffset DueAt { get; set; }

    public IFormFile? Attachment { get; set; }
}
