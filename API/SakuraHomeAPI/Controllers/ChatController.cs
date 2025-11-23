using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SakuraHomeAPI.Services.Chat;
using System.Security.Claims;
using System;

namespace SakuraHomeAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
            [HttpGet("conversation/by-customer/{customerId}")]
            [Authorize(Roles = "Admin,Staff,SuperAdmin")]
            public async Task<IActionResult> GetConversationByCustomer(Guid customerId)
            {
                var conv = await _chatService.GetConversationByCustomerAsync(customerId);
                if (conv == null) return NotFound();
                return Ok(conv);
            }
    {
        private readonly IChatService _chatService;

        public ChatController(IChatService chatService) { _chatService = chatService; }

        [HttpPost("conversation")]
        [Authorize]
        public async Task<IActionResult> CreateOrGetConversation([FromBody] CreateConversationRequest req)
        {
            Guid? customerId = null;
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(idClaim) && Guid.TryParse(idClaim, out var g)) customerId = g;
            // Luôn tìm hoặc tạo một conversation duy nhất cho mỗi customer
            var exist = await _chatService.GetConversationByCustomerAsync(customerId);
            if (exist != null) return Ok(exist);

            var conv = await _chatService.CreateConversationAsync(customerId, req.CustomerName ?? User.Identity?.Name ?? "", req.CustomerEmail ?? "");
            return Ok(conv);
        }

        [HttpGet("conversation/{id}/messages")]
        [Authorize]
        public async Task<IActionResult> GetMessages(long id, int page = 1, int pageSize = 100)
        {
            var list = await _chatService.GetMessagesAsync(id, page, pageSize);
            return Ok(list);
        }

        [HttpGet("admin/conversations")]
        [Authorize(Roles = "Admin,Staff,SuperAdmin")]
        public async Task<IActionResult> GetConversations(int page = 1, int pageSize = 50)
        {
            var list = await _chatService.GetConversationsAsync(page, pageSize);
            return Ok(list);
        }
    }

    public class CreateConversationRequest
    {
        public string? ProductId { get; set; }
        public string? CustomerName { get; set; }
        public string? CustomerEmail { get; set; }
    }
}
