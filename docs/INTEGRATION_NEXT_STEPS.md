# 🚀 CÁC BƯỚC TÍCH HỢP TIẾP THEO

## ✅ ĐÃ HOÀN THÀNH

1. ✅ **Wrap App với NotificationProvider** - `src/App.jsx`
   - Added NotificationProvider wrapper
   - Integrated useNotifications hook
   - Replaced local notification state with global context
2. ✅ **Cập nhật NotificationBar.jsx** - `src/components/Common/NotificationBar.jsx`

   - Added URGENT notification support (🚨)
   - Added timestamp display
   - Added accessibility attributes
   - Added animation for urgent notifications

3. ✅ **Cập nhật NotificationsTab.jsx** - `src/components/Profile/NotificationsTab.jsx`
   - Integrated with real API (userNotificationService)
   - Uses NotificationContext for state management
   - Displays notification types with proper icons/colors
   - Real-time updates via polling

## 📋 CẦN LÀM TIẾP

### 1. Cập nhật Header - Thêm Unread Badge

**File:** `src/components/Header/MainHeader.jsx`

**Cần làm:**

```jsx
import { Bell } from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";
import { Link } from "react-router-dom";

function MainHeader({ ... }) {
  const { unreadCount } = useNotifications();

  return (
    <header>
      {/* ... existing code ... */}

      {/* Thêm notification bell với badge */}
      <Link
        to="/profile?tab=notifications"
        className="relative p-2 hover:bg-gray-100 rounded-full"
        title="Thông báo"
      >
        <Bell className="w-6 h-6 text-gray-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Link>

      {/* ... existing code ... */}
    </header>
  );
}
```

**Lưu ý:**

- Thêm vào khu vực action buttons (gần cart icon)
- Badge màu đỏ nổi bật
- Hiển thị "9+" nếu > 9 notifications

---

### 2. Cập nhật OrderHistory.jsx - Thêm Customer Actions

**File:** `src/components/Profile/OrderHistory.jsx`

**Các tính năng cần thêm:**

#### A. Cancel Order Button (CHỈ khi status = PENDING)

```jsx
import { orderService } from "../../services/orderService";
import { OrderStatus, canCancelOrder } from "../../constants/orderEnums";

// Trong component OrderHistoryItem:
{
  canCancelOrder(order.status) && (
    <button
      onClick={async () => {
        if (!window.confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;

        try {
          await orderService.cancelOrder(order.id, "Khách hàng hủy đơn");
          alert("Đơn hàng đã được hủy thành công!");
          fetchOrders(); // Refresh list
        } catch (error) {
          alert(error.message);
        }
      }}
      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
    >
      ❌ Hủy đơn hàng
    </button>
  );
}
```

#### B. Confirm Delivery Buttons (CHỈ khi status = DELIVERED)

```jsx
import { canCustomerConfirmDelivery } from "../../constants/orderEnums";

const [showConfirmModal, setShowConfirmModal] = useState(false);

{
  canCustomerConfirmDelivery(order.status) && (
    <div className="flex gap-2">
      {/* Button: Đã nhận được hàng */}
      <button
        onClick={async () => {
          try {
            await orderService.confirmDelivery(order.id, {
              isReceived: true,
              notes: "Hàng đã nhận, tốt",
            });
            alert("✅ Cảm ơn bạn đã xác nhận!");
            fetchOrders();
          } catch (error) {
            alert(error.message);
          }
        }}
        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
      >
        ✅ Đã nhận được hàng
      </button>

      {/* Button: Chưa nhận được hàng (URGENT) */}
      <button
        onClick={() => setShowConfirmModal(true)}
        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
      >
        🚨 Chưa nhận được hàng
      </button>
    </div>
  );
}

{
  /* Modal nhập lý do */
}
{
  showConfirmModal && (
    <ReportIssueModal
      orderId={order.id}
      onConfirm={async (notes) => {
        try {
          await orderService.confirmDelivery(order.id, {
            isReceived: false,
            notes,
          });
          alert("⚠️ Chúng tôi sẽ liên hệ với bạn ngay!");
          setShowConfirmModal(false);
          fetchOrders();
        } catch (error) {
          alert(error.message);
        }
      }}
      onClose={() => setShowConfirmModal(false)}
    />
  );
}
```

#### C. View Status History & Notes

```jsx
const [showHistory, setShowHistory] = useState(false);
const [statusHistory, setStatusHistory] = useState([]);

<button
  onClick={async () => {
    const history = await orderService.getOrderStatusHistory(order.id);
    setStatusHistory(history.data || []);
    setShowHistory(true);
  }}
  className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded"
>
  📜 Xem lịch sử
</button>;

{
  showHistory && (
    <OrderStatusHistoryModal
      history={statusHistory}
      onClose={() => setShowHistory(false)}
    />
  );
}
```

