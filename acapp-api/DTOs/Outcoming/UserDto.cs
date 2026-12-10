namespace dotnet8_acapp_api.DTOs.Outcoming;

public class UserDto
{
    public int    Id        { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName  { get; set; } = string.Empty;
    public string Username  { get; set; } = string.Empty;
    public string Email     { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Role      { get; set; } = string.Empty;
    public string SubRole   { get; set; } = "none";
    public bool   IsActive  { get; set; }
    public bool   RequiresApproval { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? RegistrationAtUtc { get; set; }
}
