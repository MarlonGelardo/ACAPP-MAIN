using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/chat/assistant")]
[Authorize(Roles = "Student,Faculty,Admin")]
[EnableRateLimiting("AIChat")]
public sealed class AssistantController(IHttpClientFactory httpClientFactory, IConfiguration configuration) : ControllerBase
{
    private const int MaxMessages = 20;
    private const int MaxMessageLength = 4000;

    [HttpPost]
    [RequestSizeLimit(100_000)]
    public async Task<IActionResult> Chat([FromBody] AssistantChatRequest request, CancellationToken cancellationToken)
    {
        var apiKey = configuration["OpenRouter:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
            return StatusCode(StatusCodes.Status503ServiceUnavailable,
                new { message = "The ACAPP AI assistant is not configured yet. Set OpenRouter__ApiKey on the API server." });

        var messages = request.Messages?
            .Where(message => message is not null
                && (message.Role == "user" || message.Role == "assistant")
                && !string.IsNullOrWhiteSpace(message.Content)
                && message.Content.Length <= MaxMessageLength)
            .TakeLast(MaxMessages)
            .ToList();

        if (messages is not { Count: > 0 } || messages[^1].Role != "user")
            return BadRequest(new { message = "Enter a message to start chatting." });

        var role = User.FindFirstValue(ClaimTypes.Role) ?? "member";
        var payload = new
        {
            model = configuration["OpenRouter:Model"] ?? "openai/gpt-4o-mini",
            messages = new object[]
            {
                new
                {
                    role = "system",
                    content = $"You are ACAPP Assistant, a helpful educational assistant inside the Academic Centralized App. The signed-in user's role is {role}. Help with studying, writing, and using the app. Keep answers clear and concise. Do not claim access to ACAPP accounts, grades, messages, or live school records. Do not ask for passwords, verification codes, or other secrets. For official school information, direct the user to their faculty or administrator."
                },
            }.Concat(messages.Select(message => (object)new { role = message.Role, content = message.Content })),
            temperature = 0.4,
            max_tokens = 1000,
        };

        using var client = httpClientFactory.CreateClient();
        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://openrouter.ai/api/v1/chat/completions");
        httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        httpRequest.Headers.TryAddWithoutValidation("X-Title", "ACAPP Assistant");
        httpRequest.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

        try
        {
            using var response = await client.SendAsync(httpRequest, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
            using var responseStream = await response.Content.ReadAsStreamAsync(cancellationToken);
            using var json = await JsonDocument.ParseAsync(responseStream, cancellationToken: cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                var upstreamMessage = json.RootElement.TryGetProperty("error", out var upstreamError)
                    && upstreamError.TryGetProperty("message", out var messageElement)
                    ? messageElement.GetString()
                    : null;
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    message = string.IsNullOrWhiteSpace(upstreamMessage)
                        ? "The AI service could not answer right now. Please try again shortly."
                        : $"The AI service could not answer: {upstreamMessage}",
                });
            }

            var answer = json.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(answer))
                return StatusCode(StatusCodes.Status502BadGateway,
                    new { message = "The AI service returned an empty answer. Please try again." });

            return Ok(new { message = answer });
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return StatusCode(StatusCodes.Status504GatewayTimeout,
                new { message = "The AI service took too long to respond. Please try again." });
        }
        catch (HttpRequestException)
        {
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "Could not connect to the AI service. Please try again shortly." });
        }
        catch (JsonException)
        {
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "The AI service returned an invalid response. Please try again." });
        }
    }
}

public sealed record AssistantChatRequest(List<AssistantChatMessage>? Messages);
public sealed record AssistantChatMessage(string Role, string Content);
