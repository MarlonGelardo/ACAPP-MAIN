namespace dotnet8_acapp_api.DTOs.Outcoming;

/// <summary>Basic identity details for a user eligible to chat.</summary>
public sealed record ChatContactResponse(int Id, string DisplayName, string Role);

/// <summary>An approved class group the current user may join.</summary>
public sealed record ChatGroupResponse(int SubjectId, string SubjectCode, string SubjectName, string Section, int? ConversationId);

/// <summary>Eligible direct contacts and class groups for the current user.</summary>
public sealed record EligibleChatsResponse(
    IReadOnlyList<ChatContactResponse> Contacts,
    IReadOnlyList<ChatGroupResponse> Groups);

/// <summary>Non-sensitive metadata for a chat attachment.</summary>
public sealed record ChatAttachmentResponse(int Id, string FileName, string ContentType, long FileSize, string DownloadUrl);

/// <summary>A persisted message and its attachment metadata.</summary>
public sealed record ChatMessageResponse(
    int Id,
    int ConversationId,
    int SenderId,
    string SenderName,
    string? Text,
    DateTimeOffset SentAt,
    IReadOnlyList<ChatAttachmentResponse> Attachments);

/// <summary>A conversation visible to the authenticated user.</summary>
public sealed record ChatConversationResponse(
    int Id,
    string Type,
    int? SubjectId,
    string Title,
    ChatContactResponse? Contact,
    ChatMessageResponse? LastMessage,
    int UnreadCount,
    DateTimeOffset UpdatedAt,
    IReadOnlyList<ChatMemberReadStateResponse> OtherMembersReadStates,
    int? CurrentUserLastReadMessageId);

public sealed record ChatMemberReadStateResponse(int UserId, int? LastReadMessageId);

/// <summary>Read-state update published to authorized conversation participants.</summary>
public sealed record ChatReadResponse(int ConversationId, int UserId, int? LastReadMessageId, DateTimeOffset ReadAt);
