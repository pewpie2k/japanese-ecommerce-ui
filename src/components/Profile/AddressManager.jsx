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
} from "lucide-react";

const AddressManager = () => {
  const [addresses, setAddresses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({
    name: "",
    phoneNumber: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Việt Nam",
    isDefault: false,
    type: "home", // home, work, other
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      // Mock data - replace with actual API call
      setAddresses([
        {
          id: 1,
          name: "Nguyễn Văn A",
          phoneNumber: "0123456789",
          addressLine1: "123 Đường ABC",
          addressLine2: "Phường XYZ",
          city: "Hồ Chí Minh",
          state: "Hồ Chí Minh",
          postalCode: "700000",
          country: "Việt Nam",
          isDefault: true,
          type: "home",
        },
        {
          id: 2,
          name: "Nguyễn Văn A",
          phoneNumber: "0987654321",
          addressLine1: "456 Đường DEF",
          addressLine2: "Quận 1",
          city: "Hồ Chí Minh",
          state: "Hồ Chí Minh",
          postalCode: "700000",
          country: "Việt Nam",
          isDefault: false,
          type: "work",
        },
      ]);
    } catch (error) {
      console.error("Error fetching addresses:", error);
    }
  };

  const handleSubmitAddress = async (e) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        // Update existing address
        setAddresses((prev) =>
          prev.map((addr) =>
            addr.id === editingAddress.id
              ? { ...addressForm, id: editingAddress.id }
              : addr
          )
        );
      } else {
        // Add new address
        const newAddress = {
          ...addressForm,
          id: Date.now(),
        };
        setAddresses((prev) => [...prev, newAddress]);
      }

      resetForm();
    } catch (error) {
      console.error("Error saving address:", error);
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setAddressForm(address);
    setShowAddForm(true);
  };

  const handleDeleteAddress = async (addressId) => {
    if (window.confirm("Bạn có chắc muốn xóa địa chỉ này?")) {
      setAddresses((prev) => prev.filter((addr) => addr.id !== addressId));
    }
  };

  const handleSetDefault = async (addressId) => {
    setAddresses((prev) =>
      prev.map((addr) => ({
        ...addr,
        isDefault: addr.id === addressId,
      }))
    );
  };

  const resetForm = () => {
    setAddressForm({
      name: "",
      phoneNumber: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Việt Nam",
      isDefault: false,
      type: "home",
    });
    setEditingAddress(null);
    setShowAddForm(false);
  };

  const getAddressTypeIcon = (type) => {
    switch (type) {
      case "home":
        return <Home className="w-4 h-4" />;
      case "work":
        return <Building2 className="w-4 h-4" />;
      default:
        return <MapPin className="w-4 h-4" />;
    }
  };

  const getAddressTypeLabel = (type) => {
    switch (type) {
      case "home":
        return "Nhà riêng";
      case "work":
        return "Công ty";
      default:
        return "Khác";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Địa chỉ giao hàng
        </h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm địa chỉ mới</span>
        </button>
      </div>

      {/* Address List */}
      <div className="grid gap-4">
        {addresses.map((address) => (
          <div
            key={address.id}
            className={`bg-white p-6 rounded-lg border-2 ${
              address.isDefault ? "border-red-200 bg-red-50" : "border-gray-200"
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                {/* Address Header */}
                <div className="flex items-center space-x-3 mb-3">
                  <div className="flex items-center space-x-2">
                    {getAddressTypeIcon(address.type)}
                    <span className="font-medium text-gray-900">
                      {getAddressTypeLabel(address.type)}
                    </span>
                  </div>
                  {address.isDefault && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                      Mặc định
                    </span>
                  )}
                </div>

                {/* Contact Info */}
                <div className="mb-2">
                  <div className="font-medium text-gray-900">
                    {address.name}
                  </div>
                  <div className="text-gray-600">{address.phoneNumber}</div>
                </div>

                {/* Address */}
                <div className="text-gray-700">
                  <div>{address.addressLine1}</div>
                  {address.addressLine2 && <div>{address.addressLine2}</div>}
                  <div>
                    {address.city}, {address.state} {address.postalCode}
                  </div>
                  <div>{address.country}</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col space-y-2 ml-4">
                <button
                  onClick={() => handleEditAddress(address)}
                  className="flex items-center space-x-1 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  <span className="text-sm">Sửa</span>
                </button>

                <button
                  onClick={() => handleDeleteAddress(address.id)}
                  className="flex items-center space-x-1 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">Xóa</span>
                </button>

                {!address.isDefault && (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="flex items-center space-x-1 px-3 py-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span className="text-sm">Mặc định</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {addresses.length === 0 && (
          <div className="text-center py-8 bg-white rounded-lg border-2 border-dashed border-gray-300">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <div className="text-gray-500 mb-4">
              Chưa có địa chỉ giao hàng nào
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Thêm địa chỉ đầu tiên
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Address Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingAddress ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitAddress} className="space-y-4">
              {/* Address Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loại địa chỉ
                </label>
                <div className="flex space-x-4">
                  {[
                    { value: "home", label: "Nhà riêng" },
                    { value: "work", label: "Công ty" },
                    { value: "other", label: "Khác" },
                  ].map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="addressType"
                        value={value}
                        checked={addressForm.type === value}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            type: e.target.value,
                          })
                        }
                        className="text-red-600"
                      />
                      {value === "home" && <Home className="w-4 h-4" />}
                      {value === "work" && <Building2 className="w-4 h-4" />}
                      {value === "other" && <MapPin className="w-4 h-4" />}
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    value={addressForm.name}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    value={addressForm.phoneNumber}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        phoneNumber: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Địa chỉ chi tiết *
                </label>
                <input
                  type="text"
                  placeholder="Số nhà, tên đường"
                  value={addressForm.addressLine1}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      addressLine1: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent mb-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Phường/Xã, Quận/Huyện (tùy chọn)"
                  value={addressForm.addressLine2}
                  onChange={(e) =>
                    setAddressForm({
                      ...addressForm,
                      addressLine2: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              {/* City, State, Postal Code */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thành phố *
                  </label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, city: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tỉnh/Thành phố *
                  </label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) =>
                      setAddressForm({ ...addressForm, state: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>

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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quốc gia *
                </label>
                <select
                  value={addressForm.country}
                  onChange={(e) =>
                    setAddressForm({ ...addressForm, country: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                >
                  <option value="Việt Nam">Việt Nam</option>
                  <option value="USA">United States</option>
                  <option value="Japan">Japan</option>
                </select>
              </div>

              {/* Default Address */}
              <div>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addressForm.isDefault}
                    onChange={(e) =>
                      setAddressForm({
                        ...addressForm,
                        isDefault: e.target.checked,
                      })
                    }
                    className="rounded text-red-600 focus:ring-red-500"
                  />
                  <span className="text-sm text-gray-700">
                    Đặt làm địa chỉ mặc định
                  </span>
                </label>
              </div>

              {/* Form Actions */}
              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                >
                  {editingAddress ? "Cập nhật địa chỉ" : "Thêm địa chỉ"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressManager;
