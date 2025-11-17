import React, { useState, useEffect } from "react";
import {
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Home,
  Building2,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { adminApiClient } from "../services/AdminApiService";
import { locationService } from "../../services";

const UserAddressManager = ({ userId, onClose }) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Location data
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  const [addressForm, setAddressForm] = useState({
    name: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    provinceId: "",
    wardId: "",
    postalCode: "",
    country: "Vietnam",
    isDefault: false,
    type: 2, // Both (0=Billing, 1=Shipping, 2=Both)
    notes: "",
  });
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (userId) {
      fetchAddresses();
      fetchProvinces();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Fetch provinces when component mounts
  const fetchProvinces = async () => {
    try {
      setLoadingLocations(true);
      const response = await locationService.getProvinces();
      if (response.success) {
        setProvinces(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching provinces:", error);
    } finally {
      setLoadingLocations(false);
    }
  };

  // Fetch wards when province is selected
  const fetchWardsByProvince = async (provinceId) => {
    if (!provinceId) {
      setWards([]);
      return;
    }

    try {
      setLoadingLocations(true);
      const response = await locationService.getWardsByProvince(provinceId);
      if (response.success) {
        setWards(response.data || []);
      } else {
        setWards([]);
      }
    } catch (error) {
      console.error("Error fetching wards:", error);
      setWards([]);
    } finally {
      setLoadingLocations(false);
    }
  };

  const addNotification = (type, message) => {
    const notification = {
      id: Date.now(),
      type,
      message,
    };
    setNotifications((prev) => [...prev, notification]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    }, 5000);
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminApiClient.get(
        `/admin/users/${userId}/addresses`
      );

      if (response.success) {
        setAddresses(response.data || []);
      } else {
        setError(response.message || "Không thể tải địa chỉ");
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      setError("Không thể tải địa chỉ");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAddress = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (editingAddress) {
        // Update existing address
        const response = await adminApiClient.put(
          `/admin/users/${userId}/addresses/${editingAddress.id}`,
          addressForm
        );
        if (response.success) {
          addNotification("success", "Cập nhật địa chỉ thành công");
          await fetchAddresses();
        } else {
          addNotification(
            "error",
            response.message || "Không thể cập nhật địa chỉ"
          );
        }
      } else {
        // Add new address
        const response = await adminApiClient.post(
          `/admin/users/${userId}/addresses`,
          addressForm
        );
        if (response.success) {
          addNotification("success", "Thêm địa chỉ thành công");
          await fetchAddresses();
        } else {
          addNotification(
            "error",
            response.message || "Không thể thêm địa chỉ"
          );
        }
      }

      resetForm();
    } catch (error) {
      console.error("Error saving address:", error);
      addNotification("error", "Có lỗi xảy ra khi lưu địa chỉ");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm("Bạn có chắc muốn xóa địa chỉ này?")) {
      return;
    }

    try {
      setLoading(true);
      const response = await adminApiClient.delete(
        `/admin/users/${userId}/addresses/${addressId}`
      );

      if (response.success) {
        addNotification("success", "Xóa địa chỉ thành công");
        await fetchAddresses();
      } else {
        addNotification("error", response.message || "Không thể xóa địa chỉ");
      }
    } catch (error) {
      console.error("Error deleting address:", error);
      addNotification("error", "Có lỗi xảy ra khi xóa địa chỉ");
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      setLoading(true);
      const response = await adminApiClient.patch(
        `/admin/users/${userId}/addresses/${addressId}/set-default`
      );

      if (response.success) {
        addNotification("success", "Đặt địa chỉ mặc định thành công");
        await fetchAddresses();
      } else {
        addNotification(
          "error",
          response.message || "Không thể đặt địa chỉ mặc định"
        );
      }
    } catch (error) {
      console.error("Error setting default address:", error);
      addNotification("error", "Có lỗi xảy ra khi đặt địa chỉ mặc định");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setAddressForm({
      name: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      provinceId: "",
      wardId: "",
      postalCode: "",
      country: "Vietnam",
      isDefault: false,
      type: 2,
      notes: "",
    });
    setEditingAddress(null);
    setShowAddForm(false);
    setWards([]);
  };

  const handleEditAddress = (address) => {
    setAddressForm({
      name: address.name,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      provinceId: address.provinceId,
      wardId: address.wardId,
      postalCode: address.postalCode || "",
      country: address.country || "Vietnam",
      isDefault: address.isDefault,
      type: address.type || 2,
      notes: address.notes || "",
    });
    setEditingAddress(address);
    setShowAddForm(true);

    // Fetch wards for the selected province
    if (address.provinceId) {
      fetchWardsByProvince(address.provinceId);
    }
  };

  const handleProvinceChange = (provinceId) => {
    setAddressForm({
      ...addressForm,
      provinceId: parseInt(provinceId),
      wardId: "",
    });
    fetchWardsByProvince(provinceId);
  };

  const getAddressTypeIcon = (type) => {
    switch (type) {
      case 0:
      case "Billing":
        return <Building2 className="w-4 h-4" />;
      case 1:
      case "Shipping":
        return <Home className="w-4 h-4" />;
      case 2:
      case "Both":
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  const getAddressTypeLabel = (type) => {
    switch (type) {
      case 0:
      case "Billing":
        return "Thanh toán";
      case 1:
      case "Shipping":
        return "Giao hàng";
      case 2:
      case "Both":
      default:
        return "Cả hai";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Notifications */}
        <div className="fixed top-4 right-4 z-[60] space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg shadow-lg max-w-md ${
                notification.type === "success" ? "bg-green-500" : "bg-red-500"
              } text-white`}
            >
              <div className="text-sm">{notification.message}</div>
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Quản lý địa chỉ người dùng
          </h2>
          <div className="flex items-center space-x-2">
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm địa chỉ</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Loading State */}
          {loading && !showAddForm && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Đang tải...</span>
            </div>
          )}

          {/* Error State */}
          {error && !showAddForm && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="text-red-700">{error}</div>
                <button
                  onClick={fetchAddresses}
                  className="mt-2 text-red-600 hover:text-red-800 underline text-sm"
                >
                  Thử lại
                </button>
              </div>
            </div>
          )}

          {/* Address List */}
          {!loading && !error && !showAddForm && (
            <div className="space-y-4">
              {addresses.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">
                    Chưa có địa chỉ nào
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Thêm địa chỉ cho người dùng này
                  </p>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Thêm địa chỉ đầu tiên
                  </button>
                </div>
              ) : (
                addresses.map((address) => (
                  <div
                    key={address.id}
                    className={`p-4 border rounded-lg bg-white hover:shadow-md transition-shadow ${
                      address.isDefault
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getAddressTypeIcon(address.type)}
                          <span className="font-medium text-gray-900">
                            {getAddressTypeLabel(address.type)}
                          </span>
                          {address.isDefault && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                              Mặc định
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 text-gray-600">
                          <div className="font-medium text-gray-900">
                            {address.name} | {address.phone}
                          </div>
                          <div>{address.addressLine1}</div>
                          {address.addressLine2 && (
                            <div>{address.addressLine2}</div>
                          )}
                          <div>
                            {address.wardName && `${address.wardName}, `}
                            {address.provinceName}
                            {address.postalCode && ` ${address.postalCode}`}
                          </div>
                          {address.notes && (
                            <div className="text-sm italic">
                              Ghi chú: {address.notes}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        {!address.isDefault && (
                          <button
                            onClick={() => handleSetDefaultAddress(address.id)}
                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Đặt làm mặc định"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEditAddress(address)}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Chỉnh sửa"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(address.id)}
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Add/Edit Address Form */}
          {showAddForm && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingAddress ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
                </h3>
                <button
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitAddress} className="space-y-4">
                {/* Name and Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={addressForm.name}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Nhập họ và tên"
                      required
                      maxLength={100}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={addressForm.phone}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="+84123456789"
                      required
                      maxLength={20}
                    />
                  </div>
                </div>

                {/* Province and Ward */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tỉnh/Thành phố <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={addressForm.provinceId}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={loadingLocations}
                    >
                      <option value="">-- Chọn tỉnh/thành phố --</option>
                      {provinces.map((province) => (
                        <option key={province.id} value={province.id}>
                          {province.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phường/Xã <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={addressForm.wardId}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          wardId: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={!addressForm.provinceId || loadingLocations}
                    >
                      <option value="">-- Chọn phường/xã --</option>
                      {wards.map((ward) => (
                        <option key={ward.id} value={ward.id}>
                          {ward.name}
                        </option>
                      ))}
                    </select>
                    {loadingLocations && addressForm.provinceId && (
                      <p className="text-sm text-gray-500 mt-1">
                        Đang tải danh sách phường/xã...
                      </p>
                    )}
                  </div>
                </div>

                {/* Address Lines */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Địa chỉ chi tiết <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={addressForm.addressLine1}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        addressLine1: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Số nhà, tên đường"
                    required
                    maxLength={255}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thông tin bổ sung
                  </label>
                  <input
                    type="text"
                    value={addressForm.addressLine2}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        addressLine2: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Tòa nhà, căn hộ, tầng"
                    maxLength={255}
                  />
                </div>

                {/* Postal Code and Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mã bưu điện
                    </label>
                    <input
                      type="text"
                      value={addressForm.postalCode}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          postalCode: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="70000"
                      maxLength={20}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Loại địa chỉ
                    </label>
                    <select
                      value={addressForm.type}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          type: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value={0}>Chỉ thanh toán</option>
                      <option value={1}>Chỉ giao hàng</option>
                      <option value={2}>Cả thanh toán và giao hàng</option>
                    </select>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú cho shipper
                  </label>
                  <textarea
                    value={addressForm.notes}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        notes: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Gọi trước khi giao hàng"
                    rows={3}
                    maxLength={500}
                  />
                </div>

                {/* Default checkbox */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={addressForm.isDefault}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        isDefault: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label
                    htmlFor="isDefault"
                    className="ml-2 text-sm text-gray-700"
                  >
                    Đặt làm địa chỉ mặc định
                  </label>
                </div>

                {/* Form Actions */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {loading
                      ? "Đang lưu..."
                      : editingAddress
                      ? "Cập nhật"
                      : "Thêm địa chỉ"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserAddressManager;
