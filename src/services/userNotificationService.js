import apiClient from "./api";

/**
 * ==========================================
 * USER NOTIFICATION SERVICE
 * ==========================================
 * Service để quản lý thông báo người dùng
 * Endpoints: /api/Notification
 *
 * 🔥 Can use custom API client for different user types
 */

/**
 * Create notification service with custom API client
 * @param {Object} customApiClient - Optional custom axios instance
 * @returns {Object} Notification service methods
 */
export const createNotificationService = (customApiClient = apiClient) => ({
  /**
   * Lấy danh sách thông báo của user
   * GET /api/Notification
   * @param {Object} params - Query parameters
   * @param {number} params.page - Trang hiện tại (default: 1)
   * @param {number} params.pageSize - Số lượng items mỗi trang (default: 20)
   * @param {boolean} params.unreadOnly - Chỉ lấy thông báo chưa đọc (default: false)
   * @param {number} params.type - Loại thông báo (1=Order, 2=System, 3=Promotion, 4=Account)
   * @returns {Promise} Response với danh sách thông báo
   */
  getNotifications: async (params = {}) => {
    try {
      const {
        page = 1,
        pageSize = 20,
        unreadOnly = false,
        type = null,
      } = params;

      console.log("📨 Fetching user notifications:", params);

      let endpoint = `/Notification?page=${page}&pageSize=${pageSize}`;

      if (unreadOnly) {
        endpoint += `&unreadOnly=true`;
      }

      if (type !== null && type !== undefined) {
        endpoint += `&type=${type}`;
      }

      const response = await customApiClient.get(endpoint);

      console.log("✅ Notifications fetched:", response);
      return response;
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
      throw error;
    }
  },

  /**
   * Lấy số lượng thông báo chưa đọc
   * GET /api/Notification/unread-count
   * @returns {Promise<number>} Số lượng thông báo chưa đọc
   */
  getUnreadCount: async () => {
    try {
      console.log("📊 Fetching unread notification count");

      const response = await customApiClient.get("/Notification/unread-count");

      console.log("✅ Unread count:", response);
      return response.data || response.count || 0;
    } catch (error) {
      console.error("❌ Error fetching unread count:", error);
      // Return 0 on error instead of throwing
      return 0;
    }
  },

  /**
   * Đánh dấu một thông báo là đã đọc
   * PATCH /api/Notification/{id}/read
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response
   */
  markAsRead: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("✅ Marking notification as read:", notificationId);

      const response = await customApiClient.patch(
        `/Notification/${notificationId}/read`
      );

      console.log("✅ Notification marked as read:", response);
      return response;
    } catch (error) {
      console.error("❌ Error marking notification as read:", error);

      if (error.response?.status === 404) {
        throw new Error("Không tìm thấy thông báo");
      }

      throw error;
    }
  },

  /**
   * Đánh dấu tất cả thông báo là đã đọc
   * PATCH /api/Notification/mark-all-read
   * @returns {Promise} Response
   */
  markAllAsRead: async () => {
    try {
      console.log("✅ Marking all notifications as read");

      const response = await customApiClient.patch(
        "/Notification/mark-all-read"
      );

      console.log("✅ All notifications marked as read:", response);
      return response;
    } catch (error) {
      console.error("❌ Error marking all notifications as read:", error);
      throw error;
    }
  },

  /**
   * Xóa một thông báo
   * DELETE /api/Notification/{id}
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response
   */
  deleteNotification: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("🗑️ Deleting notification:", notificationId);

      const response = await customApiClient.delete(
        `/Notification/${notificationId}`
      );

      console.log("✅ Notification deleted:", response);
      return response;
    } catch (error) {
      console.error("❌ Error deleting notification:", error);

      if (error.response?.status === 404) {
        throw new Error("Không tìm thấy thông báo");
      }

      throw error;
    }
  },

  /**
   * Xóa tất cả thông báo đã đọc
   * DELETE /api/Notification/read (Not implemented in backend yet)
   * @returns {Promise} Response
   */
  deleteAllRead: async () => {
    try {
      console.log("🗑️ Deleting all read notifications");

      const response = await customApiClient.delete("/Notification/read");

      console.log("✅ All read notifications deleted:", response);
      return response;
    } catch (error) {
      console.error("❌ Error deleting read notifications:", error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một thông báo
   * GET /api/Notification/{id}
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response với chi tiết thông báo
   */
  getNotificationById: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("📨 Fetching notification details:", notificationId);

      const response = await customApiClient.get(
        `/Notification/${notificationId}`
      );

      console.log("✅ Notification details fetched:", response);
      return response;
    } catch (error) {
      console.error("❌ Error fetching notification details:", error);

      if (error.response?.status === 404) {
        throw new Error("Không tìm thấy thông báo");
      }

      throw error;
    }
  },
});

// Default export using customer API client
export const userNotificationService = createNotificationService(apiClient);

export default userNotificationService;
