using System.ComponentModel.DataAnnotations;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class EnrollStudentRequest
{
    [Range(1, int.MaxValue)]
    public int StudentId { get; set; }
}
