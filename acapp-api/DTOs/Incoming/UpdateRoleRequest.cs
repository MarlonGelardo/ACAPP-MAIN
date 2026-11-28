namespace dotnet8_acapp_api.DTOs.Incoming;

public class UpdateRoleRequest
{
    public string Role    { get; set; } = string.Empty;
    public string SubRole { get; set; } = "none"; // none | class | org | dual
}
