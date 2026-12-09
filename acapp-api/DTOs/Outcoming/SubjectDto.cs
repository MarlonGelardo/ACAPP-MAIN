namespace dotnet8_acapp_api.DTOs.Outcoming;

public class SubjectDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string? ClassCode { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Section { get; set; } = string.Empty;
    public int YearLevel { get; set; }
    public string Department { get; set; } = string.Empty;
    public bool IsMinor { get; set; }
    public string Schedule { get; set; } = string.Empty;
    public string Room { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ReviewNote { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public int FacultyId { get; set; }
    public string FacultyName { get; set; } = string.Empty;
    public string FacultyEmail { get; set; } = string.Empty;
    public int StudentCount { get; set; }
}
