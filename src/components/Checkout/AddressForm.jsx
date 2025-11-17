import React, { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import { locationService } from "../../services";

const AddressForm = ({
  isOpen,
  onClose,
  onSubmit,
  loading = false,
  initialData = {},
  user,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    provinceId: "",
    wardId: "",
    postalCode: "",
    country: "Vietnam",
    isDefault: false,
    type: 2, // Both
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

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

  // Fetch provinces once when modal opens
  useEffect(() => {
    if (isOpen && provinces.length === 0) {
      fetchProvinces();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Initialize form data
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: initialData.name || user?.fullName || "",
        phone: initialData.phone || user?.phoneNumber || "",
        addressLine1: initialData.addressLine1 || "",
        addressLine2: initialData.addressLine2 || "",
        provinceId: initialData.provinceId || "",
        wardId: initialData.wardId || "",
        postalCode: initialData.postalCode || "",
        country: initialData.country || "Vietnam",
        isDefault: initialData.isDefault || false,
        type: initialData.type || 2,
        notes: initialData.notes || "",
      });
      setErrors({});

      // Fetch wards if province is already selected
      if (initialData.provinceId) {
        fetchWardsByProvince(initialData.provinceId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleProvinceChange = (provinceId) => {
    setFormData((prev) => ({
      ...prev,
      provinceId: parseInt(provinceId),
      wardId: "", // Reset ward when province changes
    }));
    fetchWardsByProvince(provinceId);
  };

  const validateForm = () => {
    const newErrors = {};

    // Required field validation
    const requiredFields = {
      name: "Vui lòng nhập họ và tên",
      phone: "Vui lòng nhập số điện thoại",
      addressLine1: "Vui lòng nhập địa chỉ chi tiết",
      provinceId: "Vui lòng chọn tỉnh/thành phố",
      wardId: "Vui lòng chọn phường/xã",
    };

    Object.entries(requiredFields).forEach(([field, message]) => {
      if (!formData[field]) {
        newErrors[field] = message;
      }
    });

    // Phone number validation
    if (
      formData.phone &&
      !/^[0-9+\-\s()]{10,15}$/.test(formData.phone.replace(/\s/g, ""))
    ) {
      newErrors.phone = "Số điện thoại không hợp lệ";
    }

    // Name validation
    if (formData.name && formData.name.trim().length < 2) {
      newErrors.name = "Họ tên phải có ít nhất 2 ký tự";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const result = await onSubmit(formData);
      if (result?.success) {
        onClose();
      } else if (result?.error) {
        setErrors({ general: result.error });
      }
    } catch (error) {
      console.error("Address form submit error:", error);
      setErrors({ general: "Không thể lưu địa chỉ. Vui lòng thử lại." });
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-800">
              {initialData.id ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
            </h3>
            <button
              onClick={handleClose}
              disabled={loading}
              className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2 text-red-700">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{errors.general}</span>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name and Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.name ? "border-red-300 bg-red-50" : "border-gray-300"
                  }`}
                  placeholder="Nhập họ và tên"
                  disabled={loading}
                  maxLength={100}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.phone
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="+84123456789"
                  disabled={loading}
                  maxLength={20}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>
            </div>

            {/* Province and Ward */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tỉnh/Thành phố *
                </label>
                <select
                  value={formData.provinceId}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.provinceId
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                  disabled={loading || loadingLocations}
                >
                  <option value="">-- Chọn tỉnh/thành phố --</option>
                  {provinces.map((province) => (
                    <option key={province.id} value={province.id}>
                      {province.name}
                    </option>
                  ))}
                </select>
                {errors.provinceId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.provinceId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phường/Xã *
                </label>
                <select
                  value={formData.wardId}
                  onChange={(e) => handleChange("wardId", e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                    errors.wardId
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                  disabled={!formData.provinceId || loading || loadingLocations}
                >
                  <option value="">-- Chọn phường/xã --</option>
                  {wards.map((ward) => (
                    <option key={ward.id} value={ward.id}>
                      {ward.name}
                    </option>
                  ))}
                </select>
                {errors.wardId && (
                  <p className="mt-1 text-xs text-red-600">{errors.wardId}</p>
                )}
                {loadingLocations && formData.provinceId && (
                  <p className="mt-1 text-xs text-gray-500">
                    Đang tải danh sách phường/xã...
                  </p>
                )}
              </div>
            </div>

            {/* Address Lines */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Địa chỉ chi tiết *
              </label>
              <input
                type="text"
                value={formData.addressLine1}
                onChange={(e) => handleChange("addressLine1", e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.addressLine1
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300"
                }`}
                placeholder="Số nhà, tên đường"
                disabled={loading}
                maxLength={255}
              />
              {errors.addressLine1 && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.addressLine1}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Địa chỉ bổ sung (tùy chọn)
              </label>
              <input
                type="text"
                value={formData.addressLine2}
                onChange={(e) => handleChange("addressLine2", e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Tòa nhà, tầng, căn hộ..."
                disabled={loading}
                maxLength={255}
              />
            </div>

            {/* Postal Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mã bưu điện (tùy chọn)
              </label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => handleChange("postalCode", e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="70000"
                disabled={loading}
                maxLength={20}
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ghi chú cho shipper (tùy chọn)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Gọi trước khi giao hàng"
                disabled={loading}
                rows={3}
                maxLength={500}
              />
            </div>

            {/* Default Address Checkbox */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="defaultAddress"
                checked={formData.isDefault}
                onChange={(e) => handleChange("isDefault", e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                disabled={loading}
              />
              <label
                htmlFor="defaultAddress"
                className="ml-2 text-sm text-gray-700"
              >
                Đặt làm địa chỉ mặc định
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center font-medium"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Đang lưu...
                  </>
                ) : initialData.id ? (
                  "Cập nhật địa chỉ"
                ) : (
                  "Thêm địa chỉ"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
