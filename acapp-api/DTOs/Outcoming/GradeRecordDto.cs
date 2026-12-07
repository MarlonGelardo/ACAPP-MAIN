namespace dotnet8_acapp_api.DTOs.Outcoming;

public class GradeRecordDto
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public int? CourseAssignmentId { get; set; }
    public int StudentId { get; set; }
    public string StudentFirstName { get; set; } = string.Empty;
    public string StudentLastName { get; set; } = string.Empty;
    public string SubjectCode { get; set; } = string.Empty;
    public string SubjectName { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public string AssessmentName { get; set; } = string.Empty;
    public string Semester { get; set; } = string.Empty;
    public decimal Score { get; set; }
    public decimal MaxScore { get; set; }
    public bool IsPublished { get; set; }
    public DateTime UpdatedAt { get; set; }
}
