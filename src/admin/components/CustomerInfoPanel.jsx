import React, { useEffect, useState } from "react";
import { Card, Spin } from "antd";
import { ShoppingCart, Package, Crown, TrendingUp } from "lucide-react";
import { adminApiClient } from "../services/api/AdminApiClient";

// Đồng bộ style hạng thành viên với giao diện quản lý người dùng
const getTierConfig = (tier) => {
  const tierValue =
    typeof tier === "number"
      ? tier === 5
        ? "Diamond"
        : tier === 4
        ? "Platinum"
        : tier === 3
        ? "Gold"
        : tier === 2
        ? "Silver"
        : "Bronze"
      : tier || "Bronze";

  const configs = {
    Diamond: {
      label: "Diamond",
      gradient: "bg-gradient-to-r from-cyan-400 to-blue-500",
      text: "text-white",
      ring: "ring-cyan-400/50",
    },
    Platinum: {
      label: "Platinum",
      gradient: "bg-gradient-to-r from-slate-400 to-slate-500",
      text: "text-white",
      ring: "ring-slate-300/50",
    },
    Gold: {
      label: "Gold",
      gradient: "bg-gradient-to-r from-yellow-400 to-amber-500",
      text: "text-gray-900",
      ring: "ring-amber-300/50",
    },
    Silver: {
      label: "Silver",
      gradient: "bg-gradient-to-r from-slate-300 to-slate-400",
      text: "text-gray-900",
      ring: "ring-slate-200/50",
    },
    Bronze: {
      label: "Bronze",
      gradient: "bg-gradient-to-r from-amber-600 to-orange-600",
      text: "text-white",
      ring: "ring-orange-300/50",
    },
  };
  return configs[tierValue] || configs.Bronze;
};

