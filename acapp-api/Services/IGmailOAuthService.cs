using dotnet8_acapp_api.DTOs.Outcoming;

namespace acapp_api.Services;

public interface IGmailOAuthService
{
    Task<GmailConnectionStatusResponse> GetStatusAsync(CancellationToken cancellationToken);
    string CreateAuthorizationUrl(int adminUserId);
    Task CompleteAuthorizationAsync(string code, string state, CancellationToken cancellationToken);
    string GetSettingsRedirect(bool connected);
}
