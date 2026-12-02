namespace acapp_api.Models;

public class UserActivityEvent
{
    public int Id { get; set; }
    public int ActorUserId { get; set; }
    public string ActorUsername { get; set; } = string.Empty;
    public string ActorRole { get; set; } = string.Empty;
    public int TargetUserId { get; set; }
    public string TargetUsername { get; set; } = string.Empty;
    public string TargetRole { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string Details { get; set; } = string.Empty;
    public DateTime OccurredAtUtc { get; set; } = DateTime.UtcNow;
}
