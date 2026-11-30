using System.Data;
using System.Text;
using System.Security.Claims;
using System.IO.Compression;
using acapp_api.Data;
using acapp_api.Hubs;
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
[Route("api/chat")]
[Authorize(Roles = "Student,Faculty,Admin")]
public sealed class ChatController : ControllerBase
{
    private const int MaxTextLength = 4000;
    private const long MaxFileSize = 10 * 1024 * 1024;
    private static readonly IReadOnlyDictionary<string, string> SupportedFileTypes = new Dictionary<string, string>
    {
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".gif"] = "image/gif",
        [".webp"] = "image/webp",
        [".pdf"] = "application/pdf",
        [".doc"] = "application/msword",
        [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [".xls"] = "application/vnd.ms-excel",
        [".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        [".ppt"] = "application/vnd.ms-powerpoint",
        [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        [".txt"] = "text/plain",
        [".csv"] = "text/csv",
    };

    private readonly AppDbContext _db;
    private readonly IChatAccessService _access;
    private readonly IHubContext<ChatHub> _hub;

    public ChatController(AppDbContext db, IChatAccessService access, IHubContext<ChatHub> hub)
    {
        _db = db;
        _access = access;
        _hub = hub;
    }

    /// <summary>Lists conversations and unread counts accessible to the signed-in user.</summary>
    [HttpGet("conversations")]
    public async Task<IActionResult> GetConversations(CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();

        var role = User.FindFirstValue(ClaimTypes.Role)!;
        var subjectIds = await GetEligibleSubjectIdsAsync(userId.Value, role, cancellationToken);
        var contactIds = await GetEligibleContactIdsAsync(userId.Value, role, cancellationToken);

        var conversations = await _db.ChatConversations
            .AsNoTracking()
            .Where(conversation =>
                (conversation.Type == "Group"
                    && conversation.SubjectId.HasValue
                    && subjectIds.Contains(conversation.SubjectId.Value))
                || (conversation.Type == "Direct"
                    && ((conversation.DirectUser1Id == userId.Value
                            && conversation.DirectUser2Id.HasValue
                            && contactIds.Contains(conversation.DirectUser2Id.Value))
                        || (conversation.DirectUser2Id == userId.Value
                            && conversation.DirectUser1Id.HasValue
                            && contactIds.Contains(conversation.DirectUser1Id.Value)))))
            .Include(conversation => conversation.Subject)
            .Include(conversation => conversation.DirectUser1)
            .Include(conversation => conversation.DirectUser2)
            .OrderByDescending(conversation => conversation.UpdatedAt)
            .ToListAsync(cancellationToken);

        await EnsureMemberStatesAsync(conversations.Select(item => item.Id), userId.Value, cancellationToken);
        var responses = await BuildConversationResponsesAsync(conversations, userId.Value, cancellationToken);
        return Ok(responses);
    }

    /// <summary>Returns one conversation after confirming the user's current eligibility.</summary>
    [HttpGet("conversations/{conversationId:int}")]
    public async Task<IActionResult> GetConversation(int conversationId, CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();

        await EnsureMemberStateForUserAsync(conversationId, userId.Value, cancellationToken);
        var conversation = await _db.ChatConversations
            .AsNoTracking()
            .Include(item => item.Subject)
            .Include(item => item.DirectUser1)
            .Include(item => item.DirectUser2)
            .SingleAsync(item => item.Id == conversationId, cancellationToken);
        var response = (await BuildConversationResponsesAsync(
            new[] { conversation },
            userId.Value,
            cancellationToken))[0];
        return Ok(response);
    }

    /// <summary>Lists eligible one-to-one contacts and approved subject groups.</summary>
    [HttpGet("contacts")]
    public async Task<IActionResult> GetEligibleChats(CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();

        var role = User.FindFirstValue(ClaimTypes.Role)!;
        var contactIds = await GetEligibleContactIdsAsync(userId.Value, role, cancellationToken);
        var contacts = await _db.Users
            .Where(user => contactIds.Contains(user.Id))
            .OrderBy(user => user.LastName)
            .ThenBy(user => user.FirstName)
            .Select(user => new ChatContactResponse(user.Id, user.FirstName + " " + user.LastName, user.Role))
            .ToListAsync(cancellationToken);

        var subjectIds = await GetEligibleSubjectIdsAsync(userId.Value, role, cancellationToken);
        var groups = await _db.Subjects
            .Where(subject => subjectIds.Contains(subject.Id))
            .OrderBy(subject => subject.Code)
            .ThenBy(subject => subject.Section)
            .Select(subject => new ChatGroupResponse(
                subject.Id,
                subject.Code,
                subject.Name,
                subject.Section,
                _db.ChatConversations
                    .Where(conversation => conversation.Type == "Group" && conversation.SubjectId == subject.Id)
                    .Select(conversation => (int?)conversation.Id)
                    .FirstOrDefault()))
            .ToListAsync(cancellationToken);

        return Ok(new EligibleChatsResponse(contacts, groups));
    }

    /// <summary>Opens the unique direct conversation between the authenticated user and an eligible contact.</summary>
    [HttpPost("direct/{contactUserId:int}")]
    public async Task<IActionResult> OpenDirectConversation(int contactUserId, CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (contactUserId == userId.Value
            || !await _access.AreDirectChatParticipantsAsync(userId.Value, contactUserId, cancellationToken))
            return Forbid();

        var user1Id = Math.Min(userId.Value, contactUserId);
        var user2Id = Math.Max(userId.Value, contactUserId);

        await using var transaction = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken);
        var conversation = await _db.ChatConversations
            .Include(item => item.Subject)
            .Include(item => item.DirectUser1)
            .Include(item => item.DirectUser2)
            .SingleOrDefaultAsync(item =>
                item.Type == "Direct"
                && item.DirectUser1Id == user1Id
                && item.DirectUser2Id == user2Id,
                cancellationToken);
        var created = conversation is null;
        if (conversation is null)
        {
            conversation = new ChatConversation
            {
                Type = "Direct",
                DirectUser1Id = user1Id,
                DirectUser2Id = user2Id,
            };
            _db.ChatConversations.Add(conversation);
            await _db.SaveChangesAsync(cancellationToken);
            conversation.DirectUser1 = await _db.Users.SingleAsync(user => user.Id == user1Id, cancellationToken);
            conversation.DirectUser2 = await _db.Users.SingleAsync(user => user.Id == user2Id, cancellationToken);
        }

        await EnsureMemberStatesAsync(new[] { conversation.Id }, userId.Value, cancellationToken);
        await EnsureMemberStateForUserAsync(conversation.Id, contactUserId, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var response = (await BuildConversationResponsesAsync(new[] { conversation }, userId.Value, cancellationToken))[0];
        if (created)
        {
            var userGroups = new[] { userId.Value, contactUserId }
                .Select(ChatHub.GetUserGroupName)
                .ToArray();
            await _hub.Clients.Groups(userGroups)
                .SendAsync("conversation.created", response, cancellationToken);
            return CreatedAtAction(nameof(GetConversation), new { conversationId = conversation.Id }, response);
        }

        return Ok(response);
    }

    /// <summary>Opens the single approved-subject group conversation, creating it when needed.</summary>
    [HttpPost("groups/{subjectId:int}")]
    public async Task<IActionResult> OpenGroupConversation(int subjectId, CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessSubjectAsync(userId.Value, subjectId, cancellationToken))
            return Forbid();

        await using var transaction = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken);
        var conversation = await _db.ChatConversations
            .Include(item => item.Subject)
            .SingleOrDefaultAsync(item =>
                item.Type == "Group" && item.SubjectId == subjectId,
                cancellationToken);
        var created = conversation is null;
        if (conversation is null)
        {
            conversation = new ChatConversation
            {
                Type = "Group",
                SubjectId = subjectId,
            };
            _db.ChatConversations.Add(conversation);
            await _db.SaveChangesAsync(cancellationToken);
            conversation.Subject = await _db.Subjects.SingleAsync(subject => subject.Id == subjectId, cancellationToken);
        }

        var participantIds = await _access.GetSubjectParticipantIdsAsync(subjectId, cancellationToken);
        await EnsureMemberStateForUsersAsync(conversation.Id, participantIds, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        var response = (await BuildConversationResponsesAsync(new[] { conversation }, userId.Value, cancellationToken))[0];
        if (created)
        {
            await _hub.Clients.Groups(participantIds.Select(ChatHub.GetUserGroupName))
                .SendAsync("conversation.created", response, cancellationToken);
            return CreatedAtAction(nameof(GetConversation), new { conversationId = conversation.Id }, response);
        }

        return Ok(response);
    }

    /// <summary>Fetches a page of recent conversation messages in chronological order.</summary>
    [HttpGet("conversations/{conversationId:int}/messages")]
    public async Task<IActionResult> GetMessages(
        int conversationId,
        [FromQuery] int? beforeMessageId,
        [FromQuery] int take = 50,
        CancellationToken cancellationToken = default)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();

        await EnsureMemberStateForUserAsync(conversationId, userId.Value, cancellationToken);
        take = Math.Clamp(take, 1, 100);
        var query = _db.ChatMessages
            .AsNoTracking()
            .Where(message => message.ConversationId == conversationId);
        if (beforeMessageId.HasValue)
            query = query.Where(message => message.Id < beforeMessageId.Value);

        var messages = await query
            .OrderByDescending(message => message.Id)
            .Take(take)
            .Select(ToMessageResponse())
            .ToListAsync(cancellationToken);
        messages.Reverse();
        return Ok(messages);
    }

