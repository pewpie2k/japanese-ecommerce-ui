# 🎬 Visual Flow Demo - Order & Notification System

## 📱 User Experience Flow

### 1. NOTIFICATION BADGE (Header)

```
┌────────────────────────────────────────────────┐
│  Logo    [Search...]   🔔(3)  ❤️  🛒  👤      │  ← Header
│                        ↑                       │
│                     Badge pulses              │
│                     Shows: 3 unread           │
└────────────────────────────────────────────────┘

Click Bell → Navigate to /profile?tab=notifications
```

---

### 2. TOAST NOTIFICATIONS (Bottom Right)

```
                              ┌─────────────────────────────┐
                              │ 🚨 URGENT                  │
                              │ Khách hàng báo chưa nhận   │
                              │ hàng - Đơn #12345          │
                              │                         [×]│
                              │ 2 phút trước               │
                              └─────────────────────────────┘

                              ┌─────────────────────────────┐
                              │ 📦 Đơn hàng mới            │
                              │ Bạn có đơn hàng mới        │
                              │                         [×]│
                              │ 5 phút trước               │
                              └─────────────────────────────┘

Max 3 toasts, auto-dismiss 5s
Red background for URGENT
```

---

### 3. CUSTOMER ORDER ACTIONS

#### OrderHistory.jsx

```
┌────────────────────────────────────────────────────────┐
│ Đơn hàng: #ORD-12345              Chờ xử lý  🕐       │
│ Ngày: 15/11/2025  |  3 sản phẩm                        │
│                                                         │
│ [Sản phẩm 1]  [Sản phẩm 2]  [Sản phẩm 3]              │
│                                                         │
│                                    1,500,000₫          │
│                            ┌──────────────────┐        │
│                            │  ✓ Chi tiết      │        │
│                            ├──────────────────┤        │
│                            │  × Hủy đơn       │ ← Conditional
│                            └──────────────────┘        │
└────────────────────────────────────────────────────────┘

Status: Delivered
┌────────────────────────────────────────────────────────┐
│ Đơn hàng: #ORD-67890              Đã giao hàng ✓      │
│                                                         │
│                                    2,000,000₫          │
│                            ┌──────────────────┐        │
│                            │  ✓ Chi tiết      │        │
│                            ├──────────────────┤        │
│                            │  ✓ Đã nhận hàng  │ ← Conditional
│                            ├──────────────────┤        │
│                            │  ⚠ Báo vấn đề    │ ← Conditional
│                            └──────────────────┘        │
└────────────────────────────────────────────────────────┘
```

#### Cancel Order Modal

```
┌──────────────────────────────────────┐
│  × Hủy đơn hàng                      │
├──────────────────────────────────────┤
│                                       │
│  Bạn có chắc muốn hủy đơn hàng       │
│  #ORD-12345?                          │
│                                       │
│  Lý do hủy *                          │
│  ┌─────────────────────────────────┐ │
│  │ Tôi muốn đổi sản phẩm khác...   │ │
│  │                                 │ │
│  └─────────────────────────────────┘ │
│                                       │
│  [  Đóng  ]  [  Xác nhận hủy  ]     │
└──────────────────────────────────────┘
```

#### Confirm Delivery Modal

```
┌──────────────────────────────────────┐
│  ✓ Xác nhận nhận hàng                │
├──────────────────────────────────────┤
│                                       │
│  Bạn đã nhận được đơn hàng           │
│  #ORD-67890?                          │
│                                       │
│  Ghi chú (tùy chọn)                   │
│  ┌─────────────────────────────────┐ │
│  │ Sản phẩm tốt, ship nhanh!       │ │
│  │                                 │ │
│  └─────────────────────────────────┘ │
│                                       │
│  [  Đóng  ]  [  Xác nhận  ]         │
└──────────────────────────────────────┘
```

#### Report Issue Modal

```
┌──────────────────────────────────────┐
│  ⚠ Báo cáo vấn đề                    │
├──────────────────────────────────────┤
│                                       │
│  Gặp vấn đề với đơn hàng #ORD-67890? │
│                                       │
│  Mô tả vấn đề *                       │
│  ┌─────────────────────────────────┐ │
│  │ Chưa nhận được hàng, shipper    │ │
│  │ không liên hệ được...           │ │
│  └─────────────────────────────────┘ │
│                                       │
│  ┌─────────────────────────────────┐ │
│  │ 💡 Chúng tôi sẽ liên hệ trong  │ │
│  │    vòng 24h để giải quyết      │ │
│  └─────────────────────────────────┘ │
│                                       │
│  [  Đóng  ]  [  Gửi báo cáo  ]      │
└──────────────────────────────────────┘
```

