using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Mail;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using acapp_api.Data;
using acapp_api.Models;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Services;

public sealed class GmailOAuthService : IGmailOAuthService, IEmailSender
{
    private const int CredentialId = 1;
    private const string Scope = "https://www.googleapis.com/auth/gmail.send openid email";
    private const string AuthorizationEndpoint = "https://accounts.google.com/o/oauth2/v2/auth";
    private const string TokenEndpoint = "https://oauth2.googleapis.com/token";
    private const string UserInfoEndpoint = "https://openidconnect.googleapis.com/v1/userinfo";
    private const string GmailSendEndpoint = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

    private readonly AppDbContext _db;
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly IDataProtector _refreshTokenProtector;
    private readonly ILogger<GmailOAuthService> _logger;

    public GmailOAuthService(
        AppDbContext db,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        IDataProtectionProvider dataProtectionProvider,
        ILogger<GmailOAuthService> logger)
    {
        _db = db;
        _httpClient = httpClientFactory.CreateClient();
        _configuration = configuration;
        _refreshTokenProtector = dataProtectionProvider.CreateProtector("ACAPP.Gmail.RefreshToken.v1");
        _logger = logger;
    }

    public async Task<GmailConnectionStatusResponse> GetStatusAsync(CancellationToken cancellationToken)
    {
        var connected = await _db.GmailOAuthCredentials
            .AsNoTracking()
            .AnyAsync(credential => credential.Id == CredentialId, cancellationToken);

        var senderEmail = connected
            ? await _db.GmailOAuthCredentials
                .AsNoTracking()
                .Where(credential => credential.Id == CredentialId)
                .Select(credential => credential.SenderEmail)
                .SingleAsync(cancellationToken)
            : null;

        return new GmailConnectionStatusResponse(IsConfigured(), connected, senderEmail);
    }

    public string CreateAuthorizationUrl(int adminUserId)
    {
        var settings = GetOAuthSettings();
        var parameters = new Dictionary<string, string>
        {
            ["client_id"] = settings.ClientId,
            ["redirect_uri"] = settings.RedirectUri,
            ["response_type"] = "code",
            ["scope"] = Scope,
            ["access_type"] = "offline",
            ["prompt"] = "consent",
            ["state"] = CreateState(adminUserId),
        };

        var query = string.Join("&", parameters.Select(pair =>
            $"{Uri.EscapeDataString(pair.Key)}={Uri.EscapeDataString(pair.Value)}"));
        return $"{AuthorizationEndpoint}?{query}";
    }

