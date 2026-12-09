using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class CreateSubjectRequest
{
    [Required, StringLength(20)]
    public string Code { get; set; } = string.Empty;

    [Required, StringLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, StringLength(40)]
    public string Section { get; set; } = string.Empty;

    [Range(1, 8)]
    public int YearLevel { get; set; }

    [Required, StringLength(100)]
    public string Department { get; set; } = string.Empty;
    public bool IsMinor { get; set; }

    [Required, StringLength(120)]
    public string Schedule { get; set; } = string.Empty;

    [Required, StringLength(50)]
    public string Room { get; set; } = string.Empty;
}
