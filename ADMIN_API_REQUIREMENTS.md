# Admin API Requirements - Missing Endpoints

## Critical Endpoints (Cần implement ngay)

### 1. Order Statistics & Management

```javascript
// Dashboard overview - Order stats
GET /api/admin/orders/stats
Response: {
  success: true,
  data: {
    totalOrders: number,
    pendingOrders: number,
    completedOrders: number,
    cancelledOrders: number,
    totalRevenue: number,
    averageOrderValue: number
  }
}

// Alternative order stats endpoint
GET /api/order/stats?period=month
Response: {
  success: true,
  data: {
    orderCount: number,
    revenue: number,
    period: string
  }
}

// Recent orders for dashboard
GET /api/order/recent?limit=10
Response: {
  success: true,
  data: [
    {
      id: string,
      customerName: string,
      totalAmount: number,
      status: string,
      createdAt: string,
      items: number
    }
  ]
}
```

### 2. Revenue Analytics

```javascript
// Revenue analytics by period
GET /api/admin/analytics/revenue?period=month
GET /api/admin/analytics/revenue?period=week
GET /api/admin/analytics/revenue?period=year
Response: {
  success: true,
  data: {
    totalRevenue: number,
    period: string,
    growth: number,
    chartData: [
      {
        date: string,
        revenue: number
      }
    ]
  }
}
```

### 3. Product Analytics

```javascript
// Top selling products
GET /api/admin/products/top-selling?limit=5
Response: {
  success: true,
  data: [
    {
      id: string,
      name: string,
      soldQuantity: number,
      revenue: number,
      image: string
    }
  ]
}

// Enhanced product stats
GET /api/admin/products/stats
Response: {
  success: true,
  data: {
    totalProducts: number,
    activeProducts: number,
    lowStockProducts: number,
    outOfStockProducts: number,
    categories: number,
    avgPrice: number,
    totalValue: number
  }
}
```

## Medium Priority Endpoints

### 4. User Analytics Enhancement

```javascript
// Enhanced user stats (hiện tại đã có basic)
GET / api / admin / users / stats -
  // Cần thêm các field:
  newUsersThisMonth -
  activeUsers -
  userGrowthRate -
  topCustomers;
```

### 5. Dashboard Summary

```javascript
// Complete dashboard data in one call
GET /api/admin/dashboard/overview
Response: {
  success: true,
  data: {
    users: { ... },
    orders: { ... },
    products: { ... },
    revenue: { ... },
    recentOrders: [ ... ],
    topProducts: [ ... ]
  }
}
```

## Implementation Notes

### Backend Implementation Priority:

1. **Order endpoints** - Nhiều lỗi 404/400 nhất
2. **Revenue analytics** - Cần thiết cho dashboard
3. **Top selling products** - Dashboard cần hiển thị
4. **Enhanced stats** - Cải thiện UX

### Frontend Changes Needed:

1. **Error handling** - Hiện tại app vẫn hoạt động nhưng có nhiều lỗi console
2. **Loading states** - Thêm skeleton loading khi data chưa có
3. **Fallback UI** - Hiển thị placeholder khi API không available

### Current Status:

- ✅ User stats - Đã hoạt động
- ✅ Basic product stats - Có fallback calculation
- ❌ Order stats - Hoàn toàn thiếu
- ❌ Revenue analytics - Hoàn toàn thiếu
- ❌ Top products - Hoàn toàn thiếu

### Quick Wins:

1. Implement `/api/admin/orders/stats` - Sẽ fix nhiều lỗi nhất
2. Implement `/api/admin/analytics/revenue` - Critical cho dashboard
3. Add proper error boundaries trong React components
