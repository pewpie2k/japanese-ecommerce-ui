import apiClient from "./api.js";

// Helper: try multiple endpoint variants until one succeeds
async function tryEndpoints(endpoints, method = "get", data = null, config = {}) {
  let lastErr = null;
  for (const ep of endpoints) {
    try {
      if (method === "get") return await apiClient.get(ep, config);
      if (method === "post") return await apiClient.post(ep, data, config);
      if (method === "put") return await apiClient.put(ep, data, config);
      if (method === "delete") return await apiClient.delete(ep, config);
    } catch (err) {
      lastErr = err;
      // If 404 try next variant, otherwise rethrow (for auth errors etc.)
      if (err.message && err.message.includes("404")) {
        console.debug(`Endpoint ${ep} returned 404, trying next variant`);
        continue;
      }
      throw err;
    }
  }
  if (lastErr) throw lastErr;
  throw new Error("No endpoints provided");
}

/**
 * chatService - wrapper around chat-related REST endpoints
 * Uses the existing `apiClient` (default export from `src/services/api.js`).
 */

export const chatService = {
  // Luôn trả về một đoạn chat duy nhất cho mỗi khách hàng (không theo product)
  async getMyConversation() {
    // Backend cần đảm bảo chỉ tạo 1 conversation cho mỗi customer
    // Nếu backend chưa đúng, chỉ truyền thông tin customer
    return await this.createConversation({});
  },

  // Create a new conversation (payload: { productId, customerName, customerEmail })
  async createConversation(payload) {
    // Prefer singular /chat/conversation as implemented in backend
    const endpoints = ["/chat/conversation", "/chat/conversations", "/chat/conversations/create"];
    return await tryEndpoints(endpoints, "post", payload);
  },

  // List messages for a conversation
  async getMessages(conversationId, page = 1, pageSize = 50) {
    // Backend exposes GET /api/chat/conversation/{id}/messages
    const endpoints = [
      `/chat/conversation/${conversationId}/messages`,
      `/chat/conversations/${conversationId}/messages`,
      `/chat/messages/${conversationId}`,
    ];
    return await tryEndpoints(endpoints, "get", null, { params: { page, pageSize } });
  },

  // Send a message via REST (fallback or persistence)
  async postMessage(conversationId, body) {
    // NOTE: backend currently exposes saving messages via SignalR SendMessage.
    // There is no dedicated POST messages endpoint in the controller. Keep fallback attempts
    // but prefer the singular path if a custom endpoint is added later.
    const endpoints = [
      `/chat/conversation/${conversationId}/messages`,
      `/chat/conversations/${conversationId}/messages`,
      `/chat/messages/${conversationId}`,
    ];
    return await tryEndpoints(endpoints, "post", body);
  },

  // Admin: list conversations
  async listAdminConversations(page = 1, pageSize = 20) {
    // Backend exposes GET /api/chat/admin/conversations for admins
    const endpoints = ["/chat/admin/conversations", "/chat/conversations/admin", "/chat/conversations"];
    return await tryEndpoints(endpoints, "get", null, { params: { page, pageSize } });
  },

  // Admin: get messages for a conversation
  async getAdminConversationMessages(conversationId, page = 1, pageSize = 50) {
    return await this.getMessages(conversationId, page, pageSize);
  }
};

export default chatService;
