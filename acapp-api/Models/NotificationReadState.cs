namespace acapp_api.Models;

public sealed class NotificationReadState
{
    public int UserId { get; set; }
    public string NotificationId { get; set; } = string.Empty;
    public DateTimeOffset ReadAt { get; set; }
}