    /// <summary>Persists and broadcasts a text-only conversation message.</summary>
    [HttpPost("conversations/{conversationId:int}/messages")]
    public async Task<IActionResult> SendTextMessage(
        int conversationId,
        [FromBody] SendChatMessageRequest request,
        CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();

        var text = request.Text?.Trim();
        if (string.IsNullOrWhiteSpace(text))
            return BadRequest(new { message = "Enter message text or attach a file." });
        if (text.Length > MaxTextLength)
            return BadRequest(new { message = "Messages must be 4,000 characters or fewer." });

        var message = new ChatMessage
        {
            ConversationId = conversationId,
            SenderId = userId.Value,
            Text = text,
        };
        _db.ChatMessages.Add(message);
        var conversation = await _db.ChatConversations.SingleAsync(item => item.Id == conversationId, cancellationToken);
        conversation.UpdatedAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        var response = await GetMessageResponseAsync(message.Id, cancellationToken);
        await BroadcastMessageAsync(conversationId, response, cancellationToken);
        return Ok(response);
    }

    /// <summary>Persists and broadcasts a message with an optional text caption and one safe attachment.</summary>
    [HttpPost("conversations/{conversationId:int}/messages/attachments")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(10_616_832)]
    [RequestFormLimits(MultipartBodyLengthLimit = 10_616_832)]
    public async Task<IActionResult> SendAttachmentMessage(
        int conversationId,
        [FromForm] SendChatAttachmentRequest request,
        CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();
        if (request.File is null || request.File.Length == 0)
            return BadRequest(new { message = "Choose a non-empty attachment." });
        if (request.File.Length > MaxFileSize)
            return BadRequest(new { message = "Attachments must be 10 MB or smaller." });

        var originalName = Path.GetFileName(request.File.FileName.Replace('\\', '/'));
        var extension = Path.GetExtension(originalName).ToLowerInvariant();
        if (!SupportedFileTypes.TryGetValue(extension, out var contentType))
            return BadRequest(new { message = "Use an image, PDF, Office document, text file, or CSV attachment." });

        var fileName = SanitizeFileName(originalName);
        var content = new byte[checked((int)request.File.Length)];
        await using (var stream = request.File.OpenReadStream())
        {
            await stream.ReadExactlyAsync(content, cancellationToken);
        }
        if (!IsSafeFileContent(extension, contentType, request.File.ContentType, content))
            return BadRequest(new { message = "The attachment contents do not match its supported file type." });

        var text = request.Text?.Trim();
        if (text is { Length: > MaxTextLength })
            return BadRequest(new { message = "Messages must be 4,000 characters or fewer." });

        var message = new ChatMessage
        {
            ConversationId = conversationId,
            SenderId = userId.Value,
            Text = string.IsNullOrWhiteSpace(text) ? null : text,
            Attachments =
            {
                new ChatAttachment
                {
                    FileName = fileName,
                    ContentType = contentType,
                    FileSize = content.LongLength,
                    FileContent = content,
                },
            },
        };
        var conversation = await _db.ChatConversations.SingleAsync(item => item.Id == conversationId, cancellationToken);
        conversation.UpdatedAt = DateTimeOffset.UtcNow;
        _db.ChatMessages.Add(message);
        await _db.SaveChangesAsync(cancellationToken);

        var response = await GetMessageResponseAsync(message.Id, cancellationToken);
        await BroadcastMessageAsync(conversationId, response, cancellationToken);
        return Ok(response);
    }