const CustomerInfoPanel = ({ conversation }) => {
  const [customerData, setCustomerData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!conversation) {
      setCustomerData(null);
      return;
    }

    const fetchCustomerInfo = async () => {
      setLoading(true);
      try {
        // Lấy thông tin customer từ conversation
        const customerId = conversation.customerId || conversation.CustomerId;
        
        if (!customerId) {
          setCustomerData(null);
          setLoading(false);
          return;
        }

        let userData = null;
        let ordersData = [];

        // Thử gọi API admin/users để lấy thông tin chi tiết
        try {
          const response = await adminApiClient.get(`/admin/users/${customerId}`);
          userData = response?.data || response;
        } catch (err) {
          console.warn("Could not fetch user from admin/users, using conversation data:", err.message);
          // Fallback: sử dụng thông tin từ conversation
          userData = {
            id: customerId,
            firstName: conversation.customerName || conversation.CustomerName || "Khách hàng",
            lastName: "",
            email: conversation.customerEmail || conversation.CustomerEmail || "",
            tier: "Bronze",
            totalSpent: 0,
            totalOrders: 0,
          };
        }

        // Lấy danh sách đơn hàng gần đây
        try {
          const ordersResponse = await adminApiClient.get(`/orders/user/${customerId}?pageSize=5&page=1`);
          ordersData = ordersResponse?.data?.items || ordersResponse?.items || [];
        } catch (err) {
          console.warn("Could not fetch orders:", err.message);
          ordersData = [];
        }

        setCustomerData({
          ...userData,
          recentOrders: ordersData,
        });
      } catch (error) {
        console.error("Error fetching customer info:", error);
        // Fallback: hiển thị thông tin cơ bản từ conversation
        setCustomerData({
          firstName: conversation.customerName || conversation.CustomerName || "Khách hàng",
          email: conversation.customerEmail || conversation.CustomerEmail || "",
          tier: "Bronze",
          totalSpent: 0,
          totalOrders: 0,
          recentOrders: [],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerInfo();
  }, [conversation]);

  if (!conversation) {
    return (
      <div style={{ width: 350, padding: 24, textAlign: "center", color: "#999" }}>
        <Package size={48} style={{ opacity: 0.3, margin: "0 auto 16px" }} />
        <p>Chọn một hội thoại để xem thông tin khách hàng</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ width: 350, padding: 24, textAlign: "center" }}>
        <Spin size="large" />
        <p style={{ marginTop: 16, color: "#666" }}>Đang tải thông tin...</p>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div style={{ width: 350, padding: 24, textAlign: "center", color: "#999" }}>
        <p>Không tìm thấy thông tin khách hàng</p>
      </div>
    );
  }

  const tierConfig = getTierConfig(customerData.tier);
  // Tạm thời sử dụng TotalSpent để tính tiến độ nâng hạng (client-side mapping)
  const tierThresholds = {
    Bronze: 0,
    Silver: 2_000_000,
    Gold: 10_000_000,
    Platinum: 30_000_000,
    Diamond: 60_000_000,
  };
  const orderedTiers = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];
  const currentTierLabel = typeof customerData.tier === "number" ? getTierConfig(customerData.tier).label : (customerData.tier || "Bronze");
  const totalSpentValue = customerData.totalSpent || 0;
  const currentIndex = orderedTiers.indexOf(currentTierLabel) === -1 ? 0 : orderedTiers.indexOf(currentTierLabel);
  const nextTier = currentIndex < orderedTiers.length - 1 ? orderedTiers[currentIndex + 1] : null;
  const currentThreshold = tierThresholds[currentTierLabel] ?? 0;
  const nextThreshold = nextTier ? tierThresholds[nextTier] : currentThreshold;
  const spanForTier = nextThreshold - currentThreshold || 1;
  const progressed = Math.max(0, totalSpentValue - currentThreshold);
  const percentRaw = nextTier ? Math.min(100, Math.round((progressed / spanForTier) * 100)) : 100;
  const remainingAmount = nextTier ? Math.max(0, nextThreshold - totalSpentValue) : 0;
  const totalSpent = customerData.totalSpent || 0;
  const totalOrders = customerData.totalOrders || 0;
  const recentOrders = customerData.recentOrders || [];

  return (
    <div style={{ width: 350, overflowY: "auto", maxHeight: "calc(100vh - 150px)" }}>
      <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>Thông tin khách hàng</h3>

      {/* Card thông tin cơ bản */}
      <Card style={{ marginBottom: 16, borderRadius: 16, boxShadow: "0 4px 16px rgba(0,0,0,0.06)", padding: 0 }}>
        <div style={{ padding: 20, textAlign: "center" }}>
          <div className={`relative mx-auto mb-4 w-24 h-24 rounded-full ${tierConfig.gradient} ${tierConfig.text} flex items-center justify-center shadow-lg ring-4 ${tierConfig.ring}`}> 
            <span className="text-3xl font-bold drop-shadow-sm">
              {(customerData.firstName || customerData.email || "?").charAt(0).toUpperCase()}
            </span>
            <div className="absolute -bottom-2 right-0 bg-white rounded-full p-1 shadow-md">
              <Crown size={18} className="text-yellow-500" />
            </div>
          </div>
          <h4 className="font-semibold text-base mb-1">
            {customerData.firstName && customerData.lastName
              ? `${customerData.firstName} ${customerData.lastName}`
              : customerData.email}
          </h4>
          <p className="text-xs text-gray-500 mb-3">{customerData.email}</p>
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold shadow-md border backdrop-blur-sm ${tierConfig.text} ${tierConfig.gradient}`}> 
            <Crown size={14} className="opacity-90" />
            {tierConfig.label}
          </span>
        </div>
      </Card>

      {/* Card thống kê */}
      <Card style={{ marginBottom: 16, borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg, #10b981, #059669)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp size={24} color="white" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "#666", marginBottom: 2 }}>Tổng chi tiêu</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#059669" }}>
                {new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                }).format(totalSpent)}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShoppingCart size={24} color="white" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: "#666", marginBottom: 2 }}>Tổng đơn hàng</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#2563eb" }}>{totalOrders} đơn</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tiến độ nâng hạng */}
      <Card style={{ marginBottom: 16, borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Tiến độ nâng hạng</span>
            {nextTier ? (
              <span style={{ fontSize: 11, color: "#6b7280" }}>Hướng tới: {nextTier}</span>
            ) : (
              <span style={{ fontSize: 11, color: "#059669", fontWeight: 600 }}>Đã đạt hạng cao nhất</span>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ height: 14, background: "#E5E7EB", borderRadius: 8, overflow: "hidden", position: "relative" }}>
              <div
                style={{
                  width: `${percentRaw}%`,
                  height: "100%",
                  background: nextTier
                    ? "linear-gradient(90deg, #3b82f6, #6366f1)"
                    : "linear-gradient(90deg, #10b981, #059669)",
                  transition: "width 0.4s ease",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#111827",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {percentRaw}%
              </span>
            </div>
            {nextTier ? (
              <div style={{ fontSize: 12, color: "#374151" }}>
                Cần thêm <strong style={{ color: "#2563eb" }}>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(remainingAmount)}</strong> để đạt hạng <strong>{nextTier}</strong>.
              </div>
            ) : (
              <div style={{ fontSize: 12, color: "#065F46", fontWeight: 600 }}>
                Tuyệt vời! Bạn đang ở hạng {currentTierLabel} cao nhất.
              </div>
            )}
            <div style={{ fontSize: 11, color: "#6b7280" }}>
              Tổng chi tiêu: {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(totalSpentValue)} / {nextTier ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(nextThreshold) : new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(totalSpentValue)}
            </div>
          </div>
        </div>
      </Card>

      {/* Card đơn hàng gần đây */}
      <Card
        title={
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Package size={18} />
            <span>Đơn hàng gần đây</span>
          </div>
        }
        style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
      >
        {recentOrders.length === 0 ? (
          <p style={{ textAlign: "center", color: "#999", padding: "16px 0" }}>Chưa có đơn hàng nào</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {recentOrders.map((order) => {
              const statusColors = {
                Pending: { bg: "#FEF3C7", text: "#92400E", label: "Chờ xử lý" },
                Processing: { bg: "#DBEAFE", text: "#1E40AF", label: "Đang xử lý" },
                Shipping: { bg: "#E0E7FF", text: "#4338CA", label: "Đang giao" },
                Delivered: { bg: "#D1FAE5", text: "#065F46", label: "Đã giao" },
                Cancelled: { bg: "#FEE2E2", text: "#991B1B", label: "Đã hủy" },
                Completed: { bg: "#D1FAE5", text: "#065F46", label: "Hoàn thành" },
              };
              const status = statusColors[order.status] || statusColors.Pending;

              return (
                <div
                  key={order.id}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    background: "#f9fafb",
                    border: "1px solid #e5e7eb",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>#{order.orderNumber || order.id}</span>
                    <Tag
                      style={{
                        margin: 0,
                        fontSize: 11,
                        padding: "2px 8px",
                        borderRadius: 12,
                        background: status.bg,
                        color: status.text,
                        border: "none",
                        fontWeight: 600,
                      }}
                    >
                      {status.label}
                    </Tag>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#059669", marginBottom: 4 }}>
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(order.totalAmount || order.TotalAmount || 0)}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "N/A"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default CustomerInfoPanel;
