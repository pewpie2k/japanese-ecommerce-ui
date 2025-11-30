using SakuraHomeAPI.Data;
using SakuraHomeAPI.Models.Chat;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;


namespace SakuraHomeAPI.Services.Chat
{
    public class ChatService : IChatService
    {
        private readonly ApplicationDbContext _db;
        public ChatService(ApplicationDbContext db) { _db = db; }

        public async Task<Conversation> CreateConversationAsync(Guid? customerId, string name, string email, string? productId = null)
        {
            Conversation conv = new Conversation
            {
                CustomerId = customerId,
                CustomerName = name,
                CustomerEmail = email,
                ProductId = productId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                Status = "Open"
            };

            _db.Conversations.Add(conv);

            for (int attempt = 0; attempt < 3; attempt++)
            {
                try
                {
                    await _db.SaveChangesAsync();
                    return conv;
                }
                catch (Microsoft.EntityFrameworkCore.DbUpdateException ex)
                {
                    if (ex.InnerException is Microsoft.Data.SqlClient.SqlException sqlEx &&
                        (sqlEx.Number == 2627 || sqlEx.Number == 2601))
                    {
                        // Unique key violation — another request inserted the row concurrently
                        Conversation? existing;
                        if (productId != null)
                            existing = await _db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId && c.ProductId == productId);
                        else
                            existing = await _db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId);

                        if (existing != null) return existing;

                        await Task.Delay(50);
                        continue;
                    }

                    throw;
                }
            }

            var fallback = productId != null
                ? await _db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId && c.ProductId == productId)
                : await _db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId);

            if (fallback != null) return fallback;

            throw new InvalidOperationException("Failed to create conversation and no existing conversation was found.");
        }

        public async Task<Message> AddMessageAsync(long conversationId, Guid? senderUserId, string senderName, string role, string content, string messageType = "text")
        {
            var msg = new Message
            {
                ConversationId = conversationId,
                SenderUserId = senderUserId,
                SenderName = senderName,
                Role = role,
                Content = content,
                MessageType = messageType,
                SentAt = DateTime.UtcNow,
                IsRead = false
            };
            _db.Messages.Add(msg);
            var conv = await _db.Conversations.FindAsync(conversationId);
            if (conv != null)
            {
                conv.UpdatedAt = DateTime.UtcNow;
            }
            await _db.SaveChangesAsync();
            return msg;
        }

        public async Task<IEnumerable<Message>> GetMessagesAsync(long conversationId, int page = 1, int pageSize = 100)
        {
            return await _db.Messages
                .Where(m => m.ConversationId == conversationId)
                .OrderBy(m => m.SentAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<IEnumerable<Conversation>> GetConversationsAsync(int page = 1, int pageSize = 50)
        {
            return await _db.Conversations
                .OrderByDescending(c => c.UpdatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<Conversation?> GetConversationByProductAsync(string productId, Guid? customerId)
        {
            if (customerId == null) return null;
            return await _db.Conversations.FirstOrDefaultAsync(c => c.ProductId == productId && c.CustomerId == customerId);
        }
        // Thêm hàm lấy conversation theo customerId (không theo product)
        public async Task<Conversation?> GetConversationByCustomerAsync(Guid? customerId)
        {
            if (customerId == null) return null;
            return await _db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId);
        }
    }
}