    /// <summary>Marks a conversation read through the given message or its latest persisted message.</summary>
    [HttpPut("conversations/{conversationId:int}/read")]
    public async Task<IActionResult> MarkRead(
        int conversationId,
        [FromBody] MarkChatReadRequest? request,
        CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();

        var latestMessageId = await _db.ChatMessages
            .Where(message => message.ConversationId == conversationId)
            .MaxAsync(message => (int?)message.Id, cancellationToken);
        var messageId = request?.MessageId ?? latestMessageId;
        if (request?.MessageId is int requestedId
            && !await _db.ChatMessages.AnyAsync(message =>
                message.Id == requestedId && message.ConversationId == conversationId,
                cancellationToken))
            return BadRequest(new { message = "The selected message is not part of this conversation." });

        var member = await _db.ChatConversationMembers
            .SingleOrDefaultAsync(item =>
                item.ConversationId == conversationId && item.UserId == userId.Value,
                cancellationToken);
        if (member is null)
        {
            member = new ChatConversationMember { ConversationId = conversationId, UserId = userId.Value };
            _db.ChatConversationMembers.Add(member);
        }

        if (messageId.HasValue
            && (!member.LastReadMessageId.HasValue || messageId.Value > member.LastReadMessageId.Value))
            member.LastReadMessageId = messageId;
        member.LastReadAt = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        var response = new ChatReadResponse(
            conversationId,
            userId.Value,
            member.LastReadMessageId,
            member.LastReadAt.Value);
        var recipientGroups = (await _access.GetParticipantIdsAsync(conversationId, cancellationToken))
            .Where(id => id != userId.Value)
            .Select(ChatHub.GetUserGroupName)
            .ToArray();
        if (recipientGroups.Length > 0)
            await _hub.Clients.Groups(recipientGroups).SendAsync("conversation.read", response, cancellationToken);
        return Ok(response);
    }

