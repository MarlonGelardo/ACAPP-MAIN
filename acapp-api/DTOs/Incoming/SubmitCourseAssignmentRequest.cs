using Microsoft.AspNetCore.Http;

namespace dotnet8_acapp_api.DTOs.Incoming;

public class SubmitCourseAssignmentRequest
{
    public IFormFile? File { get; set; }
}
