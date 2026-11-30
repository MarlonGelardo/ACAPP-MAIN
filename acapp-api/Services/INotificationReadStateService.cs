using dotnet8_acapp_api.DTOs.Outcoming;

namespace acapp_api.Services;

public interface INotificationReadStateService
{
    Task<NotificationReadStatesResponse> GetReadNotificationIdsAsync(
        int userId,
        CancellationToken cancellationToken);

    Task MarkReadAsync(
        int userId,
        IReadOnlyCollection<string> notificationIds,
        CancellationToken cancellationToken);
}
