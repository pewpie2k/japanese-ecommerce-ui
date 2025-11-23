using System;
namespace SakuraHomeAPI.Models.Chat
{
    public class Message
    {
        public long Id { get; set; }
        public long ConversationId { get; set; }
        public Conversation Conversation { get; set; } = null!;

        public Guid? SenderUserId { get; set; } // Guid của user (customer hoặc staff)
        public string SenderName { get; set; } = string.Empty;
        public string Role { get; set; } = "Customer"; // Customer | Staff | System
        public string Content { get; set; } = string.Empty;
        public string MessageType { get; set; } = "text"; // text | product_link | system
        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;
    }
}