---

### 3. Cập nhật AdminOrders.jsx - Workflow Actions

**File:** `src/admin/pages/AdminOrders.jsx`

**Cần thêm:**

#### A. Action Buttons dựa trên status hiện tại

```jsx
import { getAvailableStatusTransitions } from "../../constants/orderEnums";
import { orderService } from "../../services/orderService";

function AdminOrderRow({ order, onRefresh }) {
  const [showActionModal, setShowActionModal] = useState(null);
  const availableActions = getAvailableStatusTransitions(order.status);

  return (
    <tr>
      {/* ... order data ... */}

      <td>
        <div className="flex gap-2">
          {availableActions.map((action) => (
            <button
              key={action.action}
              onClick={() => setShowActionModal(action.action)}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
            >
              {action.text}
            </button>
          ))}
        </div>
      </td>

      {/* Modals cho từng action */}
      {showActionModal === "confirm" && (
        <ConfirmOrderModal
          order={order}
          onConfirm={async () => {
            await orderService.confirmOrder(order.id);
            onRefresh();
            setShowActionModal(null);
          }}
          onClose={() => setShowActionModal(null)}
        />
      )}

      {showActionModal === "ship" && (
        <ShipOrderModal
          order={order}
          onSubmit={async (data) => {
            await orderService.shipOrder(order.id, data);
            onRefresh();
            setShowActionModal(null);
          }}
          onClose={() => setShowActionModal(null)}
        />
      )}

      {/* ... các modals khác: process, pack, outForDelivery, deliver, deliveryFailed ... */}
    </tr>
  );
}
```

#### B. Ship Order Modal (Example)

