import React, { useState,  }, [filters]);ffect, useCallback } from 'react';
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
  Calendar
} from 'lucide-react';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetail, setShowOrderDetail] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateFrom: '',
    dateTo: '',
    search: ''
  });

  useEffect(() => {
    fetchOrders();
  }, [filters]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockOrders = [
        {
          id: 'ORD001',
          orderNumber: 'SKR-2024-001',
          date: new Date('2024-01-15'),
          status: 'delivered',
          total: 2850000,
          itemCount: 3,
          shippingAddress: {
            name: 'Nguyễn Văn A',
            address: '123 Đường ABC, Phường XYZ, Quận 1, TP.HCM'
          },
          items: [
            {
              id: 1,
              name: 'Bộ chén dĩa gốm sứ Nhật Bản',
              image: '/images/product1.jpg',
              price: 1200000,
              quantity: 1,
              sku: 'CHE001'
            },
            {
              id: 2,
              name: 'Ấm trà Kyusu truyền thống',
              image: '/images/product2.jpg',
              price: 850000,
              quantity: 1,
              sku: 'TEA001'
            },
            {
              id: 3,
              name: 'Đũa gỗ cao cấp (10 đôi)',
              image: '/images/product3.jpg',
              price: 400000,
              quantity: 2,
              sku: 'CHO001'
            }
          ],
          tracking: {
            number: 'VN1234567890',
            carrier: 'Viettel Post',
            status: 'Đã giao hàng'
          },
          timeline: [
            { status: 'Đặt hàng', date: '2024-01-15 09:30', completed: true },
            { status: 'Xác nhận', date: '2024-01-15 10:15', completed: true },
            { status: 'Đóng gói', date: '2024-01-16 14:20', completed: true },
            { status: 'Vận chuyển', date: '2024-01-17 08:00', completed: true },
            { status: 'Giao hàng', date: '2024-01-18 16:45', completed: true }
          ]
        },
        {
          id: 'ORD002',
          orderNumber: 'SKR-2024-002',
          date: new Date('2024-01-20'),
          status: 'shipping',
          total: 1650000,
          itemCount: 2,
          shippingAddress: {
            name: 'Nguyễn Văn A',
            address: '456 Đường DEF, Quận 3, TP.HCM'
          },
          items: [
            {
              id: 4,
              name: 'Bình hoa gốm Satsuma',
              image: '/images/product4.jpg',
              price: 950000,
              quantity: 1,
              sku: 'VAM001'
            },
            {
              id: 5,
              name: 'Khăn furoshiki silk',
              image: '/images/product5.jpg',
              price: 700000,
              quantity: 1,
              sku: 'TEX001'
            }
          ],
          tracking: {
            number: 'VN9876543210',
            carrier: 'Vietnam Post',
            status: 'Đang vận chuyển'
          },
          timeline: [
            { status: 'Đặt hàng', date: '2024-01-20 11:00', completed: true },
            { status: 'Xác nhận', date: '2024-01-20 11:30', completed: true },
            { status: 'Đóng gói', date: '2024-01-21 09:15', completed: true },
            { status: 'Vận chuyển', date: '2024-01-22 07:30', completed: true },
            { status: 'Giao hàng', date: '', completed: false }
          ]
        },
        {
          id: 'ORD003',
          orderNumber: 'SKR-2024-003',
          date: new Date('2024-01-25'),
          status: 'processing',
          total: 3200000,
          itemCount: 1,
          shippingAddress: {
            name: 'Nguyễn Văn A',
            address: '123 Đường ABC, Phường XYZ, Quận 1, TP.HCM'
          },
          items: [
            {
              id: 6,
              name: 'Bộ sake set cao cấp',
              image: '/images/product6.jpg',
              price: 3200000,
              quantity: 1,
              sku: 'SAK001'
            }
          ],
          tracking: {
            number: '',
            carrier: '',
            status: 'Đang xử lý'
          },
          timeline: [
            { status: 'Đặt hàng', date: '2024-01-25 14:20', completed: true },
            { status: 'Xác nhận', date: '2024-01-25 15:00', completed: true },
            { status: 'Đóng gói', date: '', completed: false },
            { status: 'Vận chuyển', date: '', completed: false },
            { status: 'Giao hàng', date: '', completed: false }
          ]
        }
      ];

      // Apply filters
      let filteredOrders = mockOrders;
      
      if (filters.status !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.status === filters.status);
      }
      
      if (filters.search) {
        filteredOrders = filteredOrders.filter(order =>
          order.orderNumber.toLowerCase().includes(filters.search.toLowerCase()) ||
          order.items.some(item => item.name.toLowerCase().includes(filters.search.toLowerCase()))
        );
      }

      setOrders(filteredOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipping': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'returned': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'processing': return <Package className="w-4 h-4" />;
      case 'shipping': return <Truck className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'returned': return <RotateCcw className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'Chờ xử lý';
      case 'processing': return 'Đang xử lý';
      case 'shipping': return 'Đang giao hàng';
      case 'delivered': return 'Đã giao hàng';
      case 'cancelled': return 'Đã hủy';
      case 'returned': return 'Đã trả hàng';
      default: return 'Không xác định';
    }
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderDetail(true);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Lịch sử đơn hàng</h2>
        
        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Tất cả</option>
              <option value="pending">Chờ xử lý</option>
              <option value="processing">Đang xử lý</option>
              <option value="shipping">Đang giao hàng</option>
              <option value="delivered">Đã giao hàng</option>
              <option value="cancelled">Đã hủy</option>
              <option value="returned">Đã trả hàng</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tìm kiếm
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Mã đơn hàng, tên sản phẩm..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Từ ngày
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Đến ngày
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
            {/* Order Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {order.orderNumber}
                    </h3>
                    <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      <span>{getStatusLabel(order.status)}</span>
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(order.date)}</span>
                    </span>
                    <span>{order.itemCount} sản phẩm</span>
                    <span className="font-semibold text-gray-900">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleViewOrder(order)}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  <span>Xem chi tiết</span>
                </button>
              </div>
            </div>

            {/* Order Items Preview */}
            <div className="p-6">
              <div className="space-y-3">
                {order.items.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-600">
                        Số lượng: {item.quantity} × {formatPrice(item.price)}
                      </div>
                    </div>
                  </div>
                ))}
                
                {order.items.length > 2 && (
                  <div className="text-sm text-gray-500 text-center py-2">
                    và {order.items.length - 2} sản phẩm khác...
                  </div>
                )}
              </div>

              {/* Tracking Info */}
              {order.tracking.number && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      Vận chuyển bởi: <span className="font-medium">{order.tracking.carrier}</span>
                    </span>
                    <span className="text-gray-600">
                      Mã vận đơn: <span className="font-medium">{order.tracking.number}</span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <div className="text-xl font-medium text-gray-900 mb-2">
              Chưa có đơn hàng nào
            </div>
            <div className="text-gray-600 mb-6">
              {filters.status !== 'all' || filters.search 
                ? 'Không tìm thấy đơn hàng nào phù hợp với bộ lọc'
                : 'Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm!'
              }
            </div>
            <button className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              Khám phá sản phẩm
            </button>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {showOrderDetail && selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setShowOrderDetail(false)}
          formatPrice={formatPrice}
          formatDate={formatDate}
          getStatusColor={getStatusColor}
          getStatusIcon={getStatusIcon}
          getStatusLabel={getStatusLabel}
        />
      )}
    </div>
  );
};

