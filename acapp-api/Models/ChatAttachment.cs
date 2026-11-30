namespace acapp_api.Models;

public class ChatAttachment
{
    public int Id { get; set; }
    public int MessageId { get; set; }
    public ChatMessage Message { get; set; } = null!;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public byte[] FileContent { get; set; } = Array.Empty<byte>();
}
