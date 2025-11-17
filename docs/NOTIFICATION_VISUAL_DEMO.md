# 🎨 Visual Demo - Hệ Thống Thông Báo

## 📱 Header Badge

```
╔════════════════════════════════════════════════════════════╗
║                        HEADER                               ║
║  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐                      ║
║  │ 🔔  │  │ ❤️  │  │ 🛒  │  │ 👤  │                      ║
║  │ ╔═╗ │  │     │  │ ╔═╗ │  │     │                      ║
║  │ ║5║ │  │     │  │ ║3║ │  │     │                      ║
║  │ ╚═╝ │  │     │  │ ╚═╝ │  │     │                      ║
║  └─────┘  └─────┘  └─────┘  └─────┘                      ║
║    ↑                  ↑                                     ║
║    │                  │                                     ║
║  Badge xanh        Badge đỏ                                ║
║  (Notification)    (Cart)                                  ║
╚════════════════════════════════════════════════════════════╝
```

### Badge Style Comparison

**Notification Badge** (Xanh - Blue Gradient)

```
┌────────────────────────────────────────┐
│                                         │
│     ┌──────────────────────┐           │
│     │  🔔                   │           │
│     │     ╔═══╗             │           │
│     │     ║ 5 ║ ← Pulse     │           │
│     │     ╚═══╝   Animation │           │
│     │                       │           │
│     └──────────────────────┘           │
│     ↑                                   │
│     │                                   │
│   • Background: linear-gradient(       │
│     135deg, #3b82f6, #2563eb)         │
│   • Shadow: 0 2px 6px rgba(59,        │
│     130, 246, 0.3)                    │
│   • Border: 2px solid white           │
│   • Size: 22x22px (18px mobile)       │
│   • Font: 12px bold (10px mobile)     │
│                                        │
└────────────────────────────────────────┘
```

**Cart Badge** (Đỏ - Red Gradient)

```
┌────────────────────────────────────────┐
│                                         │
│     ┌──────────────────────┐           │
│     │  🛒                   │           │
│     │     ╔═══╗             │           │
│     │     ║ 3 ║             │           │
│     │     ╚═══╝             │           │
│     │                       │           │
│     └──────────────────────┘           │
│     ↑                                   │
│     │                                   │
│   • Background: linear-gradient(       │
│     135deg, #ef4444, #dc2626)         │
│   • Shadow: 0 2px 6px rgba(239,       │
│     68, 68, 0.3)                      │
│   • Border: 2px solid white           │
│   • Size: 22x22px (18px mobile)       │
│   • Font: 12px bold (10px mobile)     │
│                                        │
└────────────────────────────────────────┘
```

---

## 🔔 Notification Modal

### Modal Layout

```
╔══════════════════════════════════════════════════════════════╗
║  MODAL BACKDROP (dark overlay)                               ║
║                                                               ║
║    ┌─────────────────────────────────────────────────┐      ║
║    │ ╔═══════════════════════════════════════════╗   │      ║
║    │ ║  🔔  Thông báo               ✕           ║   │      ║
║    │ ║       5 thông báo chưa đọc               ║   │      ║
║    │ ╚═══════════════════════════════════════════╝   │      ║
║    │ ┌─────────────────────────────────────────┐     │      ║
║    │ │ [Tất cả (12)] [Chưa đọc (5)] [Đã đọc]  │     │      ║
║    │ │          Đánh dấu tất cả đã đọc →       │     │      ║
║    │ └─────────────────────────────────────────┘     │      ║
║    │ ┌─────────────────────────────────────────┐     │      ║
║    │ │ ╔═══╗  Đơn hàng đã được giao      •     │     │      ║
║    │ │ ║📦 ║  Đơn hàng #SKR-2024-001...  ↑     │     │      ║
║    │ │ ╚═══╝  ✓ Đánh dấu đã đọc | 🗑️ Xóa     │     │      ║
║    │ │─────────────────────────────────────────│     │      ║
║    │ │ ╔═══╗  Khuyến mãi đặc biệt              │     │      ║
║    │ │ ║🎁 ║  Giảm 20% toàn bộ sản phẩm...     │     │      ║
║    │ │ ╚═══╝  ✓ Đánh dấu đã đọc | 🗑️ Xóa     │     │      ║
║    │ │─────────────────────────────────────────│     │      ║
║    │ │ ╔═══╗  Thanh toán thành công            │     │      ║
║    │ │ ║💳 ║  Đã thanh toán 2.850.000₫...      │     │      ║
║    │ │ ╚═══╝  🗑️ Xóa                          │     │      ║
║    │ └─────────────────────────────────────────┘     │      ║
║    │              ↓ Scroll for more ↓                │      ║
║    └─────────────────────────────────────────────────┘      ║
║                                                               ║
╚══════════════════════════════════════════════════════════════╝
```

