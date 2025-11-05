/**
 * Admin User Management Service
 * Tích hợp với API Backend cho quản lý người dùng
 */

class AdminUserService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || "https://localhost:8080/api";
  }

  // Helper: Get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem("adminToken"); // Use adminToken for admin APIs
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  // Helper: Handle API response
  async handleResponse(response) {
    // Try to parse JSON response
    let result;
    try {
      result = await response.json();
    } catch {
      // If JSON parsing fails, throw generic error
      throw new Error(`API request failed with status ${response.status}`);
    }

    if (!response.ok) {
      // Extract detailed error message from API response
      const errorMessage =
        result.message || result.error || "API request failed";

      // If there are validation errors, include them
      if (result.errors) {
        const validationErrors = Object.entries(result.errors)
          .map(([field, messages]) => {
            // Handle both array and string messages
            const msgText = Array.isArray(messages)
              ? messages.join(", ")
              : messages;
            return `${field}: ${msgText}`;
          })
          .join("\n");
        throw new Error(`${errorMessage}\n\n${validationErrors}`);
      }

      throw new Error(errorMessage);
    }

    return result;
  }

  // 1. Check email availability
  async checkEmail(email) {
    const response = await fetch(
      `${this.baseURL}/admin/users/check-email?email=${encodeURIComponent(
        email
      )}`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 2. Check CCCD availability
  async checkCCCD(nationalIdCard) {
    const response = await fetch(
      `${
        this.baseURL
      }/admin/users/check-cccd?nationalIdCard=${encodeURIComponent(
        nationalIdCard
      )}`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 3. Create user
  async createUser(userData) {
    const response = await fetch(`${this.baseURL}/admin/users/create`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData),
    });

    return this.handleResponse(response);
  }

  // 4. Get users list with filters
  async getUsersList(filters = {}) {
    const params = new URLSearchParams();

    if (filters.pageNumber) params.append("pageNumber", filters.pageNumber);
    if (filters.pageSize) params.append("pageSize", filters.pageSize);
    if (filters.role) params.append("role", filters.role);
    if (filters.isActive !== undefined)
      params.append("isActive", filters.isActive);
    if (filters.searchTerm) params.append("searchTerm", filters.searchTerm);

    const response = await fetch(
      `${this.baseURL}/admin/users/list?${params.toString()}`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 5. Get user detail
  async getUserDetail(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/detail`,
      {
        method: "GET",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 6. Update user
  async updateUser(userId, userData) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/update`,
      {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(userData),
      }
    );

    return this.handleResponse(response);
  }

  // 7. Toggle user status
  async toggleUserStatus(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/toggle`,
      {
        method: "PATCH",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 8. Delete user (soft delete)
  async deleteUser(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/delete`,
      {
        method: "DELETE",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 9. Get user statistics
  async getUserStats() {
    const response = await fetch(`${this.baseURL}/admin/users/stats`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });

    return this.handleResponse(response);
  }

  // 10. Reset user password
  async resetPassword(userId, newPassword) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/reset-password`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ newPassword }),
      }
    );

    return this.handleResponse(response);
  }

  // 11. Unlock user account
  async unlockUser(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/unlock`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 12. Verify user email
  async verifyEmail(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/verify-email`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }

  // 13. Verify user phone
  async verifyPhone(userId) {
    const response = await fetch(
      `${this.baseURL}/admin/users/${userId}/verify-phone`,
      {
        method: "POST",
        headers: this.getAuthHeaders(),
      }
    );

    return this.handleResponse(response);
  }
}

export default new AdminUserService();
