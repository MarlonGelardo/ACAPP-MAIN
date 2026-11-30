namespace acapp_api.Services;

public interface IRegistrationEmailVerificationService
{
    Task RequestCodeAsync(string email, CancellationToken cancellationToken);

    Task<bool> TryConsumeCodeAsync(
        string email,
        string code,
        CancellationToken cancellationToken);
}