### Notification Item States

#### Chưa đọc (Unread)

```
┌──────────────────────────────────────────────────────┐
│ ╔═══╗                                                │
│ ║📦 ║  Đơn hàng đã được giao                      • ← Indicator
│ ╚═══╝  Đơn hàng #SKR-2024-001 đã được giao...       │
│ 🕐 5 phút trước                                      │
│ [✓ Đánh dấu đã đọc] [🗑️ Xóa]                        │
│                                                      │
│ Background: bg-blue-50                               │
│ Border: border-blue-200                              │
└──────────────────────────────────────────────────────┘
```

#### Đã đọc (Read)

```
┌──────────────────────────────────────────────────────┐
│ ╔═══╗                                                │
│ ║💳 ║  Thanh toán thành công                         │
│ ╚═══╝  Đã thanh toán 2.850.000₫...                  │
│ 🕐 2 giờ trước                                       │
│ [🗑️ Xóa]                                             │
│                                                      │
│ Background: bg-white                                 │
│ Border: border-gray-200                              │
└──────────────────────────────────────────────────────┘
```

---

## 🎨 Icon Colors by Type

```
┌────────────────────────────────────────────────────┐
│                                                     │
│  📦  Order         → Blue    (#3b82f6)             │
│  🎁  Promotion     → Purple  (#9333ea)             │
│  💳  Payment       → Green   (#22c55e)             │
│  🔔  System        → Gray    (#6b7280)             │
│  ⚠️  Warning       → Orange  (#f97316)             │
│  ✅  Success       → Green   (#22c55e)             │
│  ℹ️  Info          → Blue    (#3b82f6)             │
│                                                     │
└────────────────────────────────────────────────────┘
```

---

## 📱 Responsive Breakpoints

### Desktop (> 768px)

```
┌────────────────────────────────────────┐
│                                         │
│  Header: Full size                      │
│  Badge: 22x22px                         │
│  Modal: max-width 672px (2xl)          │
│  All features visible                   │
│                                         │
└────────────────────────────────────────┘
```

### Tablet (≤ 768px)

```
┌──────────────────────────┐
│                           │
│  Header: Responsive       │
│  Badge: 18x18px           │
│  Modal: width 90%         │
│  Simplified padding       │
│                           │
└──────────────────────────┘
```

### Mobile (≤ 480px)

```
┌─────────────────┐
│                  │
│  Header: Compact │
│  Badge: 18x18px  │
│  Modal: Full     │
│  Touch-friendly  │
│                  │
└─────────────────┘
```

---

## 🎬 User Flow

### Flow 1: Xem thông báo

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       │ Click Bell Icon
       ▼
┌─────────────┐
│   Modal     │
│   Opens     │
└──────┬──────┘
       │
       │ View notifications
       ▼
┌─────────────┐
│   Click     │
│ notification│
└──────┬──────┘
       │
       │ Auto mark as read
       ▼
┌─────────────┐
│   Badge     │
│   Updates   │
└─────────────┘
```

### Flow 2: Nhận thông báo mới

```
┌─────────────┐
│   Server    │
│   Sends     │
└──────┬──────┘
       │
       │ SignalR Event
       ▼
┌─────────────┐
│   Toast     │
│   Appears   │
└──────┬──────┘
       │
       │ Badge updates
       ▼
┌─────────────┐
│   Badge     │
│   Count +1  │
└──────┬──────┘
       │
       │ Auto dismiss (5s)
       ▼
┌─────────────┐
│   Toast     │
│   Fades     │
└─────────────┘
```

---

## 🎯 Click Areas

### Header Button

```
┌────────────────┐
│                │
│   ┌────────┐   │
│   │  🔔    │   │ ← Clickable area
│   │  ╔═╗   │   │
│   │  ║5║   │   │
│   │  ╚═╝   │   │
│   └────────┘   │
│                │
│ 48x48px touch  │
│ target minimum │
└────────────────┘
```

### Modal Actions

```
┌──────────────────────────────────────┐
│                                       │
│  [✓ Đánh dấu đã đọc] [🗑️ Xóa]       │
│   ↑                   ↑              │
│   │                   │              │
│   Min 44x44px    Min 44x44px         │
│   touch target    touch target       │
│                                       │
└──────────────────────────────────────┘
```

---

## ⚡ Performance

### Initial Load

```
┌─────────────────────────────────────┐
│                                      │
│  1. Check NotificationProvider      │
│     ↓                                │
│  2. Fetch notifications (if auth)   │
│     ↓                                │
│  3. Subscribe to SignalR            │
│     ↓                                │
│  4. Render badge with count         │
│     ↓                                │
│  5. Start polling (backup)          │
│                                      │
└─────────────────────────────────────┘
```

### Modal Open

```
┌─────────────────────────────────────┐
│                                      │
│  1. User clicks Bell                │
│     ↓                                │
│  2. Set isOpen = true               │
│     ↓                                │
│  3. Prevent body scroll             │
│     ↓                                │
│  4. Render modal with data          │
│     ↓                                │
│  5. Apply filter (if any)           │
│                                      │
└─────────────────────────────────────┘
```

---

## 🎨 Color Palette

### Primary Colors

```css
/* Notification Badge */
--notification-blue-start: #3b82f6;
--notification-blue-end: #2563eb;

