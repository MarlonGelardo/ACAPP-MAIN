namespace dotnet8_acapp_api.DTOs.Outcoming;

public class MyProfileDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string StudentStatus { get; set; } = "Regular";
    public int? YearLevel { get; set; }
    public string Department { get; set; } = string.Empty;
    public int? AcademicDetailsConfirmedYear { get; set; }
}
