namespace acapp_api.Services;

public interface IEmailSender
{
    Task SendVerificationCodeAsync(
        string recipientEmail,
        string code,
        CancellationToken cancellationToken);
}
