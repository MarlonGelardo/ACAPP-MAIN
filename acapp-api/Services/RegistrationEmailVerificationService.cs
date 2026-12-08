using System.Security.Cryptography;
using acapp_api.Data;
using acapp_api.Models;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Services;

public sealed class RegistrationEmailVerificationService(
    AppDbContext db,
    IEmailSender emailSender) : IRegistrationEmailVerificationService
{
    private static readonly TimeSpan ResendInterval = TimeSpan.FromSeconds(60);
    private static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(10);
    private const int MaxFailedAttempts = 5;

    public async Task RequestCodeAsync(string email, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(email);
        var accountExists = await db.Users
            .AsNoTracking()
            .AnyAsync(user => user.Email.ToLower() == normalizedEmail, cancellationToken);

        if (accountExists)
            throw new RegistrationEmailAlreadyInUseException();

        var now = DateTime.UtcNow;
        await db.EmailVerificationCodes
            .Where(item => item.ExpiresAt <= now)
            .ExecuteDeleteAsync(cancellationToken);
        var verification = await db.EmailVerificationCodes
            .SingleOrDefaultAsync(item => item.Email == normalizedEmail, cancellationToken);

        if (verification is not null && now - verification.SentAt < ResendInterval)
        {
            var retryAfterSeconds = (int)Math.Ceiling(
                (ResendInterval - (now - verification.SentAt)).TotalSeconds);
            throw new EmailVerificationRateLimitException(retryAfterSeconds);
        }

        var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        if (verification is null)
        {
            verification = new EmailVerificationCode { Email = normalizedEmail };
            db.EmailVerificationCodes.Add(verification);
        }

        verification.CodeHash = BCrypt.Net.BCrypt.HashPassword(code);
        verification.SentAt = now;
        verification.ExpiresAt = now.Add(CodeLifetime);
        verification.FailedAttempts = 0;
        await db.SaveChangesAsync(cancellationToken);

        try
        {
            await emailSender.SendVerificationCodeAsync(normalizedEmail, code, cancellationToken);
        }
        catch (EmailDeliveryException)
        {
            db.EmailVerificationCodes.Remove(verification);
            await db.SaveChangesAsync(cancellationToken);
            throw;
        }
    }

    public async Task<bool> TryConsumeCodeAsync(
        string email,
        string code,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(email);
        var verification = await db.EmailVerificationCodes
            .SingleOrDefaultAsync(item => item.Email == normalizedEmail, cancellationToken);

        if (verification is null
            || verification.ExpiresAt <= DateTime.UtcNow
            || verification.FailedAttempts >= MaxFailedAttempts)
        {
            return false;
        }

        if (!BCrypt.Net.BCrypt.Verify(code, verification.CodeHash))
        {
            verification.FailedAttempts++;
            await db.SaveChangesAsync(cancellationToken);
            return false;
        }

        db.EmailVerificationCodes.Remove(verification);
        return true;
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}

public sealed class RegistrationEmailAlreadyInUseException : Exception
{
    public RegistrationEmailAlreadyInUseException() : base("Email already in use.") { }
}
