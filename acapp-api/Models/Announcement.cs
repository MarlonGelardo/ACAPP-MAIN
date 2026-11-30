namespace acapp_api.Models;

public class Announcement
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string Tag { get; set; } = "General";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int FacultyId { get; set; }
    public User Faculty { get; set; } = null!;
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
}
