namespace acapp_api.Models;

public sealed class GmailOAuthCredential
{
    public int Id { get; set; }
    public string SenderEmail { get; set; } = string.Empty;
    public string ProtectedRefreshToken { get; set; } = string.Empty;
    public DateTimeOffset ConnectedAt { get; set; }
}
