namespace acapp_api.Services;

public sealed class EmailDeliveryException(string message, Exception? innerException = null)
    : Exception(message, innerException);

public sealed class EmailVerificationRateLimitException(int retryAfterSeconds)
    : Exception($"Please wait {retryAfterSeconds} seconds before requesting another code.")
{
    public int RetryAfterSeconds { get; } = retryAfterSeconds;
}
