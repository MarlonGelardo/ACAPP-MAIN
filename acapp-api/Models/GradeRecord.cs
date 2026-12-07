namespace acapp_api.Models;

public class GradeRecord
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int? CourseAssignmentId { get; set; }
    public CourseAssignment? CourseAssignment { get; set; }
    public int StudentId { get; set; }
    public User Student { get; set; } = null!;
    public string AssessmentName { get; set; } = string.Empty;
    public string Semester { get; set; } = "1st";
    public decimal Score { get; set; }
    public decimal MaxScore { get; set; }
    public bool IsPublished { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
