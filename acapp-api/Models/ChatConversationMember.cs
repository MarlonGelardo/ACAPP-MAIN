namespace acapp_api.Models;

public class ChatConversationMember
{
    public int Id { get; set; }
    public int ConversationId { get; set; }
    public ChatConversation Conversation { get; set; } = null!;
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public int? LastReadMessageId { get; set; }
    public DateTimeOffset? LastReadAt { get; set; }
}
