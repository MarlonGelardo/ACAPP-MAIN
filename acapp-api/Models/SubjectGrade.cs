namespace acapp_api.Models;

public class SubjectGrade
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int StudentId { get; set; }
    public User Student { get; set; } = null!;
    public int SubmittedByFacultyId { get; set; }
    public User SubmittedByFaculty { get; set; } = null!;
    public string Semester { get; set; } = "1st";
    public string GradePeriod { get; set; } = "Midterm";
    public decimal CollegeGrade { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
}
