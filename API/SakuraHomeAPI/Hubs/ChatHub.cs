using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using SakuraHomeAPI.Services.Chat;
using System.Security.Claims;
using System.Text.RegularExpressions;

namespace SakuraHomeAPI.Hubs
{
    [AllowAnonymous]
    public class ChatHub : Hub
    {
        private readonly IChatService _chatService;
        private readonly ILogger<ChatHub> _logger;

        public ChatHub(IChatService chatService, ILogger<ChatHub> logger)
        {
            _chatService = chatService;
            _logger = logger;
        }

        public override async Task OnConnectedAsync()
        {
            var role = Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "Customer";
            if (role == "Admin" || role == "Staff" || role == "SuperAdmin")
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, "admins");
            }
            await base.OnConnectedAsync();
        }

        public async Task JoinConversation(long conversationId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"conversation_{conversationId}");
        }

        public async Task LeaveConversation(long conversationId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"conversation_{conversationId}");
        }

        public async Task SendMessage(long conversationId, string content, string messageType = "text")
        {
            // Lấy thông tin user từ token
            string? userIdStr = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            Guid? userId = null;
            if (!string.IsNullOrEmpty(userIdStr) && Guid.TryParse(userIdStr, out var guid)) userId = guid;

            string senderName = Context.User?.Identity?.Name ?? "Unknown";
            string role = Context.User?.FindFirst(ClaimTypes.Role)?.Value ?? "Customer";

            // Lưu message
            var saved = await _chatService.AddMessageAsync(conversationId, userId, senderName, role, content, messageType);

            // Broadcast đến group conversation
            await Clients.Group($"conversation_{conversationId}").SendAsync("ReceiveMessage", new
            {
                id = saved.Id,
                conversationId = conversationId,
                senderUserId = saved.SenderUserId,
                senderName = saved.SenderName,
                role = saved.Role,
                content = saved.Content,
                messageType = saved.MessageType,
                sentAt = saved.SentAt
            });

            // Thông báo admin nếu cần (NewConversation)
            await Clients.Group("admins").SendAsync("NewConversation", new
            {
                conversationId = conversationId,
                customerName = saved.SenderName,
                preview = saved.Content,
                createdAt = saved.SentAt
            });
        }
    }
}
