using System.Security.Claims;
using System.Security.Cryptography;
using acapp_api.Hubs;
using acapp_api.Data;
using acapp_api.Models;
using acapp_api.Services;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/classes")]
[Route("api/subjects")]
[Authorize]
public class SubjectsController : ControllerBase
{
    private const string JoinCodeCharacters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private readonly AppDbContext _db;
    private readonly IHubContext<ChatHub> _hub;

    public SubjectsController(AppDbContext db, IHubContext<ChatHub> hub)
    {
        _db = db;
        _hub = hub;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultySubjects()
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subjects = await _db.Classes
            .Where(subject => subject.FacultyId == faculty.Id)
            .OrderByDescending(subject => subject.CreatedAt)
            .Select(subject => new SubjectDto
            {
                Id = subject.Id,
                Code = subject.Code,
                ClassCode = subject.JoinCode,
                Name = subject.Name,
                Section = subject.Section,
                YearLevel = subject.YearLevel,
                Department = subject.Department,
                IsMinor = subject.IsMinor,
                Schedule = subject.Schedule,
                Room = subject.Room,
                Status = subject.Status,
                ReviewNote = subject.ReviewNote,
                CreatedAt = subject.CreatedAt,
                ReviewedAt = subject.ReviewedAt,
                FacultyId = subject.FacultyId,
                FacultyName = subject.Faculty.FirstName + " " + subject.Faculty.LastName,
                FacultyEmail = subject.Faculty.Email,
                StudentCount = subject.Enrollments.Count,
            })
            .ToListAsync();

        return Ok(subjects);
    }

