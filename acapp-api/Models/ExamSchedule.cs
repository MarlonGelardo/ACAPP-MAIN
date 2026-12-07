namespace acapp_api.Models;

public class ExamSchedule
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int CreatedByFacultyId { get; set; }
    public User CreatedByFaculty { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public DateTimeOffset StartsAt { get; set; }
    public int DurationMinutes { get; set; } = 120;
    public string Room { get; set; } = string.Empty;
    public string Details { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