    /// <summary>Downloads an attachment only after checking current conversation eligibility.</summary>
    [HttpGet("conversations/{conversationId:int}/messages/{messageId:int}/attachments/{attachmentId:int}")]
    public async Task<IActionResult> DownloadAttachment(
        int conversationId,
        int messageId,
        int attachmentId,
        CancellationToken cancellationToken)
    {
        var userId = await GetCurrentUserIdAsync(cancellationToken);
        if (!userId.HasValue) return Forbid();
        if (!await _access.CanAccessConversationAsync(userId.Value, conversationId, cancellationToken))
            return Forbid();

        var attachment = await _db.ChatAttachments
            .AsNoTracking()
            .Where(item =>
                item.Id == attachmentId
                && item.MessageId == messageId
                && item.Message.ConversationId == conversationId)
            .Select(item => new { item.FileContent, item.ContentType, item.FileName })
            .SingleOrDefaultAsync(cancellationToken);
        if (attachment is null) return NotFound(new { message = "Attachment not found." });

        return File(attachment.FileContent, attachment.ContentType, attachment.FileName);
    }

    private async Task<int?> GetCurrentUserIdAsync(CancellationToken cancellationToken) =>
        await _access.GetActiveUserIdAsync(User, cancellationToken);

    private Task<List<int>> GetEligibleSubjectIdsAsync(
        int userId,
        string role,
        CancellationToken cancellationToken)
    {
        if (role == "Admin")
            return Task.FromResult(new List<int>());

        return role == "Faculty"
            ? _db.Subjects
                .Where(subject => subject.FacultyId == userId && subject.Status == "Approved")
                .Select(subject => subject.Id)
                .ToListAsync(cancellationToken)
            : _db.SubjectEnrollments
                .Where(enrollment => enrollment.StudentId == userId && enrollment.Subject.Status == "Approved")
                .Select(enrollment => enrollment.SubjectId)
                .ToListAsync(cancellationToken);
    }

