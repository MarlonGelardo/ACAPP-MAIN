using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class JoinSubjectByCodeRequest
{
    [Required, StringLength(8, MinimumLength = 8)]
    public string ClassCode { get; set; } = string.Empty;
}
