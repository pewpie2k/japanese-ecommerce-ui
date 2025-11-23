using SakuraHomeAPI.Models.Chat;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SakuraHomeAPI.Services.Chat
{
    public interface IChatService
    {
        Task<Conversation> CreateConversationAsync(Guid? customerId, string name, string email, string? productId = null);
        Task<Message> AddMessageAsync(long conversationId, Guid? senderUserId, string senderName, string role, string content, string messageType = "text");
        Task<IEnumerable<Message>> GetMessagesAsync(long conversationId, int page = 1, int pageSize = 100);
        Task<IEnumerable<Conversation>> GetConversationsAsync(int page = 1, int pageSize = 50);
        Task<Conversation?> GetConversationByProductAsync(string productId, Guid? customerId);
        Task<Conversation?> GetConversationByCustomerAsync(Guid? customerId);
    }
}
