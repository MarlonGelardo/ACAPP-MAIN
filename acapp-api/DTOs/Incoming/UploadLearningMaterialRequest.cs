using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class UploadLearningMaterialRequest
{
    [Range(1, int.MaxValue)]
    public int SubjectId { get; set; }

    [Required, StringLength(120)]
    public string Title { get; set; } = string.Empty;

    [Required, RegularExpression("^(Module|Document)$")]
    public string Kind { get; set; } = "Module";

    [Required]
    public IFormFile File { get; set; } = null!;
}