---

### 4. ADMIN WORKFLOW ACTIONS

#### AdminOrders.jsx - Order Row

```
┌───────────────────────────────────────────────────────────────────┐
│ #ORD-001 │ Nguyễn Văn A │ Chờ xử lý ▼ │ 1,500,000₫ │ 15/11/2025  │
│                                                                    │
│  [✓ Xác nhận đơn hàng]  [👁 Chi tiết]                             │
│   ↑ Dynamic workflow actions                                      │
└───────────────────────────────────────────────────────────────────┘

After Confirm:
┌───────────────────────────────────────────────────────────────────┐
│ #ORD-001 │ Nguyễn Văn A │ Đã xác nhận ▼ │ 1,500,000₫ │ 15/11/2025│
│                                                                    │
│  [📦 Bắt đầu xử lý]  [👁 Chi tiết]                                │
└───────────────────────────────────────────────────────────────────┘

After Processing:
┌───────────────────────────────────────────────────────────────────┐
│ #ORD-001 │ Nguyễn Văn A │ Đang xử lý ▼ │ 1,500,000₫ │ 15/11/2025 │
│                                                                    │
│  [📦 Đóng gói xong]  [👁 Chi tiết]                                │
└───────────────────────────────────────────────────────────────────┘

After Packed:
┌───────────────────────────────────────────────────────────────────┐
│ #ORD-001 │ Nguyễn Văn A │ Đã đóng gói ▼ │ 1,500,000₫ │ 15/11/2025│
│                                                                    │
│  [🚚 Giao cho vận chuyển]  [👁 Chi tiết]                          │
└───────────────────────────────────────────────────────────────────┘
```

#### Ship Order Modal (Special - Requires Tracking)

```
┌──────────────────────────────────────┐
│  🚚 Giao cho vận chuyển              │
├──────────────────────────────────────┤
│                                       │
│  Đơn hàng: #ORD-12345                │
│                                       │
│  Mã vận đơn *                         │
│  ┌─────────────────────────────────┐ │
│  │ VN12345678                      │ │
│  └─────────────────────────────────┘ │
│                                       │
│  Nhà vận chuyển *                     │
│  ┌─────────────────────────────────┐ │
│  │ Giao Hàng Nhanh (GHN)        ▼ │ │
│  └─────────────────────────────────┘ │
│                                       │
│  Ngày giao dự kiến                    │
│  ┌─────────────────────────────────┐ │
│  │ 2025-11-20                      │ │
│  └─────────────────────────────────┘ │
│                                       │
│  Ghi chú (tùy chọn)                   │
│  ┌─────────────────────────────────┐ │
│  │ Giao trong giờ hành chính       │ │
│  └─────────────────────────────────┘ │
│                                       │
│  [  Hủy  ]  [  Xác nhận  ]          │
└──────────────────────────────────────┘
```

#### Other Action Modals (Process/Pack/OutForDelivery)

```
┌──────────────────────────────────────┐
│  📦 Bắt đầu xử lý                    │
├──────────────────────────────────────┤
│                                       │
│  Đơn hàng: #ORD-12345                │
│                                       │
│  Ghi chú                              │
│  ┌─────────────────────────────────┐ │
│  │ Đã kiểm tra hàng, bắt đầu xử lý │ │
│  │                                 │ │
│  └─────────────────────────────────┘ │
│                                       │
│  [  Hủy  ]  [  Xác nhận  ]          │
└──────────────────────────────────────┘
```

---

## 🔄 Complete Workflow Diagram