// Order Detail Modal Component
const OrderDetailModal = ({ 
  order, 
  onClose, 
  formatPrice, 
  formatDate, 
  getStatusColor, 
  getStatusIcon, 
  getStatusLabel 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Chi tiết đơn hàng</h2>
            <p className="text-gray-600">{order.orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Order Status */}
          <div className="flex items-center justify-between">
            <div>
              <span className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)}
                <span>{getStatusLabel(order.status)}</span>
              </span>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Ngày đặt hàng</div>
              <div className="font-medium">{formatDate(order.date)}</div>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4">Tiến trình đơn hàng</h3>
            <div className="space-y-3">
              {order.timeline.map((step, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    step.completed ? 'bg-green-500' : 'bg-gray-300'
                  }`}></div>
                  <div className="flex-1 flex justify-between items-center">
                    <span className={`${step.completed ? 'text-gray-900' : 'text-gray-500'}`}>
                      {step.status}
                    </span>
                    <span className="text-sm text-gray-500">{step.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Địa chỉ giao hàng</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="font-medium">{order.shippingAddress.name}</div>
              <div className="text-gray-600">{order.shippingAddress.address}</div>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="font-medium text-gray-900 mb-4">Sản phẩm đã đặt</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                  <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Package className="w-10 h-10 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-600">SKU: {item.sku}</div>
                    <div className="text-sm text-gray-600">
                      Số lượng: {item.quantity}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatPrice(item.price)}</div>
                    <div className="text-sm text-gray-600">
                      Tổng: {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Tổng kết đơn hàng</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Tạm tính:</span>
                <span>{formatPrice(order.total * 0.9)}</span>
              </div>
              <div className="flex justify-between">
                <span>Phí vận chuyển:</span>
                <span>{formatPrice(order.total * 0.1)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-gray-300">
                <span>Tổng cộng:</span>
                <span className="text-red-600">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Tracking Info */}
          {order.tracking.number && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Thông tin vận chuyển</h3>
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-600">Đơn vị vận chuyển</div>
                  <div className="font-medium">{order.tracking.carrier}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Mã vận đơn</div>
                  <div className="font-medium">{order.tracking.number}</div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            {order.status === 'delivered' && (
              <button className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                <Star className="w-4 h-4" />
                <span>Đánh giá sản phẩm</span>
              </button>
            )}
            
            {order.status === 'processing' && (
              <button className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                <XCircle className="w-4 h-4" />
                <span>Hủy đơn hàng</span>
              </button>
            )}

            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Package className="w-4 h-4" />
              <span>Mua lại</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderHistory;
