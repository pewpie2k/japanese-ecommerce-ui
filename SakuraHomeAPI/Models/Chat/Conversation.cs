using System;
using System.Collections.Generic;

namespace SakuraHomeAPI.Models.Chat
{
    public class Conversation
    {
        public long Id { get; set; }
        public Guid? CustomerId { get; set; } // GUID lưu user id từ identity (null nếu guest, nhưng bạn yêu cầu login nên thường có)
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string? ProductId { get; set; } // optional: id product liên quan
        public string Status { get; set; } = "Open"; // Open/Closed
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}