    private async Task<List<int>> GetEligibleContactIdsAsync(
        int userId,
        string role,
        CancellationToken cancellationToken)
    {
        if (role == "Admin")
        {
            return await _db.Users
                .Where(user => user.Id != userId && user.IsActive)
                .Select(user => user.Id)
                .ToListAsync(cancellationToken);
        }

        var academicContactIds = role == "Faculty"
            ? await _db.SubjectEnrollments
                .Where(enrollment =>
                    enrollment.Subject.FacultyId == userId
                    && enrollment.Subject.Status == "Approved"
                    && enrollment.Student.IsActive
                    && enrollment.Student.Role == "Student")
                .Select(enrollment => enrollment.StudentId)
                .Distinct()
                .ToListAsync(cancellationToken)
            : await _db.SubjectEnrollments
                .Where(enrollment =>
                    enrollment.StudentId == userId
                    && enrollment.Subject.Status == "Approved"
                    && enrollment.Subject.Faculty.IsActive
                    && enrollment.Subject.Faculty.Role == "Faculty")
                .Select(enrollment => enrollment.Subject.FacultyId)
                .Distinct()
                .ToListAsync(cancellationToken);
        var adminContactIds = await _db.Users
            .Where(user => user.Role == "Admin" && user.IsActive)
            .Select(user => user.Id)
            .ToListAsync(cancellationToken);

        return academicContactIds.Concat(adminContactIds).Distinct().ToList();
    }

