/**
 * ==========================================
 * ORDER & NOTIFICATION ENUMS
 * ==========================================
 * Đồng bộ với Backend ASP.NET Core Enums
 */

/**
 * ORDER STATUS ENUM
 * Các trạng thái đơn hàng theo workflow
 */
export const OrderStatus = {
  PENDING: 1, // Đang chờ xử lý
  CONFIRMED: 2, // Đã xác nhận
  PROCESSING: 3, // Đang xử lý
  PACKED: 4, // Đã đóng gói
  SHIPPED: 5, // Đã giao cho vận chuyển
  OUT_FOR_DELIVERY: 6, // Đang giao hàng
  DELIVERED: 7, // Đã giao hàng
  CANCELLED: 8, // Đã hủy
  RETURNED: 9, // Đã trả hàng
  REFUNDED: 10, // Đã hoàn tiền
  COMPLETED: 11, // Hoàn tất (Customer đã xác nhận nhận hàng)
};

/**
 * Map status number to text (Vietnamese)
 */
export const OrderStatusText = {
  [OrderStatus.PENDING]: "Chờ xử lý",
  [OrderStatus.CONFIRMED]: "Đã xác nhận",
  [OrderStatus.PROCESSING]: "Đang xử lý",
  [OrderStatus.PACKED]: "Đã đóng gói",
  [OrderStatus.SHIPPED]: "Đã giao vận chuyển",
  [OrderStatus.OUT_FOR_DELIVERY]: "Đang giao hàng",
  [OrderStatus.DELIVERED]: "Đã giao hàng",
  [OrderStatus.CANCELLED]: "Đã hủy",
  [OrderStatus.RETURNED]: "Đã trả hàng",
  [OrderStatus.REFUNDED]: "Đã hoàn tiền",
  [OrderStatus.COMPLETED]: "Hoàn tất",
};

/**
 * Map status to color classes (Tailwind CSS)
 */
export const OrderStatusColor = {
  [OrderStatus.PENDING]: "bg-yellow-100 text-yellow-800 border-yellow-200",
  [OrderStatus.CONFIRMED]: "bg-blue-100 text-blue-800 border-blue-200",
  [OrderStatus.PROCESSING]: "bg-indigo-100 text-indigo-800 border-indigo-200",
  [OrderStatus.PACKED]: "bg-purple-100 text-purple-800 border-purple-200",
  [OrderStatus.SHIPPED]: "bg-cyan-100 text-cyan-800 border-cyan-200",
  [OrderStatus.OUT_FOR_DELIVERY]:
    "bg-orange-100 text-orange-800 border-orange-200",
  [OrderStatus.DELIVERED]: "bg-green-100 text-green-800 border-green-200",
  [OrderStatus.CANCELLED]: "bg-red-100 text-red-800 border-red-200",
  [OrderStatus.RETURNED]: "bg-gray-100 text-gray-800 border-gray-200",
  [OrderStatus.REFUNDED]: "bg-emerald-100 text-emerald-800 border-emerald-200",
  [OrderStatus.COMPLETED]: "bg-teal-100 text-teal-800 border-teal-200",
};

/**
 * PAYMENT STATUS ENUM
 */
export const PaymentStatus = {
  PENDING: 1, // Chờ thanh toán
  CONFIRMED: 2, // Đã xác nhận thanh toán
  PAID: 3, // Đã thanh toán
  FAILED: 4, // Thanh toán thất bại
  REFUNDED: 5, // Đã hoàn tiền
  CANCELLED: 6, // Đã hủy
};

export const PaymentStatusText = {
  [PaymentStatus.PENDING]: "Chờ thanh toán",
  [PaymentStatus.CONFIRMED]: "Đã xác nhận",
  [PaymentStatus.PAID]: "Đã thanh toán",
  [PaymentStatus.FAILED]: "Thất bại",
  [PaymentStatus.REFUNDED]: "Đã hoàn tiền",
  [PaymentStatus.CANCELLED]: "Đã hủy",
};

/**
 * NOTIFICATION TYPE ENUM
 * Các loại thông báo trong hệ thống
 */
export const NotificationType = {
  ORDER: 1, // Thông báo về đơn hàng
  SYSTEM: 2, // Thông báo hệ thống
  PROMOTION: 3, // Thông báo khuyến mãi
  ACCOUNT: 4, // Thông báo tài khoản
};

export const NotificationTypeText = {
  [NotificationType.ORDER]: "Đơn hàng",
  [NotificationType.SYSTEM]: "Hệ thống",
  [NotificationType.PROMOTION]: "Khuyến mãi",
  [NotificationType.ACCOUNT]: "Tài khoản",
};

