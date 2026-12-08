namespace acapp_api.Services;

public interface IEmailSender
{
    Task SendVerificationCodeAsync(
        string recipientEmail,
        string code,
        CancellationToken cancellationToken);

    Task SendPasswordResetCodeAsync(
        string recipientEmail,
        string code,
        CancellationToken cancellationToken);
}