```jsx
const ShipOrderModal = ({ order, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    trackingNumber: "",
    shippingCarrier: "",
    estimatedDeliveryDate: "",
    shippingNotes: "",
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">🚚 Giao cho vận chuyển</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Mã vận đơn *
            </label>
            <input
              type="text"
              value={formData.trackingNumber}
              onChange={(e) =>
                setFormData({ ...formData, trackingNumber: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              placeholder="GHN123456789"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Đơn vị vận chuyển *
            </label>
            <select
              value={formData.shippingCarrier}
              onChange={(e) =>
                setFormData({ ...formData, shippingCarrier: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">-- Chọn đơn vị --</option>
              <option value="Giao Hàng Nhanh">Giao Hàng Nhanh</option>
              <option value="Giao Hàng Tiết Kiệm">Giao Hàng Tiết Kiệm</option>
              <option value="J&T Express">J&T Express</option>
              <option value="Viettel Post">Viettel Post</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Dự kiến giao hàng
            </label>
            <input
              type="datetime-local"
              value={formData.estimatedDeliveryDate}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimatedDeliveryDate: e.target.value,
                })
              }
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Ghi chú</label>
            <textarea
              value={formData.shippingNotes}
              onChange={(e) =>
                setFormData({ ...formData, shippingNotes: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              rows="3"
              placeholder="Ghi chú cho vận chuyển..."
            />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={() => onSubmit(formData)}
            disabled={!formData.trackingNumber || !formData.shippingCarrier}
            className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-300"
          >
            Xác nhận giao hàng
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-50"
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

### 4. [OPTIONAL] Tạo OrderDetailModal.jsx

**File:** `src/components/Order/OrderDetailModal.jsx`

**Mục đích:**

- Hiển thị đầy đủ thông tin đơn hàng
- Status Timeline
- Order Items
- Addresses
- Payment Info
- Tracking Information
- Order Notes
- Action buttons (tùy role & status)

**Structure:**

```jsx
const OrderDetailModal = ({ order, isOpen, onClose, userRole }) => {
  const [statusHistory, setStatusHistory] = useState([]);
  const [orderNotes, setOrderNotes] = useState([]);

  useEffect(() => {
    if (order) {
      loadOrderDetails();
    }
  }, [order]);

  const loadOrderDetails = async () => {
    const [history, notes] = await Promise.all([
      orderService.getOrderStatusHistory(order.id),
      orderService.getOrderNotes(order.id),
    ]);

    setStatusHistory(history.data || []);
    setOrderNotes(notes.data || []);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full">
          {/* Header */}
          <div className="border-b p-6">
            <h2>Chi tiết đơn hàng #{order.orderNumber}</h2>
            <OrderStatusBadge status={order.status} />
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Status Timeline */}
            <OrderStatusTimeline history={statusHistory} />

            {/* Order Items */}
            <OrderItemsList items={order.items} />

            {/* Addresses */}
            <AddressesSection
              shippingAddress={order.shippingAddress}
              billingAddress={order.billingAddress}
            />

            {/* Payment & Shipping */}
            <PaymentShippingInfo order={order} />

            {/* Order Notes */}
            <OrderNotesSection notes={orderNotes} />

            {/* Actions */}
            <OrderActions
              order={order}
              userRole={userRole}
              onActionComplete={loadOrderDetails}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

### 5. [OPTIONAL] Tạo OrderStatusTimeline.jsx

**File:** `src/components/Order/OrderStatusTimeline.jsx`

**Mục đích:**

- Visual timeline của order status changes
- Hiển thị timestamps
- Hiển thị người thực hiện
- Highlight current status

**Example:**

```jsx
import { OrderStatus, OrderStatusText } from "../../constants/orderEnums";
import { Check, Circle } from "lucide-react";

const OrderStatusTimeline = ({ history }) => {
  const allStatuses = [
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.PROCESSING,
    OrderStatus.PACKED,
    OrderStatus.SHIPPED,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
  ];

  const completedStatuses = history.map((h) => h.status);
  const currentStatus = completedStatuses[completedStatuses.length - 1];

  return (
    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="font-semibold mb-4">Tiến trình đơn hàng</h3>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300" />

        {/* Timeline items */}
        <div className="space-y-4">
          {allStatuses.map((status, index) => {
            const isCompleted = completedStatuses.includes(status);
            const isCurrent = status === currentStatus;
            const historyItem = history.find((h) => h.status === status);

            return (
              <div key={status} className="relative flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full ${
                    isCurrent
                      ? "bg-blue-500 text-white"
                      : isCompleted
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 ${!isCompleted && "opacity-50"}`}>
                  <h4 className="font-medium">{OrderStatusText[status]}</h4>
                  {historyItem && (
                    <div className="text-sm text-gray-600 mt-1">
                      <div>
                        {new Date(historyItem.timestamp).toLocaleString(
                          "vi-VN"
                        )}
                      </div>
                      {historyItem.changedBy && (
                        <div>Bởi: {historyItem.changedBy}</div>
                      )}
                      {historyItem.notes && (
                        <div className="text-gray-500 italic">
                          {historyItem.notes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
```

---

## 🎯 TESTING CHECKLIST

### Notification System

- [ ] NotificationProvider wrap App
- [ ] Toast notifications xuất hiện khi có event
- [ ] Unread count badge hiển thị đúng
- [ ] Click notification badge → chuyển đến /profile?tab=notifications
- [ ] Đánh dấu đã đọc hoạt động
- [ ] Xóa notification hoạt động
- [ ] URGENT notifications nổi bật (màu đỏ, có 🚨)
- [ ] Polling hoạt động (check console log mỗi 30s)

### Order - Customer Actions

- [ ] Hủy đơn PENDING → Success
- [ ] Hủy đơn CONFIRMED+ → Error message
- [ ] Xác nhận đã nhận hàng (DELIVERED) → Success message
- [ ] Báo chưa nhận hàng → URGENT notification to admin
- [ ] Xem lịch sử trạng thái → Modal hiển thị
- [ ] Xem order notes → Modal hiển thị

### Order - Admin Actions

- [ ] Confirm order (PENDING → CONFIRMED)
- [ ] Process order (CONFIRMED → PROCESSING)
- [ ] Pack order (PROCESSING → PACKED)
- [ ] Ship order (PACKED → SHIPPED) với tracking
- [ ] Out for delivery (SHIPPED → OUT_FOR_DELIVERY)
- [ ] Deliver order (OUT_FOR_DELIVERY → DELIVERED)
- [ ] Delivery failed → Inventory restored
- [ ] Mỗi action gửi notification cho customer

---

## 📞 LƯU Ý

1. **Enums & Constants:**

   - Đã có sẵn trong `src/constants/orderEnums.js`
   - Import và sử dụng để tránh hardcode

2. **Error Handling:**

   - Tất cả API calls đã có try-catch
   - Hiển thị error message cho user
   - Log errors ra console

3. **Permissions:**

   - Check user role trước khi hiển thị admin actions
   - Backend sẽ validate permissions

4. **Real-time Updates:**

   - NotificationContext polling mỗi 30s
   - Có thể nâng cấp lên WebSocket sau

5. **UI/UX:**
   - Sử dụng modals cho complex actions
   - Confirmation dialogs cho destructive actions
   - Loading states khi API calls
   - Success/Error feedback

---

**Next:** Implement từng phần theo thứ tự trong checklist. Test kỹ từng tính năng trước khi chuyển sang phần tiếp theo.
