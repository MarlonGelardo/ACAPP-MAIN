using System.Security.Claims;
using acapp_api.Data;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Services;

public sealed class ChatAccessService : IChatAccessService
{
    private readonly AppDbContext _db;

    public ChatAccessService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<int?> GetActiveUserIdAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (!int.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            return null;

        var role = principal.FindFirstValue(ClaimTypes.Role);
        if (role is not ("Student" or "Faculty" or "Admin"))
            return null;

        return await _db.Users
            .Where(user => user.Id == userId && user.IsActive && user.Role == role)
            .Select(user => (int?)user.Id)
            .SingleOrDefaultAsync(cancellationToken);
    }

    public async Task<bool> CanAccessSubjectAsync(int userId, int subjectId, CancellationToken cancellationToken)
    {
        var role = await GetActiveRoleAsync(userId, cancellationToken);
        if (role is not ("Student" or "Faculty"))
            return false;

        return role == "Faculty"
            ? await _db.Subjects.AnyAsync(subject =>
                subject.Id == subjectId && subject.Status == "Approved" && subject.FacultyId == userId,
                cancellationToken)
            : await _db.SubjectEnrollments.AnyAsync(enrollment =>
                enrollment.SubjectId == subjectId
                && enrollment.StudentId == userId
                && enrollment.Subject.Status == "Approved",
                cancellationToken);
    }

    public async Task<bool> AreDirectChatParticipantsAsync(
        int firstUserId,
        int secondUserId,
        CancellationToken cancellationToken)
    {
        var users = await _db.Users
            .Where(user => (user.Id == firstUserId || user.Id == secondUserId) && user.IsActive)
            .Select(user => new { user.Id, user.Role })
            .ToListAsync(cancellationToken);
        if (users.Count != 2)
            return false;
        if (users.Any(user => user.Role is not ("Student" or "Faculty" or "Admin")))
            return false;
        if (users.Any(user => user.Role == "Admin"))
            return true;

        var studentId = users.SingleOrDefault(user => user.Role == "Student")?.Id;
        var facultyId = users.SingleOrDefault(user => user.Role == "Faculty")?.Id;
        if (!studentId.HasValue || !facultyId.HasValue)
            return false;

        return await _db.SubjectEnrollments.AnyAsync(enrollment =>
            enrollment.StudentId == studentId.Value
            && enrollment.Subject.FacultyId == facultyId.Value
            && enrollment.Subject.Status == "Approved",
            cancellationToken);
    }

    public async Task<bool> CanAccessConversationAsync(
        int userId,
        int conversationId,
        CancellationToken cancellationToken)
    {
        var conversation = await _db.ChatConversations
            .AsNoTracking()
            .Where(item => item.Id == conversationId)
            .Select(item => new
            {
                item.Type,
                item.SubjectId,
                item.DirectUser1Id,
                item.DirectUser2Id,
            })
            .SingleOrDefaultAsync(cancellationToken);
        if (conversation is null)
            return false;

        if (conversation.Type == "Group" && conversation.SubjectId.HasValue)
            return await CanAccessSubjectAsync(userId, conversation.SubjectId.Value, cancellationToken);

        if (conversation.Type != "Direct"
            || !conversation.DirectUser1Id.HasValue
            || !conversation.DirectUser2Id.HasValue
            || (conversation.DirectUser1Id.Value != userId && conversation.DirectUser2Id.Value != userId))
            return false;

        var otherUserId = conversation.DirectUser1Id.Value == userId
            ? conversation.DirectUser2Id.Value
            : conversation.DirectUser1Id.Value;
        return await AreDirectChatParticipantsAsync(userId, otherUserId, cancellationToken);
    }

    public async Task<IReadOnlyList<int>> GetParticipantIdsAsync(
        int conversationId,
        CancellationToken cancellationToken)
    {
        var conversation = await _db.ChatConversations
            .AsNoTracking()
            .Where(item => item.Id == conversationId)
            .Select(item => new
            {
                item.Type,
                item.SubjectId,
                item.DirectUser1Id,
                item.DirectUser2Id,
            })
            .SingleOrDefaultAsync(cancellationToken);
        if (conversation is null)
            return Array.Empty<int>();

        if (conversation.Type == "Group" && conversation.SubjectId.HasValue)
            return await GetSubjectParticipantIdsAsync(conversation.SubjectId.Value, cancellationToken);

        if (conversation.Type != "Direct"
            || !conversation.DirectUser1Id.HasValue
            || !conversation.DirectUser2Id.HasValue
            || !await AreDirectChatParticipantsAsync(
                conversation.DirectUser1Id.Value,
                conversation.DirectUser2Id.Value,
                cancellationToken))
            return Array.Empty<int>();

        return new[] { conversation.DirectUser1Id.Value, conversation.DirectUser2Id.Value };
    }

    public async Task<IReadOnlyList<int>> GetSubjectParticipantIdsAsync(
        int subjectId,
        CancellationToken cancellationToken)
    {
        var subject = await _db.Subjects
            .AsNoTracking()
            .Where(item => item.Id == subjectId && item.Status == "Approved")
            .Select(item => new { item.FacultyId })
            .SingleOrDefaultAsync(cancellationToken);
        if (subject is null)
            return Array.Empty<int>();

        var studentIds = await _db.SubjectEnrollments
            .Where(enrollment =>
                enrollment.SubjectId == subjectId
                && enrollment.Student.IsActive
                && enrollment.Student.Role == "Student")
            .Select(enrollment => enrollment.StudentId)
            .ToListAsync(cancellationToken);
        var facultyIsActive = await _db.Users.AnyAsync(user =>
            user.Id == subject.FacultyId && user.IsActive && user.Role == "Faculty",
            cancellationToken);

        return facultyIsActive
            ? studentIds.Append(subject.FacultyId).Distinct().ToArray()
            : studentIds;
    }

    private Task<string?> GetActiveRoleAsync(int userId, CancellationToken cancellationToken) =>
        _db.Users
            .Where(user => user.Id == userId && user.IsActive)
            .Select(user => user.Role)
            .SingleOrDefaultAsync(cancellationToken);
}
