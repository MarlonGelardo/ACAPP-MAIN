using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class CreateAnnouncementRequest
{
    [Required, StringLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required, StringLength(3000)]
    public string Content { get; set; } = string.Empty;

    [Required, StringLength(20)]
    public string Tag { get; set; } = "General";

    [Range(1, int.MaxValue)]
    public int SubjectId { get; set; }
}
