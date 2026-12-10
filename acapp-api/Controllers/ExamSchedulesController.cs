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
[Route("api/exams")]
[Authorize]
public class ExamSchedulesController : ControllerBase
{
    private readonly AppDbContext _db;

    public ExamSchedulesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyExams()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var exams = await ExamsQuery()
            .Where(exam => exam.CreatedByFacultyId == facultyId.Value && exam.Subject.Status == "Approved")
            .OrderBy(exam => exam.StartsAt)
            .Select(ToDto())
            .ToListAsync();
        return Ok(exams);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentExams()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var exams = await ExamsQuery()
            .Where(exam =>
                exam.Subject.Status == "Approved"
                && exam.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderBy(exam => exam.StartsAt)
            .Select(ToDto())
            .ToListAsync();
        return Ok(exams);
    }

    [HttpPost]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> Create([FromBody] CreateExamScheduleRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var subject = await _db.Classes.SingleOrDefaultAsync(item =>
            item.Id == request.SubjectId && item.FacultyId == facultyId.Value && item.Status == "Approved");
        if (subject == null)
            return BadRequest(new { message = "Select one of your approved subjects." });

        var title = request.Title.Trim();
        var room = request.Room.Trim();
        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(room) || request.StartsAt == default)
            return BadRequest(new { message = "Title, exam date and time, and room are required." });
        if (request.StartsAt <= DateTimeOffset.UtcNow)
            return BadRequest(new { message = "The exam date and time must be in the future." });

        var startsAt = request.StartsAt.ToUniversalTime();
        var endsAt = startsAt.AddMinutes(request.DurationMinutes);
        var proposedStudentIds = await _db.SubjectEnrollments
            .Where(enrollment => enrollment.SubjectId == subject.Id)
            .Select(enrollment => enrollment.StudentId)
            .ToListAsync();
        var possibleOverlaps = await _db.ExamSchedules
            .AsNoTracking()
            .Include(existing => existing.Subject)
                .ThenInclude(existingSubject => existingSubject.Enrollments)
            .Where(existing => existing.Subject.Status == "Approved" && existing.StartsAt < endsAt)
            .ToListAsync();

        var conflicts = new List<object>();
        foreach (var existing in possibleOverlaps.Where(existing =>
                     existing.StartsAt.AddMinutes(existing.DurationMinutes) > startsAt))
        {
            var reasons = new List<string>();
            if (existing.SubjectId == subject.Id)
                reasons.Add("same class");
            if (existing.CreatedByFacultyId == facultyId.Value)
                reasons.Add("faculty has another exam");
            if (string.Equals(existing.Room.Trim(), room, StringComparison.OrdinalIgnoreCase))
                reasons.Add("room is already booked");
            if (existing.Subject.Enrollments.Any(enrollment => proposedStudentIds.Contains(enrollment.StudentId)))
                reasons.Add("students share both classes");

            if (reasons.Count > 0)
            {
                conflicts.Add(new
                {
                    existing.Title,
                    SubjectCode = existing.Subject.Code,
                    Section = existing.Subject.Section,
                    existing.StartsAt,
                    existing.DurationMinutes,
                    existing.Room,
                    Reasons = reasons,
                });
            }
        }

        if (conflicts.Count > 0)
            return Conflict(new
            {
                message = "This exam overlaps with another scheduled exam. Change the time or room before publishing.",
                conflicts,
            });

        var exam = new ExamSchedule
        {
            SubjectId = subject.Id,
            CreatedByFacultyId = facultyId.Value,
            Title = title,
            StartsAt = startsAt,
            DurationMinutes = request.DurationMinutes,
            Room = room,
            Details = request.Details.Trim(),
            CreatedAt = DateTimeOffset.UtcNow,
        };
        _db.ExamSchedules.Add(exam);
        await _db.SaveChangesAsync();

        var created = await ExamsQuery().Where(item => item.Id == exam.Id).Select(ToDto()).SingleAsync();
        return Ok(created);
    }

    [HttpDelete("{examId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> Delete(int examId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var exam = await _db.ExamSchedules.SingleOrDefaultAsync(item =>
            item.Id == examId && item.CreatedByFacultyId == facultyId.Value);
        if (exam == null) return NotFound(new { message = "Exam schedule not found." });

        _db.ExamSchedules.Remove(exam);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private IQueryable<ExamSchedule> ExamsQuery() => _db.ExamSchedules.AsNoTracking();

    private static System.Linq.Expressions.Expression<Func<ExamSchedule, ExamScheduleDto>> ToDto() =>
        exam => new ExamScheduleDto
        {
            Id = exam.Id,
            SubjectId = exam.SubjectId,
            SubjectCode = exam.Subject.Code,
            SubjectName = exam.Subject.Name,
            Section = exam.Subject.Section,
            FacultyName = exam.CreatedByFaculty.FirstName + " " + exam.CreatedByFaculty.LastName,
            Title = exam.Title,
            StartsAt = exam.StartsAt,
            DurationMinutes = exam.DurationMinutes,
            CreatedAt = exam.CreatedAt,
            Room = exam.Room,
            Details = exam.Details,
        };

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