    private async Task EnsureMemberStatesAsync(
        IEnumerable<int> conversationIds,
        int userId,
        CancellationToken cancellationToken)
    {
        var ids = conversationIds.Distinct().ToArray();
        if (ids.Length == 0) return;

        var existing = await _db.ChatConversationMembers
            .Where(member => ids.Contains(member.ConversationId) && member.UserId == userId)
            .Select(member => member.ConversationId)
            .ToListAsync(cancellationToken);
        var existingIds = existing.ToHashSet();
        var additions = ids
            .Where(id => !existingIds.Contains(id))
            .Select(id => new ChatConversationMember { ConversationId = id, UserId = userId })
            .ToArray();
        if (additions.Length == 0) return;
        _db.ChatConversationMembers.AddRange(additions);
        await _db.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureMemberStateForUsersAsync(
        int conversationId,
        IEnumerable<int> userIds,
        CancellationToken cancellationToken)
    {
        var ids = userIds.Distinct().ToArray();
        var existing = await _db.ChatConversationMembers
            .Where(member => member.ConversationId == conversationId && ids.Contains(member.UserId))
            .Select(member => member.UserId)
            .ToListAsync(cancellationToken);
        var existingIds = existing.ToHashSet();
        var additions = ids
            .Where(id => !existingIds.Contains(id))
            .Select(id => new ChatConversationMember { ConversationId = conversationId, UserId = id })
            .ToArray();
        if (additions.Length == 0) return;
        _db.ChatConversationMembers.AddRange(additions);
        await _db.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureMemberStateForUserAsync(
        int conversationId,
        int userId,
        CancellationToken cancellationToken)
    {
        if (await _db.ChatConversationMembers.AnyAsync(member =>
                member.ConversationId == conversationId && member.UserId == userId,
                cancellationToken))
            return;

        _db.ChatConversationMembers.Add(new ChatConversationMember
        {
            ConversationId = conversationId,
            UserId = userId,
        });
        await _db.SaveChangesAsync(cancellationToken);
    }

    private async Task<IReadOnlyList<ChatConversationResponse>> BuildConversationResponsesAsync(
        IEnumerable<ChatConversation> source,
        int userId,
        CancellationToken cancellationToken)
    {
        var conversations = source.ToList();
        var ids = conversations.Select(item => item.Id).ToArray();
        if (ids.Length == 0)
            return Array.Empty<ChatConversationResponse>();

        var latestIds = _db.ChatMessages
            .Where(message => ids.Contains(message.ConversationId))
            .GroupBy(message => message.ConversationId)
            .Select(group => group.Max(message => message.Id));
        var lastMessages = await _db.ChatMessages
            .AsNoTracking()
            .Where(message => latestIds.Contains(message.Id))
            .Select(ToMessageResponse())
            .ToDictionaryAsync(message => message.ConversationId, cancellationToken);

        var unreadCounts = await (
            from member in _db.ChatConversationMembers
            join message in _db.ChatMessages on member.ConversationId equals message.ConversationId
            where member.UserId == userId
                && ids.Contains(member.ConversationId)
                && message.SenderId != userId
                && (!member.LastReadMessageId.HasValue || message.Id > member.LastReadMessageId.Value)
            group message by member.ConversationId into unread
            select new { ConversationId = unread.Key, Count = unread.Count() })
            .ToDictionaryAsync(item => item.ConversationId, item => item.Count, cancellationToken);

        return conversations.Select(conversation =>
        {
            var contact = conversation.Type == "Direct"
                ? (conversation.DirectUser1Id == userId ? conversation.DirectUser2 : conversation.DirectUser1)
                : null;
            var title = conversation.Type == "Group"
                ? $"{conversation.Subject?.Code} · {conversation.Subject?.Section}"
                : $"{contact?.FirstName} {contact?.LastName}".Trim();
            return new ChatConversationResponse(
                conversation.Id,
                conversation.Type,
                conversation.SubjectId,
                title,
                contact is null ? null : new ChatContactResponse(
                    contact.Id,
                    $"{contact.FirstName} {contact.LastName}".Trim(),
                    contact.Role),
                lastMessages.GetValueOrDefault(conversation.Id),
                unreadCounts.GetValueOrDefault(conversation.Id),
                conversation.UpdatedAt);
        }).ToArray();
    }

    private static System.Linq.Expressions.Expression<Func<ChatMessage, ChatMessageResponse>> ToMessageResponse() =>
        message => new ChatMessageResponse(
            message.Id,
            message.ConversationId,
            message.SenderId,
            message.Sender.FirstName + " " + message.Sender.LastName,
            message.Text,
            message.SentAt,
            message.Attachments
                .Select(attachment => new ChatAttachmentResponse(
                    attachment.Id,
                    attachment.FileName,
                    attachment.ContentType,
                    attachment.FileSize,
                    $"/api/chat/conversations/{message.ConversationId}/messages/{message.Id}/attachments/{attachment.Id}"))
                .ToList());

    private async Task<ChatMessageResponse> GetMessageResponseAsync(int messageId, CancellationToken cancellationToken) =>
        await _db.ChatMessages
            .AsNoTracking()
            .Where(message => message.Id == messageId)
            .Select(ToMessageResponse())
            .SingleAsync(cancellationToken);

    private async Task BroadcastMessageAsync(
        int conversationId,
        ChatMessageResponse response,
        CancellationToken cancellationToken)
    {
        var participantIds = await _access.GetParticipantIdsAsync(conversationId, cancellationToken);
        var recipientGroups = participantIds.Select(ChatHub.GetUserGroupName).ToArray();
        if (recipientGroups.Length > 0)
            await _hub.Clients.Groups(recipientGroups).SendAsync("message.created", response, cancellationToken);
    }

    private static string SanitizeFileName(string originalName)
    {
        var safeName = new string(originalName
            .Select(character => char.IsControl(character) || character is '<' or '>' or ':' or '"' or '|' or '?' or '*'
                ? '_'
                : character)
            .ToArray())
            .Trim();
        if (string.IsNullOrWhiteSpace(safeName))
            safeName = "attachment";
        return safeName.Length <= 255 ? safeName : safeName[^255..];
    }

    private static bool IsSafeFileContent(
        string extension,
        string expectedContentType,
        string? declaredContentType,
        byte[] content)
    {
        if (!string.IsNullOrWhiteSpace(declaredContentType)
            && !declaredContentType.Equals(expectedContentType, StringComparison.OrdinalIgnoreCase)
            && !declaredContentType.Equals("application/octet-stream", StringComparison.OrdinalIgnoreCase))
            return false;

        var header = content.AsSpan(0, Math.Min(content.Length, 12));
        var read = header.Length;
        return extension switch
        {
            ".png" => read >= 8 && header[..8].SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
            ".jpg" or ".jpeg" => read >= 3 && header[0] == 0xff && header[1] == 0xd8 && header[2] == 0xff,
            ".gif" => read >= 6 && (Encoding.ASCII.GetString(header[..6]) is "GIF87a" or "GIF89a"),
            ".webp" => read >= 12
                && Encoding.ASCII.GetString(header[..4]) == "RIFF"
                && Encoding.ASCII.GetString(header[8..12]) == "WEBP",
            ".pdf" => read >= 5 && Encoding.ASCII.GetString(header[..5]) == "%PDF-",
            ".doc" or ".xls" or ".ppt" => read >= 8
                && header[..8].SequenceEqual(new byte[] { 0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1 }),
            ".docx" or ".xlsx" or ".pptx" => read >= 4
                && header[0] == 0x50 && header[1] == 0x4b && header[2] is 0x03 or 0x05 or 0x07
                && header[3] is 0x04 or 0x06 or 0x08
                && HasExpectedOpenXmlContent(extension, content),
            ".txt" or ".csv" => IsValidUtf8Text(content),
            _ => false,
        };
    }

    private static bool HasExpectedOpenXmlContent(string extension, byte[] content)
    {
        try
        {
            using var stream = new MemoryStream(content, writable: false);
            using var archive = new ZipArchive(stream, ZipArchiveMode.Read);
            var expectedDocument = extension switch
            {
                ".docx" => "word/document.xml",
                ".xlsx" => "xl/workbook.xml",
                ".pptx" => "ppt/presentation.xml",
                _ => string.Empty,
            };
            return archive.GetEntry("[Content_Types].xml") is not null
                && archive.GetEntry(expectedDocument) is not null;
        }
        catch (InvalidDataException)
        {
            return false;
        }
    }

    private static bool IsValidUtf8Text(byte[] content)
    {
        try
        {
            return !new UTF8Encoding(false, true).GetString(content).Contains('\0');
        }
        catch (DecoderFallbackException)
        {
            return false;
        }
    }
}

