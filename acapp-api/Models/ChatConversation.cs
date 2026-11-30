namespace acapp_api.Models;

public class ChatConversation
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public int? SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int? DirectUser1Id { get; set; }
    public User? DirectUser1 { get; set; }
    public int? DirectUser2Id { get; set; }
    public User? DirectUser2 { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public ICollection<ChatConversationMember> Members { get; set; } = new List<ChatConversationMember>();
    public ICollection<ChatMessage> Messages { get; set; } = new List<ChatMessage>();
}
