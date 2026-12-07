using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class SaveCourseAssignmentScoreRequest
{
    [Range(typeof(decimal), "0", "9999999.99")]
    public decimal Score { get; set; }
}
