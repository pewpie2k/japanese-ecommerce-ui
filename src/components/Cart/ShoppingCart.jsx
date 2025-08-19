import React, { useState, useEffect } from "react";
import "./cart-styles.css";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Trash2,
  RefreshCw,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/dataTransform";
import { useCartManagement } from "../../hooks/useCartManagement";
import { useAuth } from "../../hooks/useAuth";
import CartSummary from "./CartSummary";
import QuantitySelector from "./QuantitySelector";

const ShoppingCart = ({ isOpen, onClose, className = "" }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, loading, error, actions, analytics, performance } =
    useCartManagement();
  const [notifications, setNotifications] = useState([]);
  const [pendingRemoval, setPendingRemoval] = useState(null);

  // ✅ NEW: Enhanced state management
  const [animatingItems, setAnimatingItems] = useState(new Set());
  const [optimisticUpdates, setOptimisticUpdates] = useState(new Map());
  const [showRecommendations, setShowRecommendations] = useState(false);

  // 🔧 FIX: Notification collapse state
  const [isNotificationsExpanded, setIsNotificationsExpanded] = useState(false);
  const [notificationHeight, setNotificationHeight] = useState("auto");

  // Debug log cart items (console only)
  console.log("🛒 ShoppingCart component cart:", cart);
  console.log("🛒 Cart performance:", performance);
  console.log("🛒 Cart validation:", analytics.validation);

  // ✅ NEW: Enhanced notification system with auto-collapse
  const addNotification = (type, message, options = {}) => {
    const notification = {
      id: Date.now() + Math.random(),
      type,
      message,
      timestamp: Date.now(),
      ...options,
    };

    setNotifications((prev) => {
      const newNotifications = [...prev, notification];

      // 🔧 FIX: Auto-expand if first notification, but limit to 2 visible
      if (prev.length === 0) {
        setIsNotificationsExpanded(true);
      } else if (newNotifications.length > 2 && !isNotificationsExpanded) {
        // Keep collapsed if we have many notifications
        setIsNotificationsExpanded(false);
      }

      return newNotifications;
    });

    // Auto-remove logic
    if (type !== "confirm" && !options.persistent) {
      setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((n) => n.id !== notification.id)
        );
      }, options.duration || 3000);
    }

    return notification.id;
  };

  // 🔧 FIX: Calculate notification display count
  const getDisplayedNotifications = () => {
    if (isNotificationsExpanded) {
      return notifications;
    }
    // Show max 2 notifications when collapsed
    return notifications.slice(-2);
  };

  // ✅ NEW: Watch for cart validation issues
  useEffect(() => {
    if (
      analytics.validation &&
      !analytics.validation.isValid &&
      cart.hasItems
    ) {
      const { issues } = analytics.validation;

      issues.forEach((issue) => {
        if (issue.type === "stock_exceeded") {
          addNotification(
            "warning",
            `${issue.productName}: Chỉ còn ${issue.available} sản phẩm`,
            { persistent: true }
          );
        }
      });
    }
  }, [analytics.validation, cart.hasItems]);

  // ✅ NEW: Show recommendations periodically
  useEffect(() => {
    if (cart.hasItems && analytics.recommendations.length > 0) {
      const timer = setTimeout(() => {
        setShowRecommendations(true);
        // Auto-hide after 10 seconds
        setTimeout(() => setShowRecommendations(false), 10000);
      }, 5000); // Show after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [cart.hasItems, analytics.recommendations.length]);

  const handleRemoveItem = async (item) => {
    const productName =
      item.productName || item.product?.name || "sản phẩm này";

    // Set pending removal for confirmation notification
    setPendingRemoval(item);

    // Add confirmation notification
    addNotification(
      "confirm",
      `Bạn có chắc muốn xóa "${productName}" khỏi giỏ hàng?`
    );
  };

  const confirmRemoveItem = async (item) => {
    try {
      // Clear confirmation notification first
      setNotifications((prev) => prev.filter((n) => n.type !== "confirm"));
      setPendingRemoval(null);

      const result = await actions.removeItem(item.productId, true);

      if (result.success) {
        addNotification(
          "success",
          result.message || "Đã xóa sản phẩm khỏi giỏ hàng"
        );
      } else {
        addNotification("error", result.message || "Không thể xóa sản phẩm");
      }
    } catch (error) {
      console.error("Error removing item:", error);
      addNotification("error", "Không thể xóa sản phẩm");
    }
  };

  const cancelRemoval = () => {
    setPendingRemoval(null);
    // Remove any confirmation notifications
    setNotifications((prev) => prev.filter((n) => n.type !== "confirm"));
  };

  // ✅ NEW: Enhanced handleQuantityUpdate with animations
  const handleQuantityUpdate = async (
    productId,
    newQuantity,
    currentQuantity
  ) => {
    if (newQuantity < 1 || newQuantity === currentQuantity) return;

    try {
      // ✅ NEW: Animation state
      setAnimatingItems((prev) => new Set(prev).add(productId));

      // ✅ NEW: Optimistic update for instant UI feedback
      setOptimisticUpdates((prev) =>
        new Map(prev).set(productId, {
          quantity: newQuantity,
          previousQuantity: currentQuantity,
          timestamp: Date.now(),
        })
      );

      const result = await actions.updateItem(productId, newQuantity);

      if (!result.success) {
        // Rollback optimistic update
        setOptimisticUpdates((prev) => {
          const newMap = new Map(prev);
          newMap.delete(productId);
          return newMap;
        });

        addNotification(
          "error",
          result.message || "Không thể cập nhật số lượng"
        );
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      addNotification("error", "Không thể cập nhật số lượng");

      // Rollback optimistic update
      setOptimisticUpdates((prev) => {
        const newMap = new Map(prev);
        newMap.delete(productId);
        return newMap;
      });
    } finally {
      // ✅ NEW: Remove animation state
      setTimeout(() => {
        setAnimatingItems((prev) => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });

        // Clear optimistic update after animation
        setOptimisticUpdates((prev) => {
          const newMap = new Map(prev);
          newMap.delete(productId);
          return newMap;
        });
      }, 300);
    }
  };

  const handleClearCart = async () => {
    try {
      const result = await actions.clearAll(false);

      if (result.requiresConfirmation) {
        const confirmed = window.confirm(result.message);
        if (confirmed) {
          const finalResult = await actions.clearAll(true);
          if (finalResult.success) {
            addNotification("success", finalResult.message);
          }
        }
      } else if (result.success) {
        addNotification("success", result.message);
      }
    } catch (error) {
      console.error("Error clearing cart:", error);
      addNotification("error", "Không thể xóa giỏ hàng");
    }
  };

  const handleCheckout = () => {
    if (cart.isEmpty) {
      addNotification("warning", "Giỏ hàng trống");
      return;
    }

    // ✅ NEW: Validate cart before checkout
    if (!analytics.validation.isValid) {
      addNotification("error", "Vui lòng kiểm tra lại sản phẩm trong giỏ hàng");
      return;
    }

    if (cart.isGuestCart && !user) {
      // Redirect to login with cart preservation
      navigate("/auth?redirect=checkout");
    } else {
      navigate("/checkout");
    }

    onClose && onClose();
  };

  const handleContinueShopping = () => {
    navigate("/products");
    onClose && onClose();
  };

  // ✅ NEW: Emergency recovery
  const handleEmergencyRecover = async () => {
    addNotification("info", "Đang khôi phục giỏ hàng...");
    const result = await actions.emergencyRecover();

    if (result.success) {
      addNotification(
        "success",
        `Đã khôi phục giỏ hàng từ ${
          result.method === "backup" ? "bản sao cục bộ" : "máy chủ"
        }`
      );
    } else {
      addNotification("error", "Không thể khôi phục giỏ hàng");
    }
  };

  if (!isOpen) return null;

  const displayedNotifications = getDisplayedNotifications();
  const hasHiddenNotifications =
    notifications.length > displayedNotifications.length;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar Cart */}
      <div
        className={`fixed top-0 right-0 h-screen w-96 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Enhanced Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2" />
            Giỏ hàng
            {cart.hasItems && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {cart.itemCount}
              </span>
            )}
            {/* Performance indicator */}
            {performance.pendingUpdates > 0 && (
              <RefreshCw className="w-4 h-4 ml-2 animate-spin text-blue-500" />
            )}
          </h2>
          <div className="flex items-center space-x-2">
            {/* Emergency recovery button */}
            {error && (
              <button
                onClick={handleEmergencyRecover}
                className="p-1 hover:bg-red-100 rounded-full transition-colors"
                title="Khôi phục giỏ hàng"
              >
                <RefreshCw className="w-4 h-4 text-red-500" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors"
              aria-label="Đóng giỏ hàng"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* 🔧 FIX: Optimized Recommendations Banner */}
        {showRecommendations && analytics.recommendations.length > 0 && (
          <div className="bg-blue-50 border-b border-blue-200 p-2 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h4 className="text-xs font-medium text-blue-800 mb-1">
                  💡 Gợi ý cho bạn
                </h4>
                <p className="text-xs text-blue-600">
                  {analytics.recommendations[0].message}
                </p>
              </div>
              <button
                onClick={() => setShowRecommendations(false)}
                className="text-blue-400 hover:text-blue-600 p-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* 🔧 FIX: Optimized Notifications with Collapsible Design */}
        {notifications.length > 0 && (
          <div className="border-b border-gray-100 flex-shrink-0">
            {/* 🔧 FIX: Notification Header with Collapse Button */}
            {notifications.length > 2 && (
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                <button
                  onClick={() =>
                    setIsNotificationsExpanded(!isNotificationsExpanded)
                  }
                  className="flex items-center justify-between w-full text-sm text-gray-600 hover:text-gray-800"
                >
                  <span>
                    {notifications.length} thông báo
                    {hasHiddenNotifications && !isNotificationsExpanded
                      ? ` (hiển thị ${displayedNotifications.length})`
                      : ""}
                  </span>
                  {isNotificationsExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}

            {/* 🔧 FIX: Constrained Notification List */}
            <div
              className={`
                overflow-y-auto transition-all duration-200 ease-in-out
                ${
                  notifications.length <= 2
                    ? "max-h-32"
                    : isNotificationsExpanded
                    ? "max-h-40"
                    : "max-h-24"
                }
              `}
            >
              <div className="p-3 space-y-2">
                {displayedNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-2 rounded-lg text-sm transition-all duration-200 ${
                      notification.type === "success"
                        ? "bg-green-100 text-green-800 border border-green-200"
                        : notification.type === "error"
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : notification.type === "warning"
                        ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                        : notification.type === "confirm"
                        ? "bg-orange-100 text-orange-800 border border-orange-200"
                        : "bg-blue-100 text-blue-800 border border-blue-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex-1 flex items-start text-xs leading-relaxed">
                        {notification.type === "warning" && (
                          <AlertTriangle className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                        )}
                        {notification.message}
                      </span>
                      {notification.type === "confirm" && pendingRemoval && (
                        <div className="flex space-x-1 ml-2 flex-shrink-0">
                          <button
                            onClick={() => confirmRemoveItem(pendingRemoval)}
                            className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
                          >
                            Xóa
                          </button>
                          <button
                            onClick={cancelRemoval}
                            className="px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600 transition-colors"
                          >
                            Hủy
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/*Main Content with Proper Flex Layout */}
        <div className="flex flex-col h-full overflow-hidden">
          {/* Loading State */}
          {loading && (
            <div className="flex-1 flex items-center justify-center min-h-0">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-3"></div>
                <p className="text-gray-600">Đang cập nhật giỏ hàng...</p>
                {/* ✅ NEW: Performance info */}
                {performance.pendingUpdates > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {performance.pendingUpdates} cập nhật đang chờ xử lý
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex-1 flex items-center justify-center p-4 min-h-0">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
                <p className="text-red-600 mb-3 text-sm">
                  Có lỗi xảy ra: {error}
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => window.location.reload()}
                    className="block w-full px-3 py-2 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
                  >
                    Tải lại trang
                  </button>
                  <button
                    onClick={handleEmergencyRecover}
                    className="block w-full px-3 py-2 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 transition-colors"
                  >
                    Khôi phục giỏ hàng
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Empty Cart */}
          {!loading && cart.isEmpty && (
            <div className="flex-1 flex items-center justify-center p-4 min-h-0">
              <div className="text-center">
                <div className="text-6xl mb-4 animate-bounce">🛒</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Giỏ hàng trống
                </h3>
                <p className="text-gray-600 mb-4">
                  Hãy thêm một số sản phẩm tuyệt vời!
                </p>
                <button
                  onClick={handleContinueShopping}
                  className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          )}

          {/* Cart Items with Proper Scrolling */}
          {!loading && cart.hasItems && (
            <>
              {/* Items Container với flex-1 và overflow handling */}
              <div className="flex-1 min-h-0 flex flex-col">
                {/* Items List - Scrollable */}
                <div className="flex-1 overflow-y-auto p-4 py-2">
                  <div className="space-y-3">
                    {cart.items.map((item) => {
                      const productName =
                        item.productName ||
                        item.product?.name ||
                        "Unknown Product";
                      const productImage =
                        item.productImage ||
                        item.product?.mainImage ||
                        "/images/default-product.svg";
                      const unitPrice = item.unitPrice || 0;

                      // ✅ NEW: Check for optimistic updates
                      const optimisticUpdate = optimisticUpdates.get(
                        item.productId
                      );
                      const displayQuantity =
                        optimisticUpdate?.quantity ?? item.quantity;
                      const totalPrice = optimisticUpdate
                        ? unitPrice * optimisticUpdate.quantity
                        : item.totalPrice || unitPrice * item.quantity;

                      // ✅ NEW: Animation and state classes
                      const isAnimating = animatingItems.has(item.productId);
                      const isOptimistic = optimisticUpdate !== undefined;
                      const hasStockIssue =
                        item.product?.stock !== undefined &&
                        displayQuantity > item.product.stock;

                      return (
                        <div
                          key={item.id || item.productId}
                          className={`
                            flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 ease-in-out
                            ${
                              isAnimating
                                ? "scale-95 bg-blue-50 ring-1 ring-blue-200"
                                : "scale-100 bg-gray-50"
                            }
                            ${isOptimistic ? "ring-1 ring-blue-200" : ""}
                            ${
                              hasStockIssue
                                ? "ring-1 ring-red-200 bg-red-50"
                                : ""
                            }
                          `}
                        >
                          {/* 🔧 FIX: Smaller Product Image */}
                          <div className="flex-shrink-0 relative">
                            <img
                              src={productImage}
                              alt={productName}
                              className="w-12 h-12 object-cover rounded-md transition-transform duration-200 hover:scale-105"
                              loading="lazy"
                              onError={(e) => {
                                e.target.src = "/images/default-product.svg";
                              }}
                            />
                            {/* Loading overlay */}
                            {isOptimistic && (
                              <div className="absolute inset-0 bg-white bg-opacity-50 rounded-md flex items-center justify-center">
                                <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />
                              </div>
                            )}
                            {/* Stock warning indicator */}
                            {hasStockIssue && (
                              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                                <AlertTriangle className="w-2 h-2 text-white" />
                              </div>
                            )}
                          </div>

                          {/* 🔧 FIX: Compact Product Details */}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 truncate hover:text-red-600 transition-colors">
                              {productName}
                            </h4>
                            <p className="text-xs text-gray-600">
                              {formatPrice(unitPrice)}
                            </p>

                            {/* 🔧 FIX: Compact metadata */}
                            <div className="flex items-center space-x-1 mt-1">
                              {item.product?.stock !== undefined && (
                                <span
                                  className={`text-xs px-1 py-0.5 rounded ${
                                    item.product.stock <= 5
                                      ? "text-red-600 bg-red-50"
                                      : item.product.stock <= 10
                                      ? "text-orange-600 bg-orange-50"
                                      : "text-green-600 bg-green-50"
                                  }`}
                                >
                                  Còn {item.product.stock}
                                </span>
                              )}
                            </div>

                            {/* 🔧 FIX: Compact Quantity Controls */}
                            <div className="flex items-center mt-2 space-x-1">
                              <button
                                onClick={() =>
                                  handleQuantityUpdate(
                                    item.productId,
                                    displayQuantity - 1,
                                    item.quantity
                                  )
                                }
                                disabled={displayQuantity <= 1 || isAnimating}
                                className={`
                                  w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full 
                                  hover:bg-gray-300 disabled:opacity-50 transition-all duration-200
                                  ${isAnimating ? "animate-pulse" : ""}
                                `}
                              >
                                <Minus className="w-3 h-3" />
                              </button>

                              {/* 🔧 FIX: Compact quantity display */}
                              <div className="flex flex-col items-center">
                                <span
                                  className={`
                                  text-sm font-medium px-2 min-w-[30px] text-center
                                  transition-all duration-200
                                  ${
                                    isOptimistic
                                      ? "text-blue-600 scale-110"
                                      : "text-gray-900"
                                  }
                                  ${hasStockIssue ? "text-red-600" : ""}
                                `}
                                >
                                  {displayQuantity}
                                </span>
                                {isOptimistic && (
                                  <span className="text-xs text-blue-500">
                                    ...
                                  </span>
                                )}
                              </div>

                              <button
                                onClick={() =>
                                  handleQuantityUpdate(
                                    item.productId,
                                    displayQuantity + 1,
                                    item.quantity
                                  )
                                }
                                disabled={
                                  isAnimating ||
                                  (item.product?.stock &&
                                    displayQuantity >= item.product.stock)
                                }
                                className={`
                                  w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full 
                                  hover:bg-gray-300 disabled:opacity-50 transition-all duration-200
                                  ${isAnimating ? "animate-pulse" : ""}
                                `}
                              >
                                <Plus className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() => handleRemoveItem(item)}
                                disabled={isAnimating}
                                className="p-1 text-gray-400 hover:text-red-500 transition-colors ml-1"
                                title="Xóa khỏi giỏ hàng"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          {/* 🔧 FIX: Compact Price Display */}
                          <div className="text-right">
                            <p
                              className={`
                              text-sm font-semibold transition-all duration-200
                              ${
                                isOptimistic
                                  ? "text-blue-600 scale-105"
                                  : "text-gray-900"
                              }
                            `}
                            >
                              {formatPrice(totalPrice)}
                            </p>

                            {/* Unit price */}
                            {displayQuantity > 1 && (
                              <p className="text-xs text-gray-500">
                                {formatPrice(unitPrice)}/cái
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 🔧 FIX: Fixed Footer - Always Visible */}
                <div className="border-t border-gray-200 bg-white flex-shrink-0">
                  {/* 🔧 FIX: Compact Cart Statistics */}
                  {analytics.stats.uniqueItems > 3 && (
                    <div className="bg-blue-50 mx-4 mt-3 rounded-lg p-2">
                      <div className="grid grid-cols-2 gap-2 text-xs text-blue-600">
                        <div>SP: {analytics.stats.uniqueItems}</div>
                        <div>
                          TB: {formatPrice(analytics.stats.averageItemPrice)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 🔧 FIX: Compact Price Summary */}
                  <div className="p-4 space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Tạm tính:</span>
                        <span>
                          {formatPrice(
                            cart.total ||
                              cart.items.reduce(
                                (total, item) =>
                                  total +
                                  (item.totalPrice ||
                                    item.unitPrice * item.quantity),
                                0
                              )
                          )}
                        </span>
                      </div>

                      {/* Estimated shipping */}
                      {analytics.stats.estimatedShipping > 0 && (
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Phí VC:</span>
                          <span>
                            {formatPrice(analytics.stats.estimatedShipping)}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-lg font-semibold border-t pt-2">
                        <span>Tổng:</span>
                        <span className="text-red-600">
                          {formatPrice(
                            (cart.totalAmount || cart.total) +
                              (analytics.stats.estimatedShipping || 0)
                          )}
                        </span>
                      </div>
                    </div>

                    {/* 🔧 FIX: Compact Validation warnings */}
                    {!analytics.validation.isValid && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                        <div className="flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          <span className="text-xs text-red-800 font-medium">
                            Có vấn đề với giỏ hàng
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 🔧 FIX: Compact Action Buttons */}
                    <div className="space-y-2">
                      <button
                        onClick={handleCheckout}
                        className={`
                          w-full py-3 px-4 rounded-lg font-medium transition-all duration-200
                          ${
                            analytics.validation.isValid
                              ? "bg-red-500 text-white hover:bg-red-600 hover:scale-105"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
                          }
                        `}
                        disabled={cart.isEmpty || !analytics.validation.isValid}
                      >
                        {analytics.validation.isValid
                          ? "Thanh toán"
                          : "Kiểm tra giỏ hàng"}
                      </button>

                      <div className="flex space-x-2">
                        <button
                          onClick={handleContinueShopping}
                          className="flex-1 bg-gray-200 text-gray-800 py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                        >
                          Tiếp tục mua sắm
                        </button>

                        <button
                          onClick={handleClearCart}
                          className="flex-1 bg-gray-200 text-gray-800 py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                          disabled={cart.isEmpty}
                        >
                          Xóa toàn bộ
                        </button>
                      </div>
                    </div>

                    {/* 🔧 FIX: Compact Guest cart notice */}
                    {cart.isGuestCart && !user && (
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-2">
                        <p className="text-sm text-blue-800 font-medium mb-1">
                          💡 Đăng nhập để lưu giỏ hàng!
                        </p>
                        <button
                          onClick={() => navigate("/auth")}
                          className="w-full text-sm bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 transition-colors"
                        >
                          Đăng nhập ngay
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ShoppingCart;
