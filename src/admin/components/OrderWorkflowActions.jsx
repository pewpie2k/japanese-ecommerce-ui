import React, { useState } from "react";
import { CheckCircle, Package, Truck, MapPin, XCircle } from "lucide-react";
import { adminOrderService } from "../services/AdminApiService";
import {
  getAvailableStatusTransitions,
  OrderStatus,
} from "../../constants/orderEnums";
import { useNotifications } from "../../hooks/useNotifications";

/**
 * OrderWorkflowActions Component
 * Hiển thị các actions có thể thực hiện trên đơn hàng theo workflow
 */
const OrderWorkflowActions = ({ order, onActionComplete }) => {
  const { addNotification } = useNotifications();
  const [showModal, setShowModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [modalData, setModalData] = useState({
    notes: "",
    trackingNumber: "",
    carrier: "",
    estimatedDelivery: "",
  });
  const [loading, setLoading] = useState(false);

  // Map backend status string to OrderStatus enum
  const mapStatusToEnum = (status) => {
    // Vietnamese status mapping (backend returns Vietnamese strings)
    const vietnameseStatusMap = {
      // Pending variants
      "đang chờ xử lý": OrderStatus.PENDING,
      "chờ xử lý": OrderStatus.PENDING,
      pending: OrderStatus.PENDING,

      // Confirmed variants
      "đã xác nhận": OrderStatus.CONFIRMED,
      "xác nhận": OrderStatus.CONFIRMED,
      confirmed: OrderStatus.CONFIRMED,

      // Processing variants
      "đang xử lý": OrderStatus.PROCESSING,
      processing: OrderStatus.PROCESSING,

      // Packed variants
      "đã đóng gói": OrderStatus.PACKED,
      "đóng gói": OrderStatus.PACKED,
      packed: OrderStatus.PACKED,

      // Shipped variants
      "đang vận chuyển": OrderStatus.SHIPPED,
      "vận chuyển": OrderStatus.SHIPPED,
      "đã giao cho vận chuyển": OrderStatus.SHIPPED,
      shipped: OrderStatus.SHIPPED,

      // Out for delivery variants
      "đang giao hàng": OrderStatus.OUT_FOR_DELIVERY,
      "giao hàng": OrderStatus.OUT_FOR_DELIVERY,
      outfordelivery: OrderStatus.OUT_FOR_DELIVERY,
      "out for delivery": OrderStatus.OUT_FOR_DELIVERY,

      // Delivered variants
      "đã giao hàng": OrderStatus.DELIVERED,
      delivered: OrderStatus.DELIVERED,

      // Completed variants - NHIỀU BIẾN THỂ
      "hoàn tất": OrderStatus.COMPLETED,
      "đã hoàn tất": OrderStatus.COMPLETED,
      "đã hoàn thành": OrderStatus.COMPLETED,
      "hoàn thành": OrderStatus.COMPLETED,
      completed: OrderStatus.COMPLETED,

      // Cancelled variants
      "đã hủy": OrderStatus.CANCELLED,
      hủy: OrderStatus.CANCELLED,
      cancelled: OrderStatus.CANCELLED,

      // Returned variants
      "đã trả hàng": OrderStatus.RETURNED,
      "trả hàng": OrderStatus.RETURNED,
      returned: OrderStatus.RETURNED,

      // Refunded variants
      "đã hoàn tiền": OrderStatus.REFUNDED,
      "hoàn tiền": OrderStatus.REFUNDED,
      refunded: OrderStatus.REFUNDED,
    };

    const normalizedStatus = status?.toString().toLowerCase().trim();

    // Try Vietnamese mapping first
    const mapped = vietnameseStatusMap[normalizedStatus] || OrderStatus.PENDING;

    return mapped;
  };

  const currentStatusEnum = mapStatusToEnum(order.status);
  const availableTransitions = getAvailableStatusTransitions(currentStatusEnum);

  console.log("🔍 [DEBUG] Order status:", {
    original: order.status,
    originalType: typeof order.status,
    mapped: currentStatusEnum,
    mappedName: Object.keys(OrderStatus).find(
      (key) => OrderStatus[key] === currentStatusEnum
    ),
    availableTransitions: availableTransitions.length,
  });

  const openModal = (action) => {
    setSelectedAction(action);
    setShowModal(true);
    setModalData({
      notes: "",
      trackingNumber: "",
      carrier: "",
      estimatedDelivery: "",
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedAction(null);
    setModalData({
      notes: "",
      trackingNumber: "",
      carrier: "",
      estimatedDelivery: "",
    });
  };

  const handleAction = async () => {
    if (!selectedAction) return;

    try {
      setLoading(true);
      let result;

      switch (selectedAction.action) {
        case "confirm":
          result = await adminOrderService.confirmOrder(
            order.id,
            modalData.notes
          );
          break;

        case "process":
          result = await adminOrderService.processOrder(
            order.id,
            modalData.notes
          );
          break;

        case "pack":
          result = await adminOrderService.packOrder(order.id, modalData.notes);
          break;

        case "ship": {
          if (!modalData.trackingNumber || !modalData.carrier) {
            addNotification(
              "error",
              "Thiếu thông tin",
              "Vui lòng nhập mã vận đơn và nhà vận chuyển"
            );
            return;
          }
          // Build payload using API-expected field names (PascalCase) and
          // include camelCase duplicates for robustness.
          const shipPayload = {
            // API expects PascalCase keys
            TrackingNumber: String(modalData.trackingNumber || ""),
            ShippingCarrier: String(modalData.carrier || ""),
            EstimatedDeliveryDate: modalData.estimatedDelivery || null,
            ShippingNotes: String(modalData.notes || ""),
            // keep camelCase variants as well
            trackingNumber: modalData.trackingNumber,
            shippingCarrier: modalData.carrier,
            estimatedDeliveryDate: modalData.estimatedDelivery || null,
            shippingNotes: modalData.notes,
          };

          result = await adminOrderService.shipOrder(order.id, shipPayload);
          break;
        }

        case "outForDelivery":
          result = await adminOrderService.outForDelivery(
            order.id,
            modalData.notes
          );
          break;

        case "deliver":
          result = await adminOrderService.deliverOrder(order.id);
          break;

        default:
          console.warn("Unknown action:", selectedAction.action);
          return;
      }

      console.log("🎯 [ACTION] Action result:", result);

      // Log updated order status if available
      if (result.data?.status || result.data?.statusText) {
        console.log("📦 [STATUS] New status:", {
          statusText: result.data?.statusText,
          status: result.data?.status,
          statusCode: result.data?.statusCode,
        });
      }

      addNotification(
        "success",
        "Thành công",
        `${selectedAction.text} thành công!`
      );
      closeModal();

      // Callback để reload orders list
      if (onActionComplete) {
        onActionComplete();
      }
    } catch (error) {
      console.error("Error executing action:", error);
      addNotification(
        "error",
        "Lỗi",
        error.message || "Không thể thực hiện thao tác"
      );
    } finally {
      setLoading(false);
    }
  };

  if (availableTransitions.length === 0) {
    return null; // Không có action nào có thể thực hiện
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {availableTransitions.map((transition) => (
          <button
            key={transition.action}
            onClick={() => openModal(transition)}
            className="inline-flex items-center px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
            title={transition.text}
          >
            {getActionIcon(transition.action)}
            <span className="ml-1">{transition.text}</span>
          </button>
        ))}
      </div>

      {/* Action Modal */}
      {showModal && selectedAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-2 mb-4">
              {getActionIcon(selectedAction.action, 24)}
              <h3 className="text-lg font-bold text-gray-900">
                {selectedAction.text}
              </h3>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">
                Đơn hàng: <strong>#{order.orderNumber || order.id}</strong>
              </p>

              {/* Ship Order - Requires tracking info */}
              {selectedAction.action === "ship" && (
                <>
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã vận đơn <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={modalData.trackingNumber}
                      onChange={(e) =>
                        setModalData({
                          ...modalData,
                          trackingNumber: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="VD: VN12345678"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nhà vận chuyển <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={modalData.carrier}
                      onChange={(e) =>
                        setModalData({ ...modalData, carrier: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Chọn nhà vận chuyển</option>
                      <option value="GHN">Giao Hàng Nhanh (GHN)</option>
                      <option value="GHTK">Giao Hàng Tiết Kiệm (GHTK)</option>
                      <option value="VNPost">Bưu điện Việt Nam</option>
                      <option value="JT">J&T Express</option>
                      <option value="Ninja">Ninja Van</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày giao dự kiến
                    </label>
                    <input
                      type="date"
                      value={modalData.estimatedDelivery}
                      onChange={(e) =>
                        setModalData({
                          ...modalData,
                          estimatedDelivery: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </>
              )}

              {/* Notes field for most actions */}
              {selectedAction.action !== "confirm" &&
                selectedAction.action !== "deliver" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ghi chú{" "}
                      {selectedAction.action === "ship" ? "(tùy chọn)" : ""}
                    </label>
                    <textarea
                      value={modalData.notes}
                      onChange={(e) =>
                        setModalData({ ...modalData, notes: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      rows="3"
                      placeholder="Thêm ghi chú về trạng thái này..."
                    />
                  </div>
                )}

              {/* Confirm/Deliver - No extra fields */}
              {(selectedAction.action === "confirm" ||
                selectedAction.action === "deliver") && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    Bạn có chắc chắn muốn {selectedAction.text.toLowerCase()}?
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                disabled={loading}
              >
                Hủy
              </button>
              <button
                onClick={handleAction}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Helper function to get icon for each action
const getActionIcon = (action, size = 16) => {
  const iconProps = { size, className: "flex-shrink-0" };

  const icons = {
    confirm: <CheckCircle {...iconProps} />,
    process: <Package {...iconProps} />,
    pack: <Package {...iconProps} />,
    ship: <Truck {...iconProps} />,
    outForDelivery: <MapPin {...iconProps} />,
    deliver: <CheckCircle {...iconProps} />,
  };

  return icons[action] || <CheckCircle {...iconProps} />;
};

export default OrderWorkflowActions;
