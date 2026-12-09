namespace acapp_api.Models;

public class Subject
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string JoinCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public int YearLevel { get; set; }
    public string Department { get; set; } = string.Empty;
    public bool IsMinor { get; set; }
    public string Schedule { get; set; } = string.Empty;
    public string Room { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";
    public string? ReviewNote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReviewedAt { get; set; }
    public int FacultyId { get; set; }
    public User Faculty { get; set; } = null!;
    public int? ReviewedById { get; set; }
    public User? ReviewedBy { get; set; }
    public ICollection<SubjectEnrollment> Enrollments { get; set; } = new List<SubjectEnrollment>();
}
