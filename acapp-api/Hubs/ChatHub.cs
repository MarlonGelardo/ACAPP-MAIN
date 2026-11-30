using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using acapp_api.Services;

namespace acapp_api.Hubs;

[Authorize(Roles = "Student,Faculty,Admin")]
public sealed class ChatHub : Hub
{
    private const string UserGroupPrefix = "chat-user:";
    private readonly IChatAccessService _access;

    public ChatHub(IChatAccessService access)
    {
        _access = access;
    }

    public override async Task OnConnectedAsync()
    {
        var userId = await _access.GetActiveUserIdAsync(Context.User!, Context.ConnectionAborted);
        if (!userId.HasValue)
        {
            Context.Abort();
            return;
        }

        await base.OnConnectedAsync();
        await Groups.AddToGroupAsync(Context.ConnectionId, GetUserGroupName(userId.Value), Context.ConnectionAborted);
    }

    public static string GetUserGroupName(int userId) => $"{UserGroupPrefix}{userId}";
}