/**
 * Map notification type to icon and color
 */
export const NotificationTypeConfig = {
  [NotificationType.ORDER]: {
    icon: "Package",
    color: "text-blue-600 bg-blue-50",
  },
  [NotificationType.SYSTEM]: {
    icon: "Settings",
    color: "text-gray-600 bg-gray-50",
  },
  [NotificationType.PROMOTION]: {
    icon: "Gift",
    color: "text-purple-600 bg-purple-50",
  },
  [NotificationType.ACCOUNT]: {
    icon: "User",
    color: "text-green-600 bg-green-50",
  },
};

/**
 * PAYMENT METHOD ENUM
 */
export const PaymentMethod = {
  COD: "COD", // Thanh toán khi nhận hàng
  CREDIT_CARD: "CreditCard",
  BANK_TRANSFER: "BankTransfer",
  E_WALLET: "EWallet",
  PAYPAL: "PayPal",
};

export const PaymentMethodText = {
  [PaymentMethod.COD]: "Thanh toán khi nhận hàng",
  [PaymentMethod.CREDIT_CARD]: "Thẻ tín dụng",
  [PaymentMethod.BANK_TRANSFER]: "Chuyển khoản ngân hàng",
  [PaymentMethod.E_WALLET]: "Ví điện tử",
  [PaymentMethod.PAYPAL]: "PayPal",
};

/**
 * Utility functions
 */

/**
 * Get status info by status code
 * @param {number} statusCode
 * @returns {{text: string, color: string}}
 */
export const getOrderStatusInfo = (statusCode) => {
  return {
    text: OrderStatusText[statusCode] || "Không xác định",
    color: OrderStatusColor[statusCode] || "bg-gray-100 text-gray-800",
  };
};

/**
 * Check if order can be cancelled (by customer)
 * Customer can only cancel when order is still PENDING (not yet confirmed by shop)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canCancelOrder = (statusCode) => {
  return statusCode === OrderStatus.PENDING;
};

/**
 * Check if order can be confirmed (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canConfirmOrder = (statusCode) => {
  return statusCode === OrderStatus.PENDING;
};

/**
 * Check if order can be processed (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canProcessOrder = (statusCode) => {
  return statusCode === OrderStatus.CONFIRMED;
};

/**
 * Check if order can be packed (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canPackOrder = (statusCode) => {
  return statusCode === OrderStatus.PROCESSING;
};

/**
 * Check if order can be shipped (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canShipOrder = (statusCode) => {
  return statusCode === OrderStatus.PACKED;
};

/**
 * Check if order can be set to out for delivery (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canSetOutForDelivery = (statusCode) => {
  return statusCode === OrderStatus.SHIPPED;
};

/**
 * Check if order can be delivered (Admin/Staff only)
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canDeliverOrder = (statusCode) => {
  return statusCode === OrderStatus.OUT_FOR_DELIVERY;
};

/**
 * Check if customer can confirm delivery
 * @param {number} statusCode
 * @returns {boolean}
 */
export const canCustomerConfirmDelivery = (statusCode) => {
  return statusCode === OrderStatus.DELIVERED;
};

/**
 * Get next available status transitions for admin/staff
 * @param {number} currentStatus
 * @returns {Array<{status: number, text: string, action: string}>}
 */
export const getAvailableStatusTransitions = (currentStatus) => {
  const transitions = [];

  if (canConfirmOrder(currentStatus)) {
    transitions.push({
      status: OrderStatus.CONFIRMED,
      text: "Xác nhận đơn hàng",
      action: "confirm",
    });
  }

  if (canProcessOrder(currentStatus)) {
    transitions.push({
      status: OrderStatus.PROCESSING,
      text: "Bắt đầu xử lý",
      action: "process",
    });
  }

  if (canPackOrder(currentStatus)) {
    transitions.push({
      status: OrderStatus.PACKED,
      text: "Đóng gói xong",
      action: "pack",
    });
  }

  if (canShipOrder(currentStatus)) {
    transitions.push({
      status: OrderStatus.SHIPPED,
      text: "Giao cho vận chuyển",
      action: "ship",
    });
  }

  if (canSetOutForDelivery(currentStatus)) {
    transitions.push({
      status: OrderStatus.OUT_FOR_DELIVERY,
      text: "Đang giao hàng",
      action: "outForDelivery",
    });
  }

  if (canDeliverOrder(currentStatus)) {
    transitions.push({
      status: OrderStatus.DELIVERED,
      text: "Đã giao hàng",
      action: "deliver",
    });
  }

  return transitions;
};