/* Cart Badge */
--cart-red-start: #ef4444;
--cart-red-end: #dc2626;

/* Wishlist Badge */
--wishlist-red: #ef4444;
```

### Type Colors

```css
/* Order */
--order-icon: #3b82f6;
--order-bg: #eff6ff;

/* Promotion */
--promotion-icon: #9333ea;
--promotion-bg: #faf5ff;

/* Payment */
--payment-icon: #22c55e;
--payment-bg: #f0fdf4;

/* Warning */
--warning-icon: #f97316;
--warning-bg: #fff7ed;

/* System */
--system-icon: #6b7280;
--system-bg: #f9fafb;
```

---

## 🔄 Animation Timeline

### Badge Pulse

```
  0%    →    50%    →    100%
opacity: 1    opacity: 0.8    opacity: 1
  ↓           ↓               ↓
 Full      Slightly        Full
bright      dimmed         bright
```

### Modal Slide In

```
  Start           →           End

  y: -20px                  y: 0
  opacity: 0                opacity: 1

  ┌─────┐                   ┌─────┐
  │     │                   │     │
  │  ↓  │    (300ms)       │     │
  └─────┘                   └─────┘
   Hidden                   Visible
```

### Toast Appear & Dismiss

```
  0s        →      5s       →      5.3s

Appear            Auto           Fade out
(instant)        dismiss         (300ms)
  ↓                ↓               ↓
Visible         Visible         Hidden
```

---

## 📊 Data Flow

```
┌──────────────────────────────────────────────────────┐
│                                                       │
│                   BACKEND                             │
│  ┌─────────────────────────────────────────┐        │
│  │  Notification Service                   │        │
│  │  - Create notification                  │        │
│  │  - Send via SignalR                     │        │
│  │  - Save to DB                           │        │
│  └──────────────┬──────────────────────────┘        │
│                 │                                     │
└─────────────────┼─────────────────────────────────────┘
                  │
                  │ SignalR / HTTP
                  ▼
┌──────────────────────────────────────────────────────┐
│                 FRONTEND                              │
│  ┌──────────────────────────────────────────┐       │
│  │  NotificationContext                     │       │
│  │  - Manage state                          │       │
│  │  - Handle SignalR events                 │       │
│  │  - Update badge & list                   │       │
│  └──────────────┬───────────────────────────┘       │
│                 │                                     │
│        ┌────────┴────────┐                          │
│        ▼                 ▼                           │
│  ┌──────────┐     ┌──────────┐                     │
│  │  Badge   │     │  Modal   │                     │
│  │ (Header) │     │          │                     │
│  └──────────┘     └──────────┘                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## ✨ Final Result Preview

```
╔═══════════════════════════════════════════════════════════╗
║                    YOUR APP HEADER                         ║
║                                                            ║
║  Logo    Search Bar         🔔  ❤️  🛒  👤              ║
║                             ╔═╗                           ║
║                             ║5║ ← Notification Badge      ║
║                             ╚═╝   (Blue gradient)         ║
║                                                            ║
╚═══════════════════════════════════════════════════════════╝
                                │
                         Click here
                                │
                                ▼
        ┌──────────────────────────────────────┐
        │  🔔  Thông báo              ✕        │
        │      5 thông báo chưa đọc            │
        ├──────────────────────────────────────┤
        │ [Tất cả] [Chưa đọc] [Đã đọc]        │
        │           Đánh dấu tất cả đã đọc →  │
        ├──────────────────────────────────────┤
        │ 📦 Đơn hàng đã được giao          • │
        │    Đơn hàng #SKR-2024-001...        │
        │    ✓ Đánh dấu đã đọc | 🗑️ Xóa      │
        ├──────────────────────────────────────┤
        │ 🎁 Khuyến mãi đặc biệt              │
        │    Giảm 20% toàn bộ sản phẩm...     │
        │    ✓ Đánh dấu đã đọc | 🗑️ Xóa      │
        ├──────────────────────────────────────┤
        │ 💳 Thanh toán thành công             │
        │    Đã thanh toán 2.850.000₫...      │
        │    🗑️ Xóa                            │
        └──────────────────────────────────────┘

```

🎉 **Perfect notification system with beautiful UI/UX!** 🎉
