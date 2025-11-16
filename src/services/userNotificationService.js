import apiClient from "./api";

/**
 * ==========================================
 * USER NOTIFICATION SERVICE
 * ==========================================
 * Service để quản lý thông báo người dùng
 * Endpoints: /api/user-notifications
 */

export const userNotificationService = {
  /**
   * Lấy danh sách thông báo của user
   * GET /api/user-notifications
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

      let endpoint = `/user-notifications?page=${page}&pageSize=${pageSize}`;

      if (unreadOnly) {
        endpoint += `&unreadOnly=true`;
      }

      if (type !== null && type !== undefined) {
        endpoint += `&type=${type}`;
      }

      const response = await apiClient.get(endpoint);

      console.log("✅ Notifications fetched:", response);
      return response;
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
      throw error;
    }
  },

  /**
   * Lấy số lượng thông báo chưa đọc
   * GET /api/user-notifications/unread-count
   * @returns {Promise<number>} Số lượng thông báo chưa đọc
   */
  getUnreadCount: async () => {
    try {
      console.log("📊 Fetching unread notification count");

      const response = await apiClient.get("/user-notifications/unread-count");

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
   * PUT /api/user-notifications/{id}/read
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response
   */
  markAsRead: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("✅ Marking notification as read:", notificationId);

      const response = await apiClient.put(
        `/user-notifications/${notificationId}/read`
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
   * PUT /api/user-notifications/read-all
   * @returns {Promise} Response
   */
  markAllAsRead: async () => {
    try {
      console.log("✅ Marking all notifications as read");

      const response = await apiClient.put("/user-notifications/read-all");

      console.log("✅ All notifications marked as read:", response);
      return response;
    } catch (error) {
      console.error("❌ Error marking all notifications as read:", error);
      throw error;
    }
  },

  /**
   * Xóa một thông báo
   * DELETE /api/user-notifications/{id}
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response
   */
  deleteNotification: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("🗑️ Deleting notification:", notificationId);

      const response = await apiClient.delete(
        `/user-notifications/${notificationId}`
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
   * DELETE /api/user-notifications/read
   * @returns {Promise} Response
   */
  deleteAllRead: async () => {
    try {
      console.log("🗑️ Deleting all read notifications");

      const response = await apiClient.delete("/user-notifications/read");

      console.log("✅ All read notifications deleted:", response);
      return response;
    } catch (error) {
      console.error("❌ Error deleting read notifications:", error);
      throw error;
    }
  },

  /**
   * Lấy chi tiết một thông báo
   * GET /api/user-notifications/{id}
   * @param {string|number} notificationId - ID của thông báo
   * @returns {Promise} Response với chi tiết thông báo
   */
  getNotificationById: async (notificationId) => {
    try {
      if (!notificationId) {
        throw new Error("Notification ID is required");
      }

      console.log("📨 Fetching notification details:", notificationId);

      const response = await apiClient.get(
        `/user-notifications/${notificationId}`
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
};

export default userNotificationService;
