import React, { useState, useEffect } from "react";
import UserDetailModal from "../components/UserDetailModal";
import UserEditModal from "../components/UserEditModal"; // Import UserEditModal
import {
  Search,
  Plus,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Users,
} from "lucide-react";
import { userService, formatDate } from "../services/adminApi";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null); // State để quản lý user đang edit
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    status: "",
    tier: "",
  });

  // Load users data
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await userService.getUsers({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ...filters,
      });

      setUsers(response.users || []);
      setPagination((prev) => ({
        ...prev,
        totalItems: response.totalCount || 0,
        totalPages: Math.ceil((response.totalCount || 0) / pagination.pageSize),
      }));
    } catch (error) {
      console.error("Load users error:", error);
      setError("Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [pagination.page, filters]);

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === "Active" ? "Locked" : "Active";
      await userService.toggleUserStatus(userId, newStatus);
      loadUsers(); // Reload data
    } catch (error) {
      console.error("Toggle status error:", error);
    }
  };

  // Handle edit user
  const handleEditUser = (user) => {
    setEditingUser(user);
  };

  // Handle save user after edit
  const handleSaveUser = (updatedUser) => {
    // Cập nhật user trong danh sách
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === updatedUser.id ? { ...user, ...updatedUser } : user
      )
    );

    // Đóng modal edit
    setEditingUser(null);

    // Reload lại data để đảm bảo tính nhất quán
    loadUsers();
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Quản lý người dùng</h1>
            <p className="page-subtitle">
              Danh sách và quản lý tài khoản người dùng trong hệ thống
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn btn-outline">
              <Filter size={16} />
              Bộ lọc
            </button>
            <button className="btn btn-primary">
              <Plus size={16} />
              Thêm người dùng
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="form-group">
              <label className="form-label">Tìm kiếm</label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                  className="form-input pl-10"
                  placeholder="Email hoặc tên..."
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Vai trò</label>
              <select
                value={filters.role}
                onChange={(e) =>
                  setFilters({ ...filters, role: e.target.value })
                }
                className="form-input"
              >
                <option value="">Tất cả</option>
                <option value="Customer">Khách hàng</option>
                <option value="Staff">Nhân viên</option>
                <option value="Admin">Quản trị viên</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="form-input"
              >
                <option value="">Tất cả</option>
                <option value="Active">Hoạt động</option>
                <option value="Inactive">Không hoạt động</option>
                <option value="Locked">Bị khóa</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Hạng thành viên</label>
              <select
                value={filters.tier}
                onChange={(e) =>
                  setFilters({ ...filters, tier: e.target.value })
                }
                className="form-input"
              >
                <option value="">Tất cả</option>
                <option value="Bronze">Bronze</option>
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
                <option value="Platinum">Platinum</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Danh sách người dùng</h3>
          <div className="text-sm text-gray-500">
            {pagination.totalItems} người dùng
          </div>
        </div>

        <div className="card-content p-0">
          {loading ? (
            <div className="p-8 text-center">
              <div className="spinner mx-auto mb-4"></div>
              <p className="text-gray-600">Đang tải dữ liệu...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <div className="text-red-500 text-lg mb-2">
                ❌ Lỗi tải dữ liệu
              </div>
              <p className="text-gray-600 mb-4">{error}</p>
              <button onClick={loadUsers} className="btn btn-primary">
                Thử lại
              </button>
            </div>
          ) : users.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Người dùng</th>
                    <th>Vai trò</th>
                    <th>Hạng thành viên</th>
                    <th>Trạng thái</th>
                    <th>Tổng chi tiêu</th>
                    <th>Ngày tham gia</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {(
                              user.fullName?.charAt(0) ||
                              user.firstName?.charAt(0) ||
                              user.userName?.charAt(0) ||
                              user.email?.charAt(0) ||
                              "U"
                            ).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium">
                              {user.fullName ||
                                `${user.firstName || ""} ${
                                  user.lastName || ""
                                }`.trim() ||
                                user.userName ||
                                user.email ||
                                "Unknown User"}
                            </div>
                            <div className="text-sm text-gray-500">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-bold text-white shadow-sm
                            ${
                              user.role === "SuperAdmin"
                                ? "bg-purple-600"
                                : user.role === "Admin"
                                ? "bg-red-500"
                                : user.role === "Staff"
                                ? "bg-yellow-500 text-gray-900"
                                : "bg-gray-400"
                            }
                          `}
                        >
                          {user.role || "Customer"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-bold shadow-sm
                            ${
                              user.tier === "Platinum"
                                ? "bg-gray-400 text-white"
                                : user.tier === "Gold"
                                ? "bg-yellow-400 text-gray-900"
                                : user.tier === "Silver"
                                ? "bg-blue-400 text-white"
                                : "bg-orange-400 text-white"
                            }
                          `}
                        >
                          {user.tier || "Bronze"}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() =>
                            handleStatusToggle(user.id, user.status)
                          }
                          className={`badge cursor-pointer ${
                            user.status === 2 || user.status === "Active"
                              ? "badge-success"
                              : user.status === 3 || user.status === "Suspended"
                              ? "badge-error"
                              : user.status === 4 || user.status === "Banned"
                              ? "badge-error"
                              : user.status === 5 || user.status === "Inactive"
                              ? "badge-gray"
                              : user.status === 1 || user.status === "Pending"
                              ? "badge-warning"
                              : "badge-gray"
                          }`}
                        >
                          {(() => {
                            const statusMap = {
                              1: "Pending",
                              2: "Active",
                              3: "Suspended",
                              4: "Banned",
                              5: "Inactive",
                            };
                            return (
                              statusMap[user.status] || user.status || "Unknown"
                            );
                          })()}
                        </button>
                      </td>
                      <td className="font-medium">
                        {user.totalSpent
                          ? `${user.totalSpent.toLocaleString()} ₫`
                          : "0 ₫"}
                      </td>
                      <td className="text-sm text-gray-600">
                        {formatDate(user.createdAt || new Date())}
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            className="action-button"
                            title="Xem chi tiết"
                            onClick={() => setSelectedUser(user)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="action-button"
                            title="Chỉnh sửa"
                            onClick={() => handleEditUser(user)} // Thêm onClick handler
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            className="action-button"
                            title="Thêm tùy chọn"
                          >
                            <MoreVertical size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Users size={48} className="mx-auto mb-4 text-gray-300" />
              <p>Không tìm thấy người dùng nào</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="card-footer">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Hiển thị {(pagination.page - 1) * pagination.pageSize + 1} -{" "}
                {Math.min(
                  pagination.page * pagination.pageSize,
                  pagination.totalItems
                )}{" "}
                của {pagination.totalItems} kết quả
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  disabled={pagination.page <= 1}
                  className="btn btn-outline btn-sm"
                >
                  Trước
                </button>
                <span className="px-3 py-1 text-sm">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  disabled={pagination.page >= pagination.totalPages}
                  className="btn btn-outline btn-sm"
                >
                  Tiếp
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {/* User Edit Modal */}
      {editingUser && (
        <UserEditModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={handleSaveUser}
        />
      )}
    </div>
  );
};

export default AdminUsers;
