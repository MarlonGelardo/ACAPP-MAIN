using System.Security.Cryptography;
using System.Text;
using acapp_api.Data;
using acapp_api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Services;

public sealed class PasswordResetService(
    AppDbContext db,
    IPasswordHasher<User> passwordHasher,
    IEmailSender emailSender) : IPasswordResetService
{
    private static readonly TimeSpan ResendInterval = TimeSpan.FromSeconds(60);
    private static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(10);
    private const int MaxFailedAttempts = 5;

    public async Task RequestCodeAsync(string email, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(email);
        var accountEmail = await db.Users.AsNoTracking()
            .Where(user => user.Email.ToLower() == normalizedEmail)
            .Select(user => user.Email)
            .FirstOrDefaultAsync(cancellationToken);

        // Do not reveal whether an email address has an account.
        if (accountEmail is null) return;

        var codeKey = GetCodeKey(normalizedEmail);
        var now = DateTime.UtcNow;
        var verification = await db.EmailVerificationCodes
            .SingleOrDefaultAsync(item => item.Email == codeKey, cancellationToken);

        if (verification is not null && now - verification.SentAt < ResendInterval)
            return;

        var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        if (verification is null)
        {
            verification = new EmailVerificationCode { Email = codeKey };
            db.EmailVerificationCodes.Add(verification);
        }

        verification.CodeHash = BCrypt.Net.BCrypt.HashPassword(code);
        verification.SentAt = now;
        verification.ExpiresAt = now.Add(CodeLifetime);
        verification.FailedAttempts = 0;
        await db.SaveChangesAsync(cancellationToken);

        try
        {
            await emailSender.SendPasswordResetCodeAsync(accountEmail, code, cancellationToken);
        }
        catch (EmailDeliveryException)
        {
            db.EmailVerificationCodes.Remove(verification);
            await db.SaveChangesAsync(cancellationToken);
            throw;
        }
    }

    public async Task<bool> ResetPasswordAsync(
        string email,
        string code,
        string newPassword,
        CancellationToken cancellationToken)
    {
        if (!IsStrongPassword(newPassword))
            throw new ArgumentException("Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.");

        var normalizedEmail = NormalizeEmail(email);
        var codeKey = GetCodeKey(normalizedEmail);
        var verification = await db.EmailVerificationCodes
            .SingleOrDefaultAsync(item => item.Email == codeKey, cancellationToken);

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

        var user = await db.Users.SingleOrDefaultAsync(
            item => item.Email.ToLower() == normalizedEmail,
            cancellationToken);
        if (user is null) return false;

        user.PasswordHash = passwordHasher.HashPassword(user, newPassword);
        db.EmailVerificationCodes.Remove(verification);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> VerifyCodeAsync(
        string email,
        string code,
        CancellationToken cancellationToken)
    {
        var verification = await db.EmailVerificationCodes
            .SingleOrDefaultAsync(item => item.Email == GetCodeKey(NormalizeEmail(email)), cancellationToken);

        if (verification is null
            || verification.ExpiresAt <= DateTime.UtcNow
            || verification.FailedAttempts >= MaxFailedAttempts)
        {
            return false;
        }

        if (BCrypt.Net.BCrypt.Verify(code, verification.CodeHash)) return true;

        verification.FailedAttempts++;
        await db.SaveChangesAsync(cancellationToken);
        return false;
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static string GetCodeKey(string normalizedEmail)
    {
        var emailHash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(normalizedEmail)));
        return $"password-reset:{emailHash}";
    }

    private static bool IsStrongPassword(string password) =>
        password.Length >= 8
        && password.Any(char.IsUpper)
        && password.Any(char.IsLower)
        && password.Any(char.IsDigit)
        && password.Any(character => !char.IsLetterOrDigit(character));
}
