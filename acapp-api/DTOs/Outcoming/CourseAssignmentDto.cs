namespace dotnet8_acapp_api.DTOs.Outcoming;

public class CourseAssignmentDto
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public string SubjectCode { get; set; } = string.Empty;
    public string SubjectName { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public string FacultyName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Instructions { get; set; } = string.Empty;
    public string Semester { get; set; } = "1st";
    public decimal MaxScore { get; set; }
    public DateTimeOffset DueAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public bool HasAttachment { get; set; }
    public string? AttachmentFileName { get; set; }
    public int SubmissionCount { get; set; }
    public DateTimeOffset? LatestSubmissionAt { get; set; }
    public string? LatestSubmissionStudentName { get; set; }
    public bool IsSubmitted { get; set; }
    public string? SubmissionFileName { get; set; }
    public DateTimeOffset? SubmissionUploadedAt { get; set; }
    public decimal? Score { get; set; }
    public bool IsLate { get; set; }
}
