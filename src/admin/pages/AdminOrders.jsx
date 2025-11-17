import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Filter,
  Download,
  Eye,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import {
  adminOrderService,
  formatCurrency,
  formatDate,
} from "../services/AdminApiService.js";
import OrderWorkflowActions from "../components/OrderWorkflowActions.jsx";
import { useNotifications } from "../../hooks/useNotifications";

// Debounce hook (giữ nguyên logic)
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const AdminOrders = () => {
  const { addNotification } = useNotifications();

  // --- STATE & LOGIC (GIỮ NGUYÊN) ---
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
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
    status: "",
    paymentStatus: "",
    startDate: "",
    endDate: "",
    minAmount: "",
    maxAmount: "",
    sortBy: "newest",
  });
  const [showFilters, setShowFilters] = useState(false); // Mặc định ẩn bộ lọc chi tiết để gọn gàng

  const debouncedSearch = useDebounce(filters.search, 500);

  const orderStatuses = [
    {
      value: "",
      label: "Tất cả trạng thái",
      icon: null,
      badgeClass: "badge-gray",
    },
    {
      value: "pending",
      label: "Chờ xử lý",
      icon: Clock,
      badgeClass: "badge-warning",
    },
    {
      value: "confirmed",
      label: "Đã xác nhận",
      icon: CheckCircle,
      badgeClass: "badge-info",
    },
    {
      value: "processing",
      label: "Đang xử lý",
      icon: Package,
      badgeClass: "badge-info",
    },
    {
      value: "packed",
      label: "Đã đóng gói",
      icon: Package,
      badgeClass: "badge-primary",
    },
    {
      value: "shipped",
      label: "Đang vận chuyển",
      icon: Truck,
      badgeClass: "badge-primary",
    },
    {
      value: "outfordelivery",
      label: "Đang giao hàng",
      icon: Truck,
      badgeClass: "badge-primary",
    },
    {
      value: "delivered",
      label: "Đã giao thành công",
      icon: CheckCircle,
      badgeClass: "badge-success",
    },
    {
      value: "completed",
      label: "Hoàn tất",
      icon: CheckCircle,
      badgeClass: "badge-success",
    },
    {
      value: "cancelled",
      label: "Đã hủy",
      icon: XCircle,
      badgeClass: "badge-error",
    },
    {
      value: "returned",
      label: "Đã trả hàng",
      icon: RotateCcw,
      badgeClass: "badge-gray",
    },
    {
      value: "refunded",
      label: "Đã hoàn tiền",
      icon: RotateCcw,
      badgeClass: "badge-gray",
    },
  ];

  const sortOptions = [
    { value: "newest", label: "Mới nhất" },
    { value: "oldest", label: "Cũ nhất" },
    { value: "amount_desc", label: "Giá trị cao nhất" },
    { value: "amount_asc", label: "Giá trị thấp nhất" },
  ];

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        search: debouncedSearch,
        status: filters.status,
        startDate: filters.startDate,
        endDate: filters.endDate,
        minAmount: filters.minAmount,
        maxAmount: filters.maxAmount,
        sortBy: filters.sortBy,
      };
      // Clean empty params
      Object.keys(params).forEach((key) => {
        if (params[key] === "" || params[key] === null) delete params[key];
      });

      const response = await adminOrderService.getOrders(params);

      if (response.success) {
        setOrders(response.data.orders || []);
        console.log(
          "📦 [DEBUG] First order status:",
          response.data.orders?.[0]?.status,
          typeof response.data.orders?.[0]?.status
        );
        setPagination((prev) => ({
          ...prev,
          totalItems:
            response.data.pagination?.totalItems ||
            response.data.totalCount ||
            0,
          totalPages:
            response.data.pagination?.totalPages ||
            Math.ceil((response.data.totalCount || 0) / pagination.pageSize) ||
            1,
        }));
      } else {
        setError(response.message || "Không thể tải danh sách đơn hàng");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Có lỗi xảy ra khi tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.pageSize, debouncedSearch, filters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Handlers
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleOrderSelection = (orderId) => {
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    setSelectedOrders(
      selectedOrders.length === orders.length
        ? []
        : orders.map((order) => order.id)
    );
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      status: "",
      startDate: "",
      endDate: "",
      minAmount: "",
      maxAmount: "",
      sortBy: "newest",
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleExport = async () => {
    try {
      await adminOrderService.exportOrders(filters);
    } catch (error) {
      console.error("Error exporting orders:", error);
      addNotification(
        "error",
        "Lỗi xuất file",
        "Có lỗi xảy ra khi xuất danh sách đơn hàng"
      );
    }
  };

  // Map Vietnamese status from backend to status info
  const getOrderStatusInfo = (status) => {
    // Handle numeric status codes first
    if (typeof status === "number") {
      const numericStatusMap = {
        1: "pending",
        2: "confirmed",
        3: "processing",
        4: "packed",
        5: "shipped",
        6: "outfordelivery",
        7: "delivered",
        8: "cancelled",
        9: "returned",
        10: "refunded",
        11: "completed",
      };

      const mappedValue = numericStatusMap[status];
      if (mappedValue) {
        const result = orderStatuses.find((s) => s.value === mappedValue);
        if (result) return result;
      }
    }

    // Vietnamese status mapping - comprehensive
    const vietnameseStatusMap = {
      // Pending
      "đang chờ xử lý": "pending",
      "chờ xử lý": "pending",
      pending: "pending",

      // Confirmed
      "đã xác nhận": "confirmed",
      "xác nhận": "confirmed",
      confirmed: "confirmed",

      // Processing
      "đang xử lý": "processing",
      processing: "processing",

      // Packed
      "đã đóng gói": "packed",
      "đóng gói": "packed",
      packed: "packed",

      // Shipped
      "đang vận chuyển": "shipped",
      "vận chuyển": "shipped",
      "đã giao cho vận chuyển": "shipped",
      shipped: "shipped",

      // Out for delivery
      "đang giao hàng": "outfordelivery",
      "giao hàng": "outfordelivery",
      outfordelivery: "outfordelivery",
      "out for delivery": "outfordelivery",

      // Delivered
      "đã giao hàng": "delivered",
      delivered: "delivered",

      // Completed - NHIỀU BIẾN THỂ
      "hoàn tất": "completed",
      "đã hoàn tất": "completed",
      "đã hoàn thành": "completed",
      "hoàn thành": "completed",
      completed: "completed",

      // Cancelled
      "đã hủy": "cancelled",
      hủy: "cancelled",
      cancelled: "cancelled",

      // Returned
      "đã trả hàng": "returned",
      "trả hàng": "returned",
      returned: "returned",

      // Refunded
      "đã hoàn tiền": "refunded",
      "hoàn tiền": "refunded",
      refunded: "refunded",
    };

    // Normalize status and try to map
    const normalizedStatus = status?.toString().toLowerCase().trim();
    const mappedStatus =
      vietnameseStatusMap[normalizedStatus] ||
      status?.toLowerCase().replace(/\s+/g, "");

    const result =
      orderStatuses.find((s) => s.value === mappedStatus) || orderStatuses[0];

    // Debug log for troubleshooting
    if (result === orderStatuses[0]) {
      console.log("⚠️ [STATUS MAPPING] Failed to map status:", {
        original: status,
        normalized: normalizedStatus,
        mapped: mappedStatus,
        result: result.label,
      });
    }

    return result;
  };

  // --- UI RENDER (ĐÃ ĐỒNG BỘ) ---
  return (
    <div className="space-y-6 fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Quản lý đơn hàng</h1>
            <p className="page-subtitle">
              Theo dõi và xử lý tất cả các đơn đặt hàng từ khách hàng
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchOrders()}
              className="btn btn-outline"
              disabled={loading}
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Làm mới
            </button>
            <button onClick={handleExport} className="btn btn-primary">
              <Download className="w-4 h-4 mr-2" />
              Xuất báo cáo
            </button>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card">
        <div className="card-header flex justify-between items-center py-3">
          <h3 className="card-title flex items-center gap-2">
            <Filter size={18} /> Bộ lọc tìm kiếm
          </h3>
          <div className="flex items-center gap-3">
            {(filters.status ||
              filters.startDate ||
              filters.endDate ||
              filters.minAmount ||
              filters.maxAmount) && (
              <button
                onClick={clearFilters}
                className="text-sm text-red-600 hover:text-red-700 font-medium"
              >
                Xóa bộ lọc
              </button>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-outline btn-sm"
            >
              {showFilters ? "Thu gọn" : "Mở rộng"}
            </button>
          </div>
        </div>
        <div className="card-content">
          {/* Basic Search Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
            <div className="form-group md:col-span-5">
              <label className="form-label">Tìm kiếm</label>
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  style={{ paddingLeft: "30px" }}
                  className="form-input pl-10"
                  placeholder="Mã đơn hàng, tên khách hàng..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                />
              </div>
            </div>
            <div className="form-group md:col-span-3">
              <label className="form-label">Trạng thái</label>
              <select
                className="form-input"
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
              >
                {orderStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group md:col-span-4">
              <label className="form-label">Sắp xếp theo</label>
              <select
                className="form-input"
                value={filters.sortBy}
                onChange={(e) => handleFilterChange("sortBy", e.target.value)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Extended Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100 animate-in slide-in-from-top-2">
              <div className="form-group">
                <label className="form-label">Từ ngày</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.startDate}
                  onChange={(e) =>
                    handleFilterChange("startDate", e.target.value)
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Đến ngày</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.endDate}
                  onChange={(e) =>
                    handleFilterChange("endDate", e.target.value)
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Giá trị từ (₫)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0"
                  value={filters.minAmount}
                  onChange={(e) =>
                    handleFilterChange("minAmount", e.target.value)
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Giá trị đến (₫)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="10,000,000"
                  value={filters.maxAmount}
                  onChange={(e) =>
                    handleFilterChange("maxAmount", e.target.value)
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Orders Table Card */}
      <div className="card">
        <div className="card-header flex justify-between items-center">
          <div>
            <h3 className="card-title">Danh sách đơn hàng</h3>
            <div className="text-sm text-gray-500">
              {pagination.totalItems} đơn hàng
            </div>
          </div>
          {selectedOrders.length > 0 && (
            <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium">
              Đã chọn {selectedOrders.length} đơn hàng
            </div>
          )}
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
              <button onClick={fetchOrders} className="btn btn-primary">
                Thử lại
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Package size={48} className="mx-auto mb-4 text-gray-300" />
              <p>Không tìm thấy đơn hàng nào phù hợp</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-10 text-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                        checked={
                          selectedOrders.length === orders.length &&
                          orders.length > 0
                        }
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>Mã đơn hàng</th>
                    <th>Khách hàng</th>
                    <th>Trạng thái</th>
                    <th>Tổng tiền</th>
                    <th>Ngày đặt</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const statusInfo = getOrderStatusInfo(order.status);
                    const StatusIcon = statusInfo.icon;

                    return (
                      <tr
                        key={order.id}
                        className={
                          selectedOrders.includes(order.id)
                            ? "bg-blue-50/30"
                            : ""
                        }
                      >
                        <td className="text-center">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-primary focus:ring-primary"
                            checked={selectedOrders.includes(order.id)}
                            onChange={() => handleOrderSelection(order.id)}
                          />
                        </td>
                        <td className="font-mono font-medium text-primary">
                          #
                          {order.orderNumber ||
                            order.id.slice(0, 8).toUpperCase()}
                        </td>
                        <td>
                          <div className="font-medium text-gray-900">
                            {order.customerName || "Khách lẻ"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {order.customerEmail || ""}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {/* Status Badge (Read-only) */}
                          <div className="flex items-center gap-2">
                            {StatusIcon && (
                              <StatusIcon
                                className={`w-4 h-4 ${
                                  statusInfo.badgeClass === "badge-warning"
                                    ? "text-amber-600"
                                    : statusInfo.badgeClass === "badge-info"
                                    ? "text-sky-600"
                                    : statusInfo.badgeClass === "badge-primary"
                                    ? "text-indigo-600"
                                    : statusInfo.badgeClass === "badge-success"
                                    ? "text-emerald-600"
                                    : statusInfo.badgeClass === "badge-error"
                                    ? "text-rose-600"
                                    : "text-gray-600"
                                }`}
                              />
                            )}
                            <span
                              className={`
                                px-3 py-1.5 
                                rounded-full 
                                text-xs font-bold 
                                ${
                                  statusInfo.badgeClass === "badge-warning"
                                    ? "bg-amber-100 text-amber-800"
                                    : statusInfo.badgeClass === "badge-info"
                                    ? "bg-sky-100 text-sky-800"
                                    : statusInfo.badgeClass === "badge-primary"
                                    ? "bg-indigo-100 text-indigo-800"
                                    : statusInfo.badgeClass === "badge-success"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : statusInfo.badgeClass === "badge-error"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-gray-100 text-gray-800"
                                }
                              `}
                            >
                              {statusInfo.label}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="font-medium text-gray-900">
                            {formatCurrency(order.totalAmount || 0)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {order.itemCount || 0} sản phẩm
                          </div>
                        </td>
                        <td className="text-sm text-gray-600">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Workflow Actions */}
                            <OrderWorkflowActions
                              order={order}
                              onActionComplete={fetchOrders}
                            />

                            {/* View Details Button */}
                            <button
                              className="action-button text-primary hover:bg-primary/10"
                              title="Xem chi tiết"
                              onClick={() => {
                                /* Navigate to detail */
                              }}
                            >
                              <Eye size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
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
                <select
                  value={pagination.pageSize}
                  onChange={(e) =>
                    setPagination((prev) => ({
                      ...prev,
                      pageSize: Number(e.target.value),
                      page: 1,
                    }))
                  }
                  className="form-input py-1 pl-2 pr-8 text-sm w-auto"
                >
                  <option value="10">10 / trang</option>
                  <option value="20">20 / trang</option>
                  <option value="50">50 / trang</option>
                </select>
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="btn btn-outline btn-sm"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-medium px-2">
                  Trang {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="btn btn-outline btn-sm"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
