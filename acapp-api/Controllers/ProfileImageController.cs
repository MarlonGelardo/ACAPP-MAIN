using System.Security.Claims;
using acapp_api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/profile/image")]
[Authorize(Roles = "Student,Faculty,Admin")]
public sealed class ProfileImageController : ControllerBase
{
    private const long MaxImageBytes = 5 * 1024 * 1024;
    private readonly AppDbContext _db;

    public ProfileImageController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        return await GetImageAsync(userId, cancellationToken);
    }

    [HttpGet("{userId:int}")]
    public Task<IActionResult> GetUserImage(int userId, CancellationToken cancellationToken) =>
        GetImageAsync(userId, cancellationToken);

    private async Task<IActionResult> GetImageAsync(int userId, CancellationToken cancellationToken)
    {
        var image = await _db.Users
            .Where(user => user.Id == userId && user.IsActive)
            .Select(user => new { user.ProfileImage, user.ProfileImageContentType })
            .SingleOrDefaultAsync(cancellationToken);
        if (image is null || image.ProfileImage is not { Length: > 0 } || image.ProfileImageContentType is null)
            return NotFound();
        return File(image.ProfileImage, image.ProfileImageContentType);
    }

    [HttpPut]
    [Authorize(Roles = "Student,Faculty")]
    [RequestSizeLimit(MaxImageBytes + 64 * 1024)]
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "Choose an image to upload." });
        if (file.Length > MaxImageBytes)
            return BadRequest(new { message = "Profile images must be 5 MB or smaller." });

        await using var memory = new MemoryStream((int)file.Length);
        await file.CopyToAsync(memory, cancellationToken);
        var content = memory.ToArray();
        var contentType = DetectImageContentType(content);
        if (contentType is null)
            return BadRequest(new { message = "Upload a valid PNG, JPEG, GIF, or WebP image." });

        var user = await _db.Users.SingleOrDefaultAsync(
            account => account.Id == userId && account.IsActive,
            cancellationToken);
        if (user is null) return Unauthorized();
        user.ProfileImage = content;
        user.ProfileImageContentType = contentType;
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);
        return Ok(new { message = "Profile image updated." });
    }

    private bool TryGetUserId(out int userId) =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);

    private static string? DetectImageContentType(ReadOnlySpan<byte> content)
    {
        if (content.Length >= 8 && content[..8].SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }))
            return "image/png";
        if (content.Length >= 3 && content[0] == 0xff && content[1] == 0xd8 && content[2] == 0xff)
            return "image/jpeg";
        if (content.Length >= 6 && System.Text.Encoding.ASCII.GetString(content[..6]) is "GIF87a" or "GIF89a")
            return "image/gif";
        if (content.Length >= 12
            && System.Text.Encoding.ASCII.GetString(content[..4]) == "RIFF"
            && System.Text.Encoding.ASCII.GetString(content[8..12]) == "WEBP")
            return "image/webp";
        return null;
    }
}