```
┌──────────────┐
│   PENDING    │ ← Khách đặt hàng
└──────┬───────┘
       │ Admin: [Xác nhận đơn hàng]
       ↓
┌──────────────┐
│  CONFIRMED   │ ← Notification: "Đơn hàng đã được xác nhận"
└──────┬───────┘
       │ Admin: [Bắt đầu xử lý] + notes
       ↓
┌──────────────┐
│  PROCESSING  │ ← Notification: "Đơn hàng đang được xử lý"
└──────┬───────┘
       │ Admin: [Đóng gói xong] + notes
       ↓
┌──────────────┐
│    PACKED    │ ← Notification: "Đơn hàng đã đóng gói"
└──────┬───────┘
       │ Admin: [Giao cho vận chuyển] + tracking + carrier + date
       ↓
┌──────────────┐
│   SHIPPED    │ ← Notification: "Đơn hàng đã giao vận chuyển" + tracking link
└──────┬───────┘
       │ Admin: [Đang giao hàng] + notes
       ↓
┌──────────────┐
│OUT FOR       │ ← Notification: "Shipper đang giao hàng"
│DELIVERY      │
└──────┬───────┘
       │ Admin: [Đã giao hàng]
       ↓
┌──────────────┐
│  DELIVERED   │ ← Notification: "Đơn hàng đã được giao"
└──────┬───────┘   ← Customer có thể: [Đã nhận hàng] hoặc [Báo vấn đề]
       │
       │ Customer: [Xác nhận nhận hàng] + notes
       ↓
┌──────────────┐
│ COMPLETED    │ ← Đơn hàng hoàn tất
│   (Still     │
│  DELIVERED)  │
└──────────────┘

Alternative flows:
┌──────────────┐
│   PENDING    │ ← Customer: [Hủy đơn] + lý do
│      or      │
│  CONFIRMED   │
└──────┬───────┘
       │ Customer: DELETE /api/orders/{id}
       ↓
┌──────────────┐
│  CANCELLED   │ ← Notification: "Đơn hàng đã bị hủy"
└──────────────┘

┌──────────────┐
│  DELIVERED   │ ← Customer: [Báo vấn đề] + mô tả
│      or      │
│  SHIPPING    │
└──────┬───────┘
       │ Customer: PATCH /api/orders/{id}/delivery-failed
       ↓
┌──────────────┐
│DELIVERY      │ ← Notification URGENT: "Khách hàng báo vấn đề"
│FAILED        │    → Admin cần xử lý trong 24h
└──────────────┘
```

---

## 📊 Notification Types Visualization

```
┌────────────────────────────────────────────────┐
│  Notifications Tab                             │
├────────────────────────────────────────────────┤
│                                                 │
│  ┌─────────────────────────────────────────┐  │
│  │ 📦 ORDER                              ✓ │  │
│  │ Đơn hàng #12345 đã được giao             │  │
│  │ 2 giờ trước                              │  │
│  │                                 [Đọc][×] │  │
│  └─────────────────────────────────────────┘  │
│                                                 │
│  ┌─────────────────────────────────────────┐  │
│  │ 🚨 ORDER (URGENT)                          │  │ ← Red background
│  │ Khách hàng báo chưa nhận đơn #67890     │  │
│  │ 5 phút trước                             │  │
│  │                                 [Đọc][×] │  │
│  └─────────────────────────────────────────┘  │
│                                                 │
│  ┌─────────────────────────────────────────┐  │
│  │ 🎁 PROMOTION                               │  │
│  │ Flash sale 50% - Còn 2 giờ!             │  │
│  │ 1 ngày trước                             │  │
│  │                                 [Đọc][×] │  │
│  └─────────────────────────────────────────┘  │
│                                                 │
│  ┌─────────────────────────────────────────┐  │
│  │ ⚙️ SYSTEM                              ✓ │  │
│  │ Hệ thống bảo trì vào 3h sáng            │  │
│  │ 2 ngày trước                             │  │
│  │                                 [Đọc][×] │  │
│  └─────────────────────────────────────────┘  │
│                                                 │
│  [ Mark All as Read ]                          │
└────────────────────────────────────────────────┘
```

---

## 🎯 Key Features Summary

### Real-time Updates

- **Polling:** Every 30 seconds
- **Toast:** Auto-show for new notifications
- **Badge:** Update unread count immediately

### Conditional UI

- **Customer actions:** Based on order status
- **Admin actions:** Dynamic workflow transitions
- **Notifications:** URGENT vs Normal styling

### User Feedback

- **Loading states:** Buttons disabled during API calls
- **Success messages:** Alert after successful actions
- **Error handling:** Clear error messages
- **Empty states:** Helpful messages when no data

---

## 🔧 Technical Highlights

### State Management

```
NotificationContext (Global)
    ├─ Polling timer (30s)
    ├─ Notifications array
    ├─ Unread count
    └─ Toast queue (max 3)

OrderHistory (Local)
    ├─ Orders list
    ├─ Modal states (cancel, confirm, report)
    └─ Modal data (reason, notes, description)

AdminOrders (Local)
    └─ Orders list
        └─ OrderWorkflowActions (per order)
            ├─ Available transitions
            ├─ Modal state
            └─ Modal data (tracking, carrier, notes)
```

### API Integration

```
Frontend                    Backend
─────────                  ─────────
orderService.js    ←→      /api/orders/*
userNotificationService.js ←→ /api/user-notifications/*

All methods use:
- Try-catch error handling
- Loading states
- Response validation
```

---

**This visual guide shows the complete user journey!** 🎉
