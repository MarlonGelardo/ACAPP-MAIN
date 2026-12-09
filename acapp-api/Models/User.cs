using System;

namespace acapp_api.Models
{
    public class User
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role      { get; set; } = "User";
        public string SubRole   { get; set; } = "none";  // none | class | org | dual
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; } = true;
        public string StudentStatus { get; set; } = "Regular";
        public int? YearLevel { get; set; }
        public string Department { get; set; } = string.Empty;
        public int? AcademicDetailsConfirmedYear { get; set; }
        public byte[]? ProfileImage { get; set; }
        public string? ProfileImageContentType { get; set; }
    }
}
