namespace acapp_api.Models;

public class CourseAssignmentSubmission
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public CourseAssignment Assignment { get; set; } = null!;
    public int StudentId { get; set; }
    public User Student { get; set; } = null!;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public byte[] FileContent { get; set; } = [];
    public decimal? Score { get; set; }
    public bool IsScorePublished { get; set; }
    public DateTimeOffset UploadedAt { get; set; } = DateTimeOffset.UtcNow;
}
