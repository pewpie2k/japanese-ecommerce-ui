import React, { useState, useEffect, useCallback } from "react";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  RotateCcw,
  Eye,
  Star,
  Filter,
  Search,
  Calendar,
  AlertCircle,
  FileText,
  ShoppingCart,
} from "lucide-react";
import { orderService } from "../../services/orderService";
import {
  OrderStatus,
  canCancelOrder,
  canCustomerConfirmDelivery,
} from "../../constants/orderEnums";
import { useCart } from "../../hooks/useCart";
import { useNotifications } from "../../hooks/useNotifications";

const OrderHistory = () => {
  const { addToCart } = useCart();
  const { addNotification } = useNotifications();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);

  // Modal states
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showConfirmDeliveryModal, setShowConfirmDeliveryModal] =
    useState(false);
  const [showReportIssueModal, setShowReportIssueModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [issueDescription, setIssueDescription] = useState("");

  const [filters, setFilters] = useState({
    status: "all",
    dateFrom: "",
    dateTo: "",
    search: "",
  });

  // Khai báo fetchOrders TRƯỚC khi sử dụng trong useEffect
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      // Gọi API lấy orders từ backend
      const params = {
        page: 1,
        limit: 100, // Lấy nhiều orders để frontend filter
        sortBy: "createdAt",
        sortOrder: "desc",
      };

      // Thêm status filter nếu có
      if (filters.status && filters.status !== "all") {
        params.status = filters.status;
      }

      console.log("📦 Fetching orders with params:", params);
      const response = await orderService.getUserOrders(params);

      console.log("📦 Orders response:", response);
      console.log("📦 response.data type:", typeof response.data);
      console.log("📦 response.data:", response.data);
      console.log("📦 response.orders:", response.orders);

      // Backend có thể trả về nhiều format khác nhau
      let ordersData = [];

      // Format 1: { orders: [...] }
      if (response.orders && Array.isArray(response.orders)) {
        ordersData = response.orders;
      }
      // Format 2: { data: { orders: [...] } }
      else if (
        response.data &&
        response.data.orders &&
        Array.isArray(response.data.orders)
      ) {
        ordersData = response.data.orders;
      }
      // Format 3: { data: [...] }
      else if (response.data && Array.isArray(response.data)) {
        ordersData = response.data;
      }
      // Format 4: Direct array
      else if (Array.isArray(response)) {
        ordersData = response;
      }
      // Format 5: data is an object with items property
      else if (
        response.data &&
        response.data.items &&
        Array.isArray(response.data.items)
      ) {
        ordersData = response.data.items;
      }

      console.log("📦 Orders data:", ordersData);

      // Status mapping function: backend status to frontend format
      const mapBackendStatus = (status) => {
        console.log("🔄 Mapping status:", status, "Type:", typeof status);

        // If status is already a string (Vietnamese or English)
        if (typeof status === "string") {
          const statusLower = status.toLowerCase().trim();

          // Vietnamese status mapping
          const vietnameseMap = {
            "đang chờ xử lý": "pending",
            "chờ xử lý": "pending",
            "đã xác nhận": "confirmed",
            "đang xử lý": "processing",
            "đã đóng gói": "packed",
            "đang vận chuyển": "shipped",
            "đang giao hàng": "outfordelivery",
            "đã giao hàng": "delivered",
            "đã hủy": "cancelled",
            "đã trả hàng": "returned",
            "đã hoàn tiền": "refunded",
            "hoàn tất": "completed",
            "đã hoàn tất": "completed",
            "đã hoàn thành": "completed",
            "hoàn thành": "completed",
          };

          const mapped = vietnameseMap[statusLower] || statusLower;
          console.log("✅ String mapped:", statusLower, "→", mapped);
          return mapped;
        }

        // Map numeric status codes (OrderStatus enum)
        const statusMap = {
          1: "pending", // OrderStatus.PENDING = 1
          2: "confirmed", // OrderStatus.CONFIRMED = 2
          3: "processing", // OrderStatus.PROCESSING = 3
          4: "packed", // OrderStatus.PACKED = 4
          5: "shipped", // OrderStatus.SHIPPED = 5
          6: "outfordelivery", // OrderStatus.OUT_FOR_DELIVERY = 6
          7: "delivered", // OrderStatus.DELIVERED = 7
          8: "cancelled", // OrderStatus.CANCELLED = 8
          9: "returned", // OrderStatus.RETURNED = 9
          10: "refunded", // OrderStatus.REFUNDED = 10
          11: "completed", // OrderStatus.COMPLETED = 11
        };

        const mapped = statusMap[status] || "pending";
        console.log("✅ Number mapped:", status, "→", mapped);
        return mapped;
      };

      // Transform backend data to frontend format
      let transformedOrders = ordersData.map((order) => {
        // Backend currently returns itemNames array instead of full item details
        // Create simplified items from itemNames for display
        let items = [];
        if (
          order.items &&
          Array.isArray(order.items) &&
          order.items.length > 0
        ) {
          // If backend provides full items array, use it
          items = order.items;
        } else if (
          order.orderItems &&
          Array.isArray(order.orderItems) &&
          order.orderItems.length > 0
        ) {
          // If backend provides orderItems array, use it
          items = order.orderItems;
        } else if (
          order.itemNames &&
          Array.isArray(order.itemNames) &&
          order.itemNames.length > 0
        ) {
          // Fallback: create simplified items from itemNames
          items = order.itemNames.map((name, index) => ({
            id: index + 1,
            name: name,
            productName: name,
            quantity: 1, // We don't have quantity info, assume 1
            price:
              order.itemCount > 0
                ? Math.round(order.totalAmount / order.itemCount)
                : 0,
            image: null, // No image available
          }));
        }

        return {
          id: order.id || order.orderId,
          orderNumber: order.orderNumber || `ORD-${order.id}`,
          date: new Date(order.createdAt || order.orderDate),
          status: mapBackendStatus(order.status),
          statusText: order.statusText,
          total: order.totalAmount || order.total || 0,
          itemCount: order.itemCount || order.totalItems || items.length || 0,
          shippingAddress: order.shippingAddress || {
            name: order.shippingName,
            address: order.shippingAddressLine,
          },
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          items: items,
        };
      });

      console.log("✅ Orders loaded:", transformedOrders.length);

      // Apply frontend filters (search, date range)
      if (filters.search) {
        transformedOrders = transformedOrders.filter(
          (order) =>
            order.orderNumber
              .toLowerCase()
              .includes(filters.search.toLowerCase()) ||
            order.items.some((item) =>
              (item.name || item.productName || "")
                .toLowerCase()
                .includes(filters.search.toLowerCase())
            )
        );
      }

      if (filters.dateFrom) {
        transformedOrders = transformedOrders.filter(
          (order) => new Date(order.date) >= new Date(filters.dateFrom)
        );
      }

      if (filters.dateTo) {
        transformedOrders = transformedOrders.filter(
          (order) => new Date(order.date) <= new Date(filters.dateTo)
        );
      }

      setOrders(transformedOrders);
      console.log("✅ Orders loaded:", transformedOrders.length);
    } catch (error) {
      console.error("❌ Error fetching orders:", error);

      // Fallback to empty array on error
      setOrders([]);

      // Show error notification (optional)
      if (
        error.message.includes("401") ||
        error.message.includes("Unauthorized")
      ) {
        console.warn("⚠️ User not authenticated. Please login.");
      } else if (error.message.includes("404")) {
        console.log("ℹ️ No orders found for this user.");
      } else {
        console.error("⚠️ Failed to load orders:", error.message);
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // useEffect gọi fetchOrders khi component mount hoặc filters thay đổi
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Handle Cancel Order
  const handleCancelOrder = async () => {
    if (!selectedOrder || !cancelReason.trim()) {
      addNotification("error", "Lỗi", "Vui lòng nhập lý do hủy đơn hàng");
      return;
    }

    try {
      setModalLoading(true);
      await orderService.cancelOrder(selectedOrder.id);
      addNotification("success", "Thành công", "Đã hủy đơn hàng thành công");
      setShowCancelModal(false);
      setCancelReason("");
      fetchOrders(); // Reload orders
    } catch (error) {
      console.error("Error cancelling order:", error);
      addNotification(
        "error",
        "Lỗi",
        "Không thể hủy đơn hàng: " + (error.message || "Lỗi không xác định")
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Handle Confirm Delivery
  const handleConfirmDelivery = async () => {
    if (!selectedOrder) return;

    try {
      setModalLoading(true);
      const response = await orderService.confirmDelivery(selectedOrder.id, {
        isReceived: true,
        notes: deliveryNotes.trim() || "Đã nhận hàng",
      });

      console.log("✅ Confirm delivery response:", response);

      addNotification(
        "success",
        "Xác nhận thành công",
        "Cảm ơn bạn đã mua hàng!"
      );
      setShowConfirmDeliveryModal(false);
      setDeliveryNotes("");

      // Reload orders to get updated status (backend will change to COMPLETED)
      await fetchOrders();
    } catch (error) {
      console.error("Error confirming delivery:", error);
      addNotification(
        "error",
        "Lỗi",
        "Không thể xác nhận nhận hàng: " +
          (error.message || "Lỗi không xác định")
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Handle Report Issue (Delivery Failed)
  const handleReportIssue = async () => {
    if (!selectedOrder || !issueDescription.trim()) {
      addNotification("error", "Lỗi", "Vui lòng mô tả vấn đề bạn gặp phải");
      return;
    }

    try {
      setModalLoading(true);
      await orderService.deliveryFailed(selectedOrder.id, issueDescription);
      addNotification(
        "success",
        "Đã ghi nhận",
        "Chúng tôi sẽ liên hệ sớm nhất"
      );
      setShowReportIssueModal(false);
      setIssueDescription("");
      fetchOrders(); // Reload orders
    } catch (error) {
      console.error("Error reporting issue:", error);
      addNotification(
        "error",
        "Lỗi",
        "Không thể gửi báo cáo: " + (error.message || "Lỗi không xác định")
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Handle Reorder (Add all items back to cart)
  const handleReorder = async (order) => {
    try {
      if (!order.items || order.items.length === 0) {
        addNotification(
          "error",
          "Lỗi",
          "Không có sản phẩm nào trong đơn hàng này"
        );
        return;
      }

      let addedCount = 0;

      // Add each item to cart
      for (const item of order.items) {
        try {
          // Assuming items have productId and quantity
          await addToCart(item.productId || item.id, item.quantity || 1);
          addedCount++;
        } catch (error) {
          console.error("Error adding item to cart:", item, error);
        }
      }

      if (addedCount > 0) {
        addNotification(
          "success",
          "Đã thêm vào giỏ",
          `Đã thêm ${addedCount} sản phẩm vào giỏ hàng!`
        );
      } else {
        addNotification("error", "Lỗi", "Không thể thêm sản phẩm vào giỏ hàng");
      }
    } catch (error) {
      console.error("Error reordering:", error);
      addNotification(
        "error",
        "Lỗi",
        "Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng"
      );
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-blue-100 text-blue-800 border-blue-200",
      processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
      packed: "bg-purple-100 text-purple-800 border-purple-200",
      shipped: "bg-cyan-100 text-cyan-800 border-cyan-200",
      outfordelivery: "bg-teal-100 text-teal-800 border-teal-200",
      delivered: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
      returned: "bg-gray-100 text-gray-800 border-gray-200",
      refunded: "bg-orange-100 text-orange-800 border-orange-200",
      completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
    return statusColors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock className="w-4 h-4" />,
      confirmed: <CheckCircle className="w-4 h-4" />,
      processing: <Package className="w-4 h-4" />,
      packed: <Package className="w-4 h-4" />,
      shipped: <Truck className="w-4 h-4" />,
      outfordelivery: <Truck className="w-4 h-4" />,
      delivered: <CheckCircle className="w-4 h-4" />,
      cancelled: <XCircle className="w-4 h-4" />,
      returned: <RotateCcw className="w-4 h-4" />,
      refunded: <RotateCcw className="w-4 h-4" />,
      completed: <CheckCircle className="w-4 h-4" />,
    };
    return icons[status] || <Package className="w-4 h-4" />;
  };

  const getStatusText = (status) => {
    const statusTexts = {
      pending: "Chờ xử lý",
      confirmed: "Đã xác nhận",
      processing: "Đang xử lý",
      packed: "Đã đóng gói",
      shipped: "Đang vận chuyển",
      outfordelivery: "Đang giao hàng",
      delivered: "Đã giao hàng",
      cancelled: "Đã hủy",
      returned: "Đã trả hàng",
      refunded: "Đã hoàn tiền",
      completed: "Hoàn tất",
    };
    return statusTexts[status] || "Không xác định";
  };

  // Convert string status to numeric status code for enum functions
  const getStatusCode = (status) => {
    const statusCodeMap = {
      pending: OrderStatus.PENDING, // 1
      confirmed: OrderStatus.CONFIRMED, // 2
      processing: OrderStatus.PROCESSING, // 3
      packed: OrderStatus.PACKED, // 4
      shipped: OrderStatus.SHIPPED, // 5
      outfordelivery: OrderStatus.OUT_FOR_DELIVERY, // 6
      delivered: OrderStatus.DELIVERED, // 7
      cancelled: OrderStatus.CANCELLED, // 8
      returned: OrderStatus.RETURNED, // 9
      refunded: OrderStatus.REFUNDED, // 10
      completed: OrderStatus.COMPLETED, // 11
    };
    return statusCodeMap[status] || OrderStatus.PENDING;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
        <span className="ml-2 text-gray-600">Đang tải lịch sử đơn hàng...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Lịch sử đơn hàng</h2>
          <p className="text-gray-600 mt-1">
            Theo dõi và quản lý các đơn hàng của bạn
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Bộ lọc</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ xử lý</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="processing">Đang xử lý</option>
              <option value="packed">Đã đóng gói</option>
              <option value="shipped">Đang vận chuyển</option>
              <option value="outfordelivery">Đang giao hàng</option>
              <option value="delivered">Đã giao hàng</option>
              <option value="completed">Hoàn tất</option>
              <option value="cancelled">Đã hủy</option>
              <option value="returned">Đã trả hàng</option>
              <option value="refunded">Đã hoàn tiền</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tìm kiếm
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Mã đơn hàng hoặc tên sản phẩm"
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Từ ngày
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters({ ...filters, dateFrom: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Đến ngày
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters({ ...filters, dateTo: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => {
          // Debug log
          const statusCode = getStatusCode(order.status);
          const shouldShowReorder =
            order.status === "delivered" ||
            order.status === "completed" ||
            order.status === "cancelled" ||
            order.status === "returned" ||
            order.status === "refunded";

          console.log(`📦 Order ${order.orderNumber}:`, {
            status: order.status,
            statusType: typeof order.status,
            statusCode,
            canCancel: canCancelOrder(statusCode),
            canConfirm: canCustomerConfirmDelivery(statusCode),
            shouldShowReorder,
          });

          return (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200"
            >
              {/* Order Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {order.orderNumber}
                      </h3>
                      <span
                        className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {getStatusIcon(order.status)}
                        <span>{getStatusText(order.status)}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(order.date)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Package className="w-4 h-4" />
                        <span>{order.itemCount} sản phẩm</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-600">
                      {formatPrice(order.total)}
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-2 flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowOrderDetail(true);
                        }}
                        className="inline-flex items-center justify-center space-x-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Chi tiết</span>
                      </button>

                      {/* Cancel Order Button */}
                      {canCancelOrder(getStatusCode(order.status)) && (
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowCancelModal(true);
                          }}
                          className="inline-flex items-center justify-center space-x-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Hủy đơn</span>
                        </button>
                      )}

                      {/* Confirm Delivery Button - Only show for DELIVERED status */}
                      {canCustomerConfirmDelivery(
                        getStatusCode(order.status)
                      ) && (
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowConfirmDeliveryModal(true);
                          }}
                          className="inline-flex items-center justify-center space-x-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Đã nhận hàng</span>
                        </button>
                      )}

                      {/* Report Issue Button */}
                      {(order.status === "delivered" ||
                        order.status === "shipping") && (
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowReportIssueModal(true);
                          }}
                          className="inline-flex items-center justify-center space-x-1 px-4 py-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors text-sm"
                        >
                          <AlertCircle className="w-4 h-4" />
                          <span>Báo vấn đề</span>
                        </button>
                      )}

                      {/* Reorder Button - Show ONLY for completely finished orders */}
                      {(order.status === "completed" ||
                        order.status === "cancelled" ||
                        order.status === "returned" ||
                        order.status === "refunded") && (
                        <button
                          onClick={() => handleReorder(order)}
                          className="inline-flex items-center justify-center space-x-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          <span>Mua lại</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="p-6">
                <h4 className="font-medium text-gray-900 mb-3">
                  Sản phẩm trong đơn hàng
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {order.items.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatPrice(item.price)} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="flex items-center justify-center p-3 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <span className="text-sm text-gray-600">
                        +{order.items.length - 3} sản phẩm khác
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {orders.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Không tìm thấy đơn hàng nào
          </h3>
          <p className="text-gray-600">
            Thử thay đổi bộ lọc hoặc tạo đơn hàng mới
          </p>
        </div>
      )}

      {/* Order Detail Modal */}
      {showOrderDetail && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  Chi tiết đơn hàng {selectedOrder.orderNumber}
                </h2>
                <button
                  onClick={() => setShowOrderDetail(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Order Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Thông tin đơn hàng
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mã đơn hàng:</span>
                      <span className="font-medium">
                        {selectedOrder.orderNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ngày đặt:</span>
                      <span>{formatDate(selectedOrder.date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Trạng thái:</span>
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          selectedOrder.status
                        )}`}
                      >
                        {getStatusIcon(selectedOrder.status)}
                        <span>{getStatusText(selectedOrder.status)}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Địa chỉ giao hàng
                  </h3>
                  <div className="text-sm text-gray-600">
                    <p className="font-medium text-gray-900">
                      {selectedOrder.shippingAddress.name}
                    </p>
                    <p>{selectedOrder.shippingAddress.address}</p>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  Sản phẩm đã đặt
                </h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Package className="w-8 h-8 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {item.name}
                        </h4>
                        <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                        <p className="text-sm text-gray-600">
                          Số lượng: {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatPrice(item.price)} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">
                      Tổng cộng:
                    </span>
                    <span className="text-2xl font-bold text-red-600">
                      {formatPrice(selectedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {showCancelModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-2 mb-4">
              <XCircle className="w-6 h-6 text-red-500" />
              <h3 className="text-lg font-bold text-gray-900">Hủy đơn hàng</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Bạn có chắc muốn hủy đơn hàng{" "}
              <strong>{selectedOrder.orderNumber}</strong>?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lý do hủy <span className="text-red-500">*</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="3"
                placeholder="Vui lòng cho chúng tôi biết lý do..."
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason("");
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                disabled={modalLoading}
              >
                Đóng
              </button>
              <button
                onClick={handleCancelOrder}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
                disabled={modalLoading || !cancelReason.trim()}
              >
                {modalLoading ? "Đang xử lý..." : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delivery Modal */}
      {showConfirmDeliveryModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-2 mb-4">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <h3 className="text-lg font-bold text-gray-900">
                Xác nhận nhận hàng
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Bạn đã nhận được đơn hàng{" "}
              <strong>{selectedOrder.orderNumber}</strong>?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ghi chú (tùy chọn)
              </label>
              <textarea
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows="3"
                placeholder="Đánh giá về giao hàng, chất lượng sản phẩm..."
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowConfirmDeliveryModal(false);
                  setDeliveryNotes("");
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                disabled={modalLoading}
              >
                Đóng
              </button>
              <button
                onClick={handleConfirmDelivery}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                disabled={modalLoading}
              >
                {modalLoading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {showReportIssueModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-2 mb-4">
              <AlertCircle className="w-6 h-6 text-amber-500" />
              <h3 className="text-lg font-bold text-gray-900">
                Báo cáo vấn đề
              </h3>
            </div>
            <p className="text-gray-600 mb-4">
              Gặp vấn đề với đơn hàng{" "}
              <strong>{selectedOrder.orderNumber}</strong>?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mô tả vấn đề <span className="text-red-500">*</span>
              </label>
              <textarea
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                rows="4"
                placeholder="VD: Chưa nhận được hàng, sản phẩm bị lỗi, thiếu hàng..."
              />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-800">
                💡 Chúng tôi sẽ liên hệ với bạn trong vòng 24h để giải quyết vấn
                đề.
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowReportIssueModal(false);
                  setIssueDescription("");
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                disabled={modalLoading}
              >
                Đóng
              </button>
              <button
                onClick={handleReportIssue}
                className="flex-1 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 disabled:opacity-50"
                disabled={modalLoading || !issueDescription.trim()}
              >
                {modalLoading ? "Đang gửi..." : "Gửi báo cáo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
