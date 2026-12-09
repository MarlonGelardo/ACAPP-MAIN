using System.Security.Claims;
using acapp_api.Data;
using acapp_api.Models;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/announcements")]
[Authorize]
public class AnnouncementsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AnnouncementsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyAnnouncements()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var announcements = await _db.Announcements
            .Where(announcement => announcement.FacultyId == facultyId.Value)
            .OrderByDescending(announcement => announcement.CreatedAt)
            .Select(announcement => new AnnouncementDto
            {
                Id = announcement.Id,
                Title = announcement.Title,
                Content = announcement.Content,
                Tag = announcement.Tag,
                CreatedAt = announcement.CreatedAt,
                SubjectId = announcement.SubjectId,
                SubjectCode = announcement.Subject.Code,
                SubjectName = announcement.Subject.Name,
                Section = announcement.Subject.Section,
                FacultyName = announcement.Faculty.FirstName + " " + announcement.Faculty.LastName,
            })
            .ToListAsync();

        return Ok(announcements);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentAnnouncements()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var announcements = await _db.Announcements
            .Where(announcement =>
                announcement.Subject.Status == "Approved"
                && announcement.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderByDescending(announcement => announcement.CreatedAt)
            .Select(announcement => new AnnouncementDto
            {
                Id = announcement.Id,
                Title = announcement.Title,
                Content = announcement.Content,
                Tag = announcement.Tag,
                CreatedAt = announcement.CreatedAt,
                SubjectId = announcement.SubjectId,
                SubjectCode = announcement.Subject.Code,
                SubjectName = announcement.Subject.Name,
                Section = announcement.Subject.Section,
                FacultyName = announcement.Faculty.FirstName + " " + announcement.Faculty.LastName,
            })
            .ToListAsync();

        return Ok(announcements);
    }

    [HttpPost]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> CreateAnnouncement([FromBody] CreateAnnouncementRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var tag = request.Tag.Trim();
        if (!tag.Equals("General", StringComparison.OrdinalIgnoreCase)
            && !tag.Equals("Important", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new { message = "Tag must be General or Important." });
        }

        List<Subject> subjects;
        if (request.AllClasses)
        {
            subjects = await _db.Classes
                .Where(item => item.FacultyId == facultyId.Value && item.Status == "Approved")
                .OrderBy(item => item.Code)
                .ThenBy(item => item.Section)
                .ToListAsync();
        }
        else if (request.SubjectId is > 0)
        {
            var subject = await _db.Classes.SingleOrDefaultAsync(item =>
                item.Id == request.SubjectId && item.FacultyId == facultyId.Value && item.Status == "Approved");
            subjects = subject is null ? [] : [subject];
        }
        else
        {
            return BadRequest(new { message = "Select one of your approved subjects or choose all classes." });
        }

        if (subjects.Count == 0)
            return BadRequest(new { message = request.AllClasses ? "You do not have any approved classes to post to." : "Select one of your approved subjects." });

        var tagValue = tag.Equals("Important", StringComparison.OrdinalIgnoreCase) ? "Important" : "General";
        var announcementsToCreate = subjects.Select(subject => new Announcement
        {
            Title = request.Title.Trim(),
            Content = request.Content.Trim(),
            Tag = tagValue,
            FacultyId = facultyId.Value,
            SubjectId = subject.Id,
        }).ToList();
        _db.Announcements.AddRange(announcementsToCreate);
        await _db.SaveChangesAsync();

        var facultyName = await _db.Users
            .Where(user => user.Id == facultyId.Value)
            .Select(user => user.FirstName + " " + user.LastName)
            .SingleAsync();

        var subjectById = subjects.ToDictionary(subject => subject.Id);
        var response = announcementsToCreate.Select(announcement =>
        {
            var subject = subjectById[announcement.SubjectId];
            return new AnnouncementDto
            {
                Id = announcement.Id,
                Title = announcement.Title,
                Content = announcement.Content,
                Tag = announcement.Tag,
                CreatedAt = announcement.CreatedAt,
                SubjectId = subject.Id,
                SubjectCode = subject.Code,
                SubjectName = subject.Name,
                Section = subject.Section,
                FacultyName = facultyName,
            };
        }).ToArray();

        return Ok(request.AllClasses ? response : response[0]);
    }

    private async Task<int?> GetCurrentUserIdAsync(string expectedRole)
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idValue, out var userId)) return null;

        return await _db.Users
            .Where(user => user.Id == userId && user.Role == expectedRole && user.IsActive)
            .Select(user => (int?)user.Id)
            .SingleOrDefaultAsync();
    }
}
