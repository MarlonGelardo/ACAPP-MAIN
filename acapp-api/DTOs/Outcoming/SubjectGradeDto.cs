namespace dotnet8_acapp_api.DTOs.Outcoming;

public class SubjectGradeDto
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string SubjectCode { get; set; } = string.Empty;
    public string SubjectName { get; set; } = string.Empty;
    public string Semester { get; set; } = string.Empty;
    public string GradePeriod { get; set; } = string.Empty;
    public decimal CollegeGrade { get; set; }
    public DateTime SubmittedAt { get; set; }
}