    public async Task CompleteAuthorizationAsync(
        string code,
        string state,
        CancellationToken cancellationToken)
    {
        ValidateState(state);
        var settings = GetOAuthSettings();
        HttpResponseMessage response;
        try
        {
            response = await _httpClient.PostAsync(
                TokenEndpoint,
                new FormUrlEncodedContent(new Dictionary<string, string>
                {
                    ["client_id"] = settings.ClientId,
                    ["client_secret"] = settings.ClientSecret,
                    ["code"] = code,
                    ["grant_type"] = "authorization_code",
                    ["redirect_uri"] = settings.RedirectUri,
                }),
                cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Google OAuth token exchange request failed.");
            throw new EmailDeliveryException("Google authorization could not be completed. Try connecting again.", exception);
        }
        using (response)
        {
            await StoreAuthorizationAsync(response, cancellationToken);
        }
    }

    private async Task StoreAuthorizationAsync(HttpResponseMessage response, CancellationToken cancellationToken)
    {

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning("Google OAuth code exchange returned HTTP {StatusCode}.", response.StatusCode);
            throw new EmailDeliveryException("Google authorization failed. Please connect the Gmail account again.");
        }

        GoogleTokenResponse? token;
        try
        {
            token = await response.Content.ReadFromJsonAsync<GoogleTokenResponse>(
                cancellationToken: cancellationToken);
        }
        catch (JsonException exception)
        {
            _logger.LogError(exception, "Google OAuth returned an invalid token response.");
            throw new EmailDeliveryException("Google authorization returned an invalid response.", exception);
        }

        if (string.IsNullOrWhiteSpace(token?.RefreshToken))
        {
            throw new EmailDeliveryException(
                "Google did not provide a refresh token. Reconnect and approve access when prompted.");
        }

        if (string.IsNullOrWhiteSpace(token.AccessToken))
            throw new EmailDeliveryException("Google did not provide an access token. Connect the Gmail account again.");
        var senderEmail = await GetGoogleAccountEmailAsync(token.AccessToken, cancellationToken);

        var credential = await _db.GmailOAuthCredentials
            .SingleOrDefaultAsync(item => item.Id == CredentialId, cancellationToken);
        if (credential is null)
        {
            credential = new GmailOAuthCredential();
            _db.GmailOAuthCredentials.Add(credential);
        }

        credential.SenderEmail = senderEmail;
        credential.ProtectedRefreshToken = _refreshTokenProtector.Protect(token.RefreshToken);
        credential.ConnectedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);
    }

    public string GetSettingsRedirect(bool connected)
    {
        var settingsUrl = _configuration["GoogleOAuth:FrontendSettingsUrl"];
        if (!Uri.TryCreate(settingsUrl, UriKind.Absolute, out _))
            throw new InvalidOperationException("GoogleOAuth:FrontendSettingsUrl must be an absolute URL.");

        return QueryHelpers.AddQueryString(settingsUrl, "gmail", connected ? "connected" : "failed");
    }

    public Task SendVerificationCodeAsync(
        string recipientEmail,
        string code,
        CancellationToken cancellationToken) => SendCodeAsync(
            recipientEmail,
            code,
            "Your ACAPP verification code",
            "Your ACAPP verification code is:",
            cancellationToken);

    public Task SendPasswordResetCodeAsync(
        string recipientEmail,
        string code,
        CancellationToken cancellationToken) => SendCodeAsync(
            recipientEmail,
            code,
            "Reset your ACAPP password",
            "Your ACAPP password reset code is:",
            cancellationToken);

    private async Task SendCodeAsync(
        string recipientEmail,
        string code,
        string subject,
        string introduction,
        CancellationToken cancellationToken)
    {
        if (!MailAddress.TryCreate(recipientEmail, out var recipient))
            throw new EmailDeliveryException("The recipient email address is invalid.");

        var (accessToken, senderEmail) = await GetAccessTokenAsync(cancellationToken);
        var body = $"""
            <p>{introduction}</p>
            <p style="font-size:24px;font-weight:bold;letter-spacing:6px">{code}</p>
            <p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
            """;
        var message = string.Join("\r\n", new[]
        {
            $"From: {senderEmail}",
            $"To: {recipient.Address}",
            $"Subject: {subject}",
            "MIME-Version: 1.0",
            "Content-Type: text/html; charset=UTF-8",
            "Content-Transfer-Encoding: base64",
            string.Empty,
            Convert.ToBase64String(Encoding.UTF8.GetBytes(body)),
        });
        var rawMessage = Base64UrlEncode(Encoding.UTF8.GetBytes(message));

        using var request = new HttpRequestMessage(HttpMethod.Post, GmailSendEndpoint);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        request.Content = JsonContent.Create(new { raw = rawMessage });

        try
        {
            using var response = await _httpClient.SendAsync(request, cancellationToken);
            if (response.IsSuccessStatusCode)
                return;

            _logger.LogWarning("Gmail API send returned HTTP {StatusCode}.", response.StatusCode);
            throw new EmailDeliveryException(
                "Gmail could not send the code. Reconnect the Gmail sender and try again.");
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "The Gmail API request failed while sending a verification email.");
            throw new EmailDeliveryException("Gmail could not send the code. Try again later.", exception);
        }
    }

    private async Task<(string AccessToken, string SenderEmail)> GetAccessTokenAsync(
        CancellationToken cancellationToken)
    {
        var credential = await _db.GmailOAuthCredentials
            .AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == CredentialId, cancellationToken);
        if (credential is null)
            throw new EmailDeliveryException("An administrator must connect a Gmail sender before signup codes can be sent.");

        string refreshToken;
        try
        {
            refreshToken = _refreshTokenProtector.Unprotect(credential.ProtectedRefreshToken);
        }
        catch (CryptographicException exception)
        {
            _logger.LogError(exception, "The stored Gmail refresh token could not be decrypted.");
            throw new EmailDeliveryException("The Gmail sender must be connected again.", exception);
        }

        if (!MailAddress.TryCreate(credential.SenderEmail, out var sender))
            throw new EmailDeliveryException("The saved Gmail sender address is invalid. Reconnect Gmail.");

        var settings = GetOAuthSettings();
        HttpResponseMessage response;
        try
        {
            response = await _httpClient.PostAsync(
                TokenEndpoint,
                new FormUrlEncodedContent(new Dictionary<string, string>
                {
                    ["client_id"] = settings.ClientId,
                    ["client_secret"] = settings.ClientSecret,
                    ["refresh_token"] = refreshToken,
                    ["grant_type"] = "refresh_token",
                }),
                cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Google OAuth token refresh request failed.");
            throw new EmailDeliveryException("Gmail authorization could not be refreshed. Try again later.", exception);
        }

        using (response)
        {
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Google OAuth refresh returned HTTP {StatusCode}.", response.StatusCode);
                throw new EmailDeliveryException("The Gmail sender authorization expired. Reconnect the Gmail account.");
            }

            GoogleTokenResponse? token;
            try
            {
                token = await response.Content.ReadFromJsonAsync<GoogleTokenResponse>(
                    cancellationToken: cancellationToken);
            }
            catch (JsonException exception)
            {
                _logger.LogError(exception, "Google OAuth returned an invalid refresh response.");
                throw new EmailDeliveryException("Google returned an invalid authorization response.", exception);
            }

            if (string.IsNullOrWhiteSpace(token?.AccessToken))
                throw new EmailDeliveryException("Google did not return an access token. Reconnect the Gmail account.");

            return (token.AccessToken, sender.Address);
        }
    }

    private async Task<string> GetGoogleAccountEmailAsync(
        string accessToken,
        CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, UserInfoEndpoint);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

        HttpResponseMessage response;
        try
        {
            response = await _httpClient.SendAsync(request, cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            _logger.LogError(exception, "Google user info request failed during Gmail connection.");
            throw new EmailDeliveryException("Google could not confirm the sender account. Try connecting again.", exception);
        }

        using (response)
        {
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning("Google user info returned HTTP {StatusCode}.", response.StatusCode);
                throw new EmailDeliveryException("Google could not confirm the sender account. Try connecting again.");
            }

            GoogleUserInfo? userInfo;
            try
            {
                userInfo = await response.Content.ReadFromJsonAsync<GoogleUserInfo>(
                    cancellationToken: cancellationToken);
            }
            catch (JsonException exception)
            {
                _logger.LogError(exception, "Google user info response could not be parsed.");
                throw new EmailDeliveryException("Google returned an invalid sender account response.", exception);
            }

            if (string.IsNullOrWhiteSpace(userInfo?.Email)
                || !userInfo.EmailVerified
                || !MailAddress.TryCreate(userInfo.Email, out var sender))
            {
                throw new EmailDeliveryException("Google did not confirm a verified Gmail sender address.");
            }

            return sender.Address;
        }
    }

    private OAuthSettings GetOAuthSettings()
    {
        var clientId = _configuration["GoogleOAuth:ClientId"];
        var clientSecret = _configuration["GoogleOAuth:ClientSecret"];
        var redirectUri = _configuration["GoogleOAuth:RedirectUri"];

        if (string.IsNullOrWhiteSpace(clientId)
            || string.IsNullOrWhiteSpace(clientSecret)
            || !Uri.TryCreate(redirectUri, UriKind.Absolute, out _)
            || !Uri.TryCreate(_configuration["GoogleOAuth:FrontendSettingsUrl"], UriKind.Absolute, out _))
        {
            throw new EmailDeliveryException(
                "Google OAuth is not configured. Set the GoogleOAuth client ID, client secret, and redirect URI.");
        }

        return new OAuthSettings(clientId, clientSecret, redirectUri!);
    }

    private bool IsConfigured() =>
        !string.IsNullOrWhiteSpace(_configuration["GoogleOAuth:ClientId"])
        && !string.IsNullOrWhiteSpace(_configuration["GoogleOAuth:ClientSecret"])
        && Uri.TryCreate(_configuration["GoogleOAuth:RedirectUri"], UriKind.Absolute, out _)
        && Uri.TryCreate(_configuration["GoogleOAuth:FrontendSettingsUrl"], UriKind.Absolute, out _);

    private string CreateState(int adminUserId)
    {
        var issuedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var payload = $"{adminUserId}|{issuedAt}|{Convert.ToHexString(RandomNumberGenerator.GetBytes(16))}";
        var signature = HMACSHA256.HashData(GetStateSigningKey(), Encoding.UTF8.GetBytes(payload));
        return $"{Base64UrlEncode(Encoding.UTF8.GetBytes(payload))}.{Base64UrlEncode(signature)}";
    }

    private void ValidateState(string state)
    {
        var parts = state.Split('.', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length != 2)
            throw new EmailDeliveryException("Google authorization state is invalid. Start the connection again.");

        try
        {
            var payloadBytes = Base64UrlDecode(parts[0]);
            var suppliedSignature = Base64UrlDecode(parts[1]);
            var payload = Encoding.UTF8.GetString(payloadBytes);
            var expectedSignature = HMACSHA256.HashData(GetStateSigningKey(), payloadBytes);
            var stateParts = payload.Split('|');
            var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

            if (!CryptographicOperations.FixedTimeEquals(suppliedSignature, expectedSignature)
                || stateParts.Length != 3
                || !int.TryParse(stateParts[0], out var userId)
                || userId <= 0
                || !long.TryParse(stateParts[1], out var issuedAt)
                || issuedAt > now + 60
                || now - issuedAt > 600)
            {
                throw new EmailDeliveryException("Google authorization state expired. Start the connection again.");
            }
        }
        catch (FormatException exception)
        {
            throw new EmailDeliveryException("Google authorization state is invalid. Start the connection again.", exception);
        }
    }

    private byte[] GetStateSigningKey()
    {
        var secret = _configuration["Jwt:SecretKey"];
        if (string.IsNullOrWhiteSpace(secret))
            throw new EmailDeliveryException("The API signing key is not configured.");
        return Encoding.UTF8.GetBytes(secret);
    }

    private static string Base64UrlEncode(byte[] value) =>
        Convert.ToBase64String(value).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static byte[] Base64UrlDecode(string value)
    {
        var base64 = value.Replace('-', '+').Replace('_', '/');
        return Convert.FromBase64String(base64.PadRight((base64.Length + 3) / 4 * 4, '='));
    }

    private sealed record OAuthSettings(string ClientId, string ClientSecret, string RedirectUri);

    private sealed record GoogleTokenResponse(
        [property: JsonPropertyName("access_token")] string? AccessToken,
        [property: JsonPropertyName("refresh_token")] string? RefreshToken);

    private sealed record GoogleUserInfo(
        [property: JsonPropertyName("email")] string? Email,
        [property: JsonPropertyName("email_verified")] bool EmailVerified);
}
