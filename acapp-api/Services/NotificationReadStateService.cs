using acapp_api.Data;
using acapp_api.Models;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Services;

public sealed class NotificationReadStateService(AppDbContext db) : INotificationReadStateService
{
    public async Task<NotificationReadStatesResponse> GetReadNotificationIdsAsync(
        int userId,
        CancellationToken cancellationToken)
    {
        var notificationIds = await db.NotificationReadStates
            .AsNoTracking()
            .Where(state => state.UserId == userId)
            .Select(state => state.NotificationId)
            .ToListAsync(cancellationToken);

        return new NotificationReadStatesResponse(notificationIds);
    }

    public async Task MarkReadAsync(
        int userId,
        IReadOnlyCollection<string> notificationIds,
        CancellationToken cancellationToken)
    {
        var requestedIds = notificationIds.Distinct(StringComparer.Ordinal).ToArray();
        var existingIds = await db.NotificationReadStates
            .Where(state => state.UserId == userId && requestedIds.Contains(state.NotificationId))
            .Select(state => state.NotificationId)
            .ToListAsync(cancellationToken);
        var existingSet = existingIds.ToHashSet(StringComparer.Ordinal);

        foreach (var notificationId in requestedIds)
        {
            if (existingSet.Contains(notificationId))
                continue;

            db.NotificationReadStates.Add(new NotificationReadState
            {
                UserId = userId,
                NotificationId = notificationId,
                ReadAt = DateTimeOffset.UtcNow,
            });
        }

        if (requestedIds.Length > existingIds.Count)
            await db.SaveChangesAsync(cancellationToken);
    }
}
