namespace acapp_api.Models;

public class LearningMaterial
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int UploadedByFacultyId { get; set; }
    public User UploadedByFaculty { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Kind { get; set; } = "Module";
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public byte[] FileContent { get; set; } = [];
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}