    [HttpGet("faculty/join-requests")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyJoinRequests(CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var requests = await _db.SubjectJoinRequests
            .Where(request => request.Subject.FacultyId == faculty.Id
                && request.Subject.Status == "Approved"
                && request.Status == "Pending"
                && request.Student.IsActive)
            .OrderBy(request => request.RequestedAt)
            .Select(ToJoinRequestDto())
            .ToListAsync(cancellationToken);

        return Ok(requests);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentSubjects()
    {
        var student = await GetCurrentUserAsync("Student");
        if (student == null) return Forbid();

        var subjects = await _db.SubjectEnrollments
            .Where(enrollment =>
                enrollment.StudentId == student.Id
                && enrollment.Subject.Status == "Approved")
            .OrderBy(enrollment => enrollment.Subject.Code)
            .Select(enrollment => new SubjectDto
            {
                Id = enrollment.Subject.Id,
                Code = enrollment.Subject.Code,
                Name = enrollment.Subject.Name,
                Section = enrollment.Subject.Section,
                YearLevel = enrollment.Subject.YearLevel,
                Department = enrollment.Subject.Department,
                Schedule = enrollment.Subject.Schedule,
                Room = enrollment.Subject.Room,
                Status = enrollment.Subject.Status,
                CreatedAt = enrollment.Subject.CreatedAt,
                FacultyId = enrollment.Subject.FacultyId,
                FacultyName = enrollment.Subject.Faculty.FirstName + " " + enrollment.Subject.Faculty.LastName,
                FacultyEmail = enrollment.Subject.Faculty.Email,
                StudentCount = enrollment.Subject.Enrollments.Count,
            })
            .ToListAsync();

        return Ok(subjects);
    }

    [HttpGet("student/join-requests")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentJoinRequests(CancellationToken cancellationToken)
    {
        var student = await GetCurrentUserAsync("Student");
        if (student == null) return Forbid();

        var requests = await _db.SubjectJoinRequests
            .Where(request =>
                request.StudentId == student.Id
                && (request.Status == "Pending" || request.Status == "Rejected"))
            .OrderByDescending(request => request.RequestedAt)
            .Select(ToJoinRequestDto())
            .ToListAsync(cancellationToken);

        return Ok(requests);
    }

    [HttpPost("student/join-requests")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> RequestToJoinSubject(
        [FromBody] JoinSubjectByCodeRequest request,
        CancellationToken cancellationToken)
    {
        var student = await GetCurrentUserAsync("Student");
        if (student == null) return Forbid();

        var classCode = request.ClassCode.Trim().ToUpperInvariant();
        var subject = await _db.Classes
            .SingleOrDefaultAsync(item =>
                item.JoinCode == classCode && item.Status == "Approved",
                cancellationToken);
        if (subject == null)
            return NotFound(new { message = "Class code was not found or the subject is not approved." });
        var enrollmentRuleError = await GetEnrollmentRuleErrorAsync(student, subject, cancellationToken);
        if (enrollmentRuleError != null) return Conflict(new { message = enrollmentRuleError });
        var subjectId = subject.Id;

        if (await _db.SubjectEnrollments.AnyAsync(enrollment =>
                enrollment.SubjectId == subjectId && enrollment.StudentId == student.Id,
                cancellationToken))
            return Conflict(new { message = "You are already enrolled in this subject." });

        var joinRequest = await _db.SubjectJoinRequests.SingleOrDefaultAsync(request =>
            request.SubjectId == subjectId && request.StudentId == student.Id,
            cancellationToken);
        if (joinRequest?.Status == "Pending")
            return Conflict(new { message = "Your request to join this subject is already pending." });
        if (joinRequest?.Status == "Approved")
            return Conflict(new { message = "You are already approved for this subject." });

        if (joinRequest == null)
        {
            joinRequest = new SubjectJoinRequest
            {
                SubjectId = subjectId,
                StudentId = student.Id,
            };
            _db.SubjectJoinRequests.Add(joinRequest);
        }
        else
        {
            joinRequest.Status = "Pending";
            joinRequest.RequestedAt = DateTime.UtcNow;
            joinRequest.ReviewedAt = null;
            joinRequest.ReviewedByFacultyId = null;
        }

        await _db.SaveChangesAsync(cancellationToken);
        var response = await _db.SubjectJoinRequests
            .Where(request => request.Id == joinRequest.Id)
            .Select(ToJoinRequestDto())
            .SingleAsync(cancellationToken);

        await _hub.Clients.Group(ChatHub.GetUserGroupName(subject.FacultyId))
            .SendAsync("subject.enrollment.requested", new { subjectId, studentId = student.Id }, cancellationToken);

        return Ok(response);
    }

    [HttpGet("{subjectId:int}/join-requests")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetSubjectJoinRequests(int subjectId, CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item =>
                item.Id == subjectId && item.FacultyId == faculty.Id && item.Status == "Approved",
                cancellationToken);
        if (subject == null) return NotFound(new { message = "Approved subject not found." });

        var requests = await _db.SubjectJoinRequests
            .Where(request =>
                request.SubjectId == subjectId
                && request.Status == "Pending"
                && request.Student.IsActive)
            .OrderBy(request => request.RequestedAt)
            .Select(ToJoinRequestDto())
            .ToListAsync(cancellationToken);

        return Ok(requests);
    }

    [HttpPut("{subjectId:int}/join-requests/{studentId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> ReviewSubjectJoinRequest(
        int subjectId,
        int studentId,
        [FromBody] ReviewSubjectJoinRequestRequest request,
        CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var status = request.Status.Trim();
        if (!status.Equals("Approved", StringComparison.OrdinalIgnoreCase)
            && !status.Equals("Rejected", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { message = "Status must be Approved or Rejected." });

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item =>
                item.Id == subjectId && item.FacultyId == faculty.Id && item.Status == "Approved",
                cancellationToken);
        if (subject == null) return NotFound(new { message = "Approved subject not found." });

        var joinRequest = await _db.SubjectJoinRequests
            .Include(item => item.Student)
            .SingleOrDefaultAsync(item =>
                item.SubjectId == subjectId
                && item.StudentId == studentId
                && item.Status == "Pending"
                && item.Student.IsActive,
                cancellationToken);
        if (joinRequest == null)
            return NotFound(new { message = "Pending join request not found." });

        var approved = status.Equals("Approved", StringComparison.OrdinalIgnoreCase);
        if (approved)
        {
            var enrollmentRuleError = await GetEnrollmentRuleErrorAsync(joinRequest.Student, subject, cancellationToken);
            if (enrollmentRuleError != null) return Conflict(new { message = enrollmentRuleError });
            if (await _db.SubjectEnrollments.AnyAsync(enrollment =>
                    enrollment.SubjectId == subjectId && enrollment.StudentId == studentId,
                    cancellationToken))
                return Conflict(new { message = "Student is already enrolled in this subject." });

            _db.SubjectEnrollments.Add(new SubjectEnrollment { SubjectId = subjectId, StudentId = studentId });
        }

        joinRequest.Status = approved ? "Approved" : "Rejected";
        joinRequest.ReviewedAt = DateTime.UtcNow;
        joinRequest.ReviewedByFacultyId = faculty.Id;
        await _db.SaveChangesAsync(cancellationToken);

        var response = await _db.SubjectJoinRequests
            .Where(item => item.Id == joinRequest.Id)
            .Select(ToJoinRequestDto())
            .SingleAsync(cancellationToken);

        await _hub.Clients.Group(ChatHub.GetUserGroupName(studentId))
            .SendAsync("subject.enrollment.updated", new { subjectId, status = joinRequest.Status }, cancellationToken);

        return Ok(response);
    }

    [HttpPost]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> CreateSubject(
        [FromBody] CreateSubjectRequest request,
        CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();
        if (request.Department.Trim().Equals("Other", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { message = "Choose a department or enter its name." });

        var subject = new Subject
        {
            Code = request.Code.Trim(),
            JoinCode = await GenerateUniqueJoinCodeAsync(cancellationToken),
            Name = request.Name.Trim(),
            Section = request.Section.Trim(),
            YearLevel = request.YearLevel,
            Department = request.Department.Trim(),
            IsMinor = request.IsMinor,
            Schedule = request.Schedule.Trim(),
            Room = request.Room.Trim(),
            FacultyId = faculty.Id,
            Faculty = faculty,
        };
        _db.Classes.Add(subject);
        await _db.SaveChangesAsync(cancellationToken);

        return Ok(ToDto(subject, faculty));
    }

    [HttpPut("{subjectId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> UpdateFacultySubject(
        int subjectId,
        [FromBody] CreateSubjectRequest request,
        CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes.SingleOrDefaultAsync(
            item => item.Id == subjectId && item.FacultyId == faculty.Id,
            cancellationToken);
        if (subject == null) return NotFound(new { message = "Class not found." });
        if (subject.Status == "Archived")
            return Conflict(new { message = "Archived classes cannot be edited." });
        if (request.Department.Trim().Equals("Other", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { message = "Choose a department or enter its name." });

        if (subject.Status == "Approved")
        {
            var approvedSubjects = await _db.Classes.AsNoTracking()
                .Where(item => item.Status == "Approved" && item.Id != subjectId)
                .Select(item => new SubjectDto
                {
                    Id = item.Id,
                    Code = item.Code,
                    Schedule = item.Schedule,
                    Room = item.Room,
                })
                .ToListAsync(cancellationToken);
            var conflict = SubjectScheduleConflictService.FindConflict(
                request.Schedule, request.Room, request.Code, approvedSubjects);
            if (conflict != null)
                return Conflict(new { message = conflict });
        }

        subject.Code = request.Code.Trim();
        subject.Name = request.Name.Trim();
        subject.Section = request.Section.Trim();
        subject.YearLevel = request.YearLevel;
        subject.Department = request.Department.Trim();
        subject.IsMinor = request.IsMinor;
        subject.Schedule = request.Schedule.Trim();
        subject.Room = request.Room.Trim();

        var resubmitted = subject.Status == "Rejected";
        if (resubmitted)
        {
            subject.Status = "Pending";
            subject.ReviewNote = null;
            subject.ReviewedAt = null;
            subject.ReviewedById = null;
        }

        await _db.SaveChangesAsync(cancellationToken);

        var response = ToDto(subject, faculty);
        response.StudentCount = await _db.SubjectEnrollments
            .CountAsync(enrollment => enrollment.SubjectId == subject.Id, cancellationToken);
        return Ok(response);
    }

    [HttpGet("admin/{status}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminSubjects(string status)
    {
        var admin = await GetCurrentUserAsync("Admin");
        if (admin == null) return Forbid();

        if (!status.Equals("Approved", StringComparison.OrdinalIgnoreCase)
            && !status.Equals("Archived", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { message = "Status must be Approved or Archived." });

        var normalizedStatus = status.Equals("Approved", StringComparison.OrdinalIgnoreCase) ? "Approved" : "Archived";
        var subjects = await _db.Classes.AsNoTracking()
            .Where(subject => subject.Status == normalizedStatus)
            .OrderBy(subject => subject.Code)
            .ThenBy(subject => subject.Section)
            .Select(AdminSubjectDto())
            .ToListAsync();

        return Ok(subjects);
    }

    [HttpPut("{subjectId:int}/archive")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ArchiveSubject(int subjectId)
    {
        var admin = await GetCurrentUserAsync("Admin");
        if (admin == null) return Forbid();

        var subject = await _db.Classes.SingleOrDefaultAsync(item => item.Id == subjectId);
        if (subject == null) return NotFound(new { message = "Subject not found." });
        if (subject.Status != "Approved")
            return Conflict(new { message = "Only approved subjects can be archived." });

        subject.Status = "Archived";
        subject.ReviewedAt = DateTime.UtcNow;
        subject.ReviewedById = admin.Id;
        await _db.SaveChangesAsync();

        return Ok(new { message = "Subject archived. Existing records were retained.", subjectId = subject.Id, subject.Status });
    }

    [HttpGet("pending")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetPendingSubjects()
    {
        var admin = await GetCurrentUserAsync("Admin");
        if (admin == null) return Forbid();

        var subjects = await _db.Classes
            .Where(subject => subject.Status == "Pending")
            .OrderBy(subject => subject.CreatedAt)
            .Select(subject => new SubjectDto
            {
                Id = subject.Id,
                Code = subject.Code,
                Name = subject.Name,
                Section = subject.Section,
                YearLevel = subject.YearLevel,
                Department = subject.Department,
                IsMinor = subject.IsMinor,
                Schedule = subject.Schedule,
                Room = subject.Room,
                Status = subject.Status,
                ReviewNote = subject.ReviewNote,
                CreatedAt = subject.CreatedAt,
                ReviewedAt = subject.ReviewedAt,
                FacultyId = subject.FacultyId,
                FacultyName = subject.Faculty.FirstName + " " + subject.Faculty.LastName,
                FacultyEmail = subject.Faculty.Email,
                StudentCount = subject.Enrollments.Count,
            })
            .ToListAsync();

        return Ok(subjects);
    }

    [HttpPut("{subjectId:int}/review")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ReviewSubject(int subjectId, [FromBody] ReviewSubjectRequest request)
    {
        var admin = await GetCurrentUserAsync("Admin");
        if (admin == null) return Forbid();

        var status = request.Status.Trim();
        if (!status.Equals("Approved", StringComparison.OrdinalIgnoreCase)
            && !status.Equals("Rejected", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new { message = "Status must be Approved or Rejected." });
        }

        var subject = await _db.Classes.FindAsync(subjectId);
        if (subject == null) return NotFound(new { message = "Subject proposal not found." });
        if (subject.Status != "Pending")
            return Conflict(new { message = "This subject proposal has already been reviewed." });

        var approving = status.Equals("Approved", StringComparison.OrdinalIgnoreCase);
        if (approving)
        {
            var approvedSubjects = await _db.Classes.AsNoTracking()
                .Where(item => item.Status == "Approved" && item.Id != subjectId)
                .Select(item => new SubjectDto
                {
                    Id = item.Id,
                    Code = item.Code,
                    Schedule = item.Schedule,
                    Room = item.Room,
                })
                .ToListAsync();
            var conflict = SubjectScheduleConflictService.FindConflict(
                subject.Schedule, subject.Room, subject.Code, approvedSubjects);
            if (conflict != null)
                return Conflict(new { message = conflict });
        }

        subject.Status = approving ? "Approved" : "Rejected";
        subject.ReviewNote = string.IsNullOrWhiteSpace(request.ReviewNote) ? null : request.ReviewNote.Trim();
        subject.ReviewedAt = DateTime.UtcNow;
        subject.ReviewedById = admin.Id;
        await _db.SaveChangesAsync();

        return Ok(new { message = $"Subject {subject.Status.ToLowerInvariant()}.", subjectId = subject.Id, subject.Status });
    }

    [HttpGet("{subjectId:int}/students")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetStudents(int subjectId)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item => item.Id == subjectId && item.FacultyId == faculty.Id);
        if (subject == null) return NotFound(new { message = "Subject not found." });
        if (subject.Status != "Approved")
            return Conflict(new { message = "Student rosters are available after admin approval." });

        var students = await _db.SubjectEnrollments
            .Where(enrollment => enrollment.SubjectId == subjectId)
            .OrderBy(enrollment => enrollment.Student.LastName)
            .ThenBy(enrollment => enrollment.Student.FirstName)
            .Select(enrollment => new SubjectStudentDto
            {
                Id = enrollment.Student.Id,
                FirstName = enrollment.Student.FirstName,
                LastName = enrollment.Student.LastName,
                Username = enrollment.Student.Username,
                Email = enrollment.Student.Email,
            })
            .ToListAsync();

        return Ok(students);
    }

    [HttpGet("{subjectId:int}/available-students")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetAvailableStudents(int subjectId)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item => item.Id == subjectId && item.FacultyId == faculty.Id);
        if (subject == null) return NotFound(new { message = "Subject not found." });
        if (subject.Status != "Approved")
            return Conflict(new { message = "Students can be assigned after admin approval." });

        var enrolledIds = _db.SubjectEnrollments
            .Where(enrollment => enrollment.SubjectId == subjectId)
            .Select(enrollment => enrollment.StudentId);
        var students = await _db.Users
            .Where(user => user.Role == "Student" && user.IsActive && !enrolledIds.Contains(user.Id))
            .OrderBy(user => user.LastName)
            .ThenBy(user => user.FirstName)
            .Select(user => new SubjectStudentDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Username = user.Username,
                Email = user.Email,
            })
            .ToListAsync();

        return Ok(students);
    }

    [HttpPost("{subjectId:int}/students")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> EnrollStudent(
        int subjectId,
        [FromBody] EnrollStudentRequest request,
        CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item => item.Id == subjectId && item.FacultyId == faculty.Id);
        if (subject == null) return NotFound(new { message = "Subject not found." });
        if (subject.Status != "Approved")
            return Conflict(new { message = "Students can be assigned after admin approval." });

        var student = await _db.Users
            .SingleOrDefaultAsync(user => user.Id == request.StudentId && user.Role == "Student" && user.IsActive);
        if (student == null) return NotFound(new { message = "Active student account not found." });
        var enrollmentRuleError = await GetEnrollmentRuleErrorAsync(student, subject, cancellationToken);
        if (enrollmentRuleError != null) return Conflict(new { message = enrollmentRuleError });
        if (await _db.SubjectEnrollments.AnyAsync(enrollment =>
                enrollment.SubjectId == subjectId && enrollment.StudentId == student.Id))
        {
            return Conflict(new { message = "Student is already assigned to this subject." });
        }

        _db.SubjectEnrollments.Add(new SubjectEnrollment { SubjectId = subjectId, StudentId = student.Id });
        var joinRequest = await _db.SubjectJoinRequests.SingleOrDefaultAsync(request =>
            request.SubjectId == subjectId && request.StudentId == student.Id,
            cancellationToken);
        if (joinRequest != null && joinRequest.Status != "Approved")
        {
            joinRequest.Status = "Approved";
            joinRequest.ReviewedAt = DateTime.UtcNow;
            joinRequest.ReviewedByFacultyId = faculty.Id;
        }
        await _db.SaveChangesAsync(cancellationToken);
        await _hub.Clients.Group(ChatHub.GetUserGroupName(student.Id))
            .SendAsync("subject.enrollment.updated", new { subjectId, status = "Approved" }, cancellationToken);
        return Ok(new SubjectStudentDto
        {
            Id = student.Id,
            FirstName = student.FirstName,
            LastName = student.LastName,
            Username = student.Username,
            Email = student.Email,
        });
    }

    [HttpDelete("{subjectId:int}/students/{studentId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> RemoveStudent(
        int subjectId,
        int studentId,
        CancellationToken cancellationToken)
    {
        var faculty = await GetCurrentUserAsync("Faculty");
        if (faculty == null) return Forbid();

        var subject = await _db.Classes
            .SingleOrDefaultAsync(item => item.Id == subjectId && item.FacultyId == faculty.Id);
        if (subject == null) return NotFound(new { message = "Subject not found." });
        if (subject.Status != "Approved")
            return Conflict(new { message = "Students can be managed after admin approval." });

        var enrollment = await _db.SubjectEnrollments.SingleOrDefaultAsync(item =>
            item.SubjectId == subjectId && item.StudentId == studentId);
        if (enrollment == null) return NotFound(new { message = "Student is not assigned to this subject." });

        _db.SubjectEnrollments.Remove(enrollment);
        var joinRequest = await _db.SubjectJoinRequests.SingleOrDefaultAsync(request =>
            request.SubjectId == subjectId
            && request.StudentId == studentId
            && request.Status == "Approved",
            cancellationToken);
        if (joinRequest != null)
            _db.SubjectJoinRequests.Remove(joinRequest);
        await _db.SaveChangesAsync(cancellationToken);
        await _hub.Clients.Group(ChatHub.GetUserGroupName(studentId))
            .SendAsync("subject.enrollment.updated", new { subjectId, status = "Removed" }, cancellationToken);
        return NoContent();
    }

    private async Task<User?> GetCurrentUserAsync(string expectedRole)
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idValue, out var userId)) return null;

        return await _db.Users.SingleOrDefaultAsync(user =>
            user.Id == userId && user.Role == expectedRole && user.IsActive);
    }

    private async Task<string> GenerateUniqueJoinCodeAsync(CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 10; attempt++)
        {
            var code = new string(Enumerable.Range(0, 8)
                .Select(_ => JoinCodeCharacters[RandomNumberGenerator.GetInt32(JoinCodeCharacters.Length)])
                .ToArray());
            if (!await _db.Classes.AnyAsync(subject => subject.JoinCode == code, cancellationToken))
                return code;
        }

        throw new InvalidOperationException("Could not generate a unique class join code.");
    }

    private static SubjectDto ToDto(Subject subject, User faculty) => new()
    {
        Id = subject.Id,
        Code = subject.Code,
        ClassCode = subject.JoinCode,
        Name = subject.Name,
        Section = subject.Section,
        YearLevel = subject.YearLevel,
        Department = subject.Department,
        IsMinor = subject.IsMinor,
        Schedule = subject.Schedule,
        Room = subject.Room,
        Status = subject.Status,
        ReviewNote = subject.ReviewNote,
        CreatedAt = subject.CreatedAt,
        ReviewedAt = subject.ReviewedAt,
        FacultyId = subject.FacultyId,
        FacultyName = $"{faculty.FirstName} {faculty.LastName}".Trim(),
        FacultyEmail = faculty.Email,
        StudentCount = 0,
    };

    private async Task<string?> GetEnrollmentRuleErrorAsync(User student, Subject subject, CancellationToken cancellationToken)
    {
        if (student.StudentStatus == "Regular")
        {
            if (student.YearLevel != subject.YearLevel)
            {
                var studentYear = student.YearLevel?.ToString() ?? "not set";
                return $"Your saved year level is {studentYear}, but this class is for year {subject.YearLevel}. Update your academic details or choose a matching class.";
            }

        }
        if (student.StudentStatus == "Regular")
        {
            var enrolledSections = await _db.SubjectEnrollments
                .Where(enrollment => enrollment.StudentId == student.Id)
                .Select(enrollment => enrollment.Subject.Section)
                .Distinct()
                .ToListAsync(cancellationToken);
            if (enrolledSections.Any(section => !string.Equals(section, subject.Section, StringComparison.OrdinalIgnoreCase)))
                return "Regular students may belong to only one section. Join another class in your current section.";
        }
        return null;
    }

    private static System.Linq.Expressions.Expression<Func<Subject, SubjectDto>> AdminSubjectDto() =>
        subject => new SubjectDto
        {
            Id = subject.Id,
            Code = subject.Code,
            ClassCode = subject.JoinCode,
            Name = subject.Name,
            Section = subject.Section,
            YearLevel = subject.YearLevel,
            Department = subject.Department,
            IsMinor = subject.IsMinor,
            Schedule = subject.Schedule,
            Room = subject.Room,
            Status = subject.Status,
            ReviewNote = subject.ReviewNote,
            CreatedAt = subject.CreatedAt,
            ReviewedAt = subject.ReviewedAt,
            FacultyId = subject.FacultyId,
            FacultyName = subject.Faculty.FirstName + " " + subject.Faculty.LastName,
            FacultyEmail = subject.Faculty.Email,
            StudentCount = subject.Enrollments.Count,
        };

    private static System.Linq.Expressions.Expression<Func<SubjectJoinRequest, SubjectJoinRequestDto>> ToJoinRequestDto() =>
        request => new SubjectJoinRequestDto
        {
            SubjectId = request.SubjectId,
            SubjectCode = request.Subject.Code,
            SubjectName = request.Subject.Name,
            FacultyName = request.Subject.Faculty.FirstName + " " + request.Subject.Faculty.LastName,
            StudentId = request.StudentId,
            FirstName = request.Student.FirstName,
            LastName = request.Student.LastName,
            Username = request.Student.Username,
            Email = request.Student.Email,
            Status = request.Status,
            RequestedAt = request.RequestedAt,
            ReviewedAt = request.ReviewedAt,
        };
}
