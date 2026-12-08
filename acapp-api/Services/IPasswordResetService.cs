namespace acapp_api.Services;

public interface IPasswordResetService
{
    Task RequestCodeAsync(string email, CancellationToken cancellationToken);
    Task<bool> VerifyCodeAsync(string email, string code, CancellationToken cancellationToken);
    Task<bool> ResetPasswordAsync(string email, string code, string newPassword, CancellationToken cancellationToken);
}
