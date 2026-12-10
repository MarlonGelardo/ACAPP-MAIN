namespace acapp_api.Models;

public class CourseAssignment
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int CreatedByFacultyId { get; set; }
    public User CreatedByFaculty { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Instructions { get; set; } = string.Empty;
    public string Semester { get; set; } = "1st";
    public decimal MaxScore { get; set; } = 100;
    public DateTimeOffset DueAt { get; set; }
    public DateTimeOffset OriginalDueAt { get; set; }
    public string? AttachmentFileName { get; set; }
    public string? AttachmentContentType { get; set; }
    public long? AttachmentFileSize { get; set; }
    public byte[]? AttachmentContent { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public ICollection<CourseAssignmentSubmission> Submissions { get; set; } = new List<CourseAssignmentSubmission>();
}
