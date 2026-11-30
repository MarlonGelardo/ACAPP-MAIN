using System.Security.Claims;

namespace acapp_api.Services;

public interface IChatAccessService
{
    Task<int?> GetActiveUserIdAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
    Task<bool> CanAccessSubjectAsync(int userId, int subjectId, CancellationToken cancellationToken);
    Task<bool> AreDirectChatParticipantsAsync(int firstUserId, int secondUserId, CancellationToken cancellationToken);
    Task<bool> CanAccessConversationAsync(int userId, int conversationId, CancellationToken cancellationToken);
    Task<IReadOnlyList<int>> GetParticipantIdsAsync(int conversationId, CancellationToken cancellationToken);
    Task<IReadOnlyList<int>> GetSubjectParticipantIdsAsync(int subjectId, CancellationToken cancellationToken);
}
