namespace dotnet8_acapp_api.DTOs.Outcoming;

public class CourseAssignmentSubmissionDto
{
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string StudentUsername { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public DateTimeOffset UploadedAt { get; set; }
    public bool IsLate { get; set; }
    public decimal? Score { get; set; }
    public bool IsScorePublished { get; set; }
}
