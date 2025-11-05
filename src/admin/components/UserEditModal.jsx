import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Star,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  Briefcase,
  CreditCard,
  Users,
  Upload,
  Image as ImageIcon,
  Loader,
} from "lucide-react";
import { userService } from "../services/AdminApiService";
import { cloudinaryService } from "../../services/cloudinaryService";

const UserEditModal = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    // Basic Information
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: 0,
    avatar: "",

    // Role & Status
    role: 1, // Customer
    status: 2, // Active
    isActive: true,
    tier: 1, // Bronze (for Customer only)

    // Employee Fields (Staff/Admin only)
    nationalIdCard: "",
    hireDate: "",
    baseSalary: 0,
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState("basic");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [localAvatarPreview, setLocalAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  // Initialize form data
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split("T")[0] : "",
        gender: getGenderValue(user.gender),
        avatar: user.avatar || "",
        role: getRoleValue(user.role),
        status: getStatusValue(user.status),
        isActive: user.isActive !== false,
        tier: getTierValue(user.tier),
        nationalIdCard: user.nationalIdCard || "",
        hireDate: user.hireDate ? user.hireDate.split("T")[0] : "",
        baseSalary: user.baseSalary || 0,
      });
    }
  }, [user]);

  // Helper functions to convert enum strings to values
  const getGenderValue = (gender) => {
    if (typeof gender === "number") return gender;
    const map = { Unknown: 0, Male: 1, Female: 2, Other: 3, PreferNotToSay: 4 };
    return map[gender] || 0;
  };

  const getRoleValue = (role) => {
    if (typeof role === "number") return role;
    const map = { Customer: 1, Staff: 2, Admin: 3, SuperAdmin: 4 };
    return map[role] || 1;
  };

  const getStatusValue = (status) => {
    if (typeof status === "number") return status;
    const map = { Pending: 1, Active: 2, Suspended: 3, Banned: 4, Inactive: 5 };
    return map[status] || 2;
  };

  const getTierValue = (tier) => {
    if (typeof tier === "number") return tier;
    const map = { Bronze: 1, Silver: 2, Gold: 3, Platinum: 4, Diamond: 5 };
    return map[tier] || 1;
  };

  // Validation according to API documentation
  const validateForm = () => {
    const newErrors = {};

    // First Name - Required, MaxLength(100)
    if (!formData.firstName.trim()) {
      newErrors.firstName = "Họ không được để trống";
    } else if (formData.firstName.length > 100) {
      newErrors.firstName = "Họ không được quá 100 ký tự";
    }

    // Last Name - Required, MaxLength(100)
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Tên không được để trống";
    } else if (formData.lastName.length > 100) {
      newErrors.lastName = "Tên không được quá 100 ký tự";
    }

    // Email - Required, Email format
    if (!formData.email.trim()) {
      newErrors.email = "Email không được để trống";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Email không hợp lệ";
      } else if (formData.email.length > 256) {
        newErrors.email = "Email không được quá 256 ký tự";
      }
    }

    // Phone Number - Optional, Phone format
    if (formData.phoneNumber) {
      const phoneRegex = /^[0-9]{10,11}$/;
      const cleanPhone = formData.phoneNumber.replace(/[\s-]/g, "");
      if (!phoneRegex.test(cleanPhone)) {
        newErrors.phoneNumber = "Số điện thoại phải có 10-11 chữ số";
      }
    }

    // Date of Birth - Optional, MinAge: 16, MaxAge: 100
    if (formData.dateOfBirth) {
      const dob = new Date(formData.dateOfBirth);
      const age = (new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000);

      if (age < 16) {
        newErrors.dateOfBirth = "Phải ít nhất 16 tuổi";
      } else if (age > 100) {
        newErrors.dateOfBirth = "Tuổi không hợp lệ";
      }
    }

    // Avatar - Optional, MaxLength(500), Valid URL
    if (formData.avatar && formData.avatar.length > 500) {
      newErrors.avatar = "URL avatar không được quá 500 ký tự";
    }

    // Employee Fields - Required when role is Staff/Admin
    const isEmployee =
      formData.role === 2 || formData.role === 3 || formData.role === 4;

    if (isEmployee) {
      // National ID Card - MaxLength(20), Numbers only
      if (formData.nationalIdCard) {
        if (formData.nationalIdCard.length > 20) {
          newErrors.nationalIdCard = "CCCD không được quá 20 ký tự";
        }
        const cccdRegex = /^[0-9]{9,12}$/;
        if (!cccdRegex.test(formData.nationalIdCard)) {
          newErrors.nationalIdCard = "CCCD phải có 9-12 chữ số";
        }
      }

      // Hire Date - Not future
      if (formData.hireDate) {
        const hireDate = new Date(formData.hireDate);
        if (hireDate > new Date()) {
          newErrors.hireDate = "Ngày vào làm không thể là ngày tương lai";
        }
      }

      // Base Salary - Range(0, 100000000)
      if (formData.baseSalary !== undefined && formData.baseSalary !== null) {
        const salary = parseFloat(formData.baseSalary);
        if (salary < 0 || salary > 100000000) {
          newErrors.baseSalary = "Lương phải từ 0 đến 100,000,000 VND";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Handle file selection - Only preview locally, don't upload yet
  const handleAvatarFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate image
    const validation = cloudinaryService.validateImage(file);
    if (!validation.valid) {
      setErrors((prev) => ({ ...prev, avatar: validation.error }));
      return;
    }

    try {
      setErrors((prev) => ({ ...prev, avatar: "" }));

      // Create local preview URL
      const previewUrl = URL.createObjectURL(file);

      // Save file for later upload
      setSelectedAvatarFile(file);
      setLocalAvatarPreview(previewUrl);

      console.log(
        "📷 File selected for preview:",
        file.name,
        `(${(file.size / 1024).toFixed(2)} KB)`
      );
    } catch (error) {
      console.error("❌ Preview error:", error);
      setErrors((prev) => ({
        ...prev,
        avatar: "Có lỗi khi hiển thị preview",
      }));
    } finally {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Clear avatar selection
  const handleClearAvatar = () => {
    setSelectedAvatarFile(null);
    setLocalAvatarPreview(null);
    handleInputChange("avatar", "");

    // Revoke object URL to free memory
    if (localAvatarPreview && localAvatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(localAvatarPreview);
    }
  };

  // Trigger file input click
  const handleAvatarButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (localAvatarPreview && localAvatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(localAvatarPreview);
      }
    };
  }, [localAvatarPreview]);

  // Handle submit - Following API documentation
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // === UPLOAD AVATAR FIRST (if new file selected) ===
      let uploadedAvatarUrl = null;
      if (selectedAvatarFile) {
        console.log("📤 Uploading new avatar to Cloudinary...");
        setUploadingAvatar(true);

        const uploadResult = await cloudinaryService.uploadImage(
          selectedAvatarFile,
          {
            folder: "sakurahome/avatars",
            tags: ["user", "avatar"],
          }
        );

        if (uploadResult.success) {
          // Use the original secure_url instead of transformed URL
          uploadedAvatarUrl = uploadResult.url;
          console.log("✅ Avatar uploaded:", uploadedAvatarUrl);
        } else {
          setErrors({ avatar: uploadResult.error || "Upload ảnh thất bại" });
          setUploadingAvatar(false);
          setLoading(false);
          return; // Don't proceed if avatar upload fails
        }

        setUploadingAvatar(false);
      }

      // Build update data - Only send changed fields (Partial Update)
      const updateData = {};

      // Compare with original user data and only include changed fields
      if (formData.firstName !== user.firstName)
        updateData.firstName = formData.firstName;
      if (formData.lastName !== user.lastName)
        updateData.lastName = formData.lastName;
      if (formData.email !== user.email) updateData.email = formData.email;
      if (formData.phoneNumber !== user.phoneNumber)
        updateData.phoneNumber = formData.phoneNumber || null;
      if (
        formData.dateOfBirth !==
        (user.dateOfBirth ? user.dateOfBirth.split("T")[0] : "")
      ) {
        updateData.dateOfBirth = formData.dateOfBirth || null;
      }
      if (formData.gender !== getGenderValue(user.gender))
        updateData.gender = parseInt(formData.gender);

      // Avatar update priority: 1) New upload, 2) Manual URL change
      if (uploadedAvatarUrl) {
        updateData.avatar = uploadedAvatarUrl;
      } else if (formData.avatar !== user.avatar) {
        updateData.avatar = formData.avatar || null;
      }

      if (formData.role !== getRoleValue(user.role))
        updateData.role = parseInt(formData.role);
      if (formData.status !== getStatusValue(user.status))
        updateData.status = parseInt(formData.status);
      if (formData.isActive !== user.isActive)
        updateData.isActive = formData.isActive;
      if (formData.tier !== getTierValue(user.tier))
        updateData.tier = parseInt(formData.tier);

      // Employee fields - Only if role is Staff/Admin
      const isEmployee =
        formData.role === 2 || formData.role === 3 || formData.role === 4;
      if (isEmployee) {
        if (formData.nationalIdCard !== user.nationalIdCard) {
          updateData.nationalIdCard = formData.nationalIdCard || null;
        }
        if (
          formData.hireDate !==
          (user.hireDate ? user.hireDate.split("T")[0] : "")
        ) {
          updateData.hireDate = formData.hireDate || null;
        }
        if (formData.baseSalary !== user.baseSalary) {
          updateData.baseSalary = parseFloat(formData.baseSalary) || 0;
        }
      }

      // Check if there are any changes
      if (Object.keys(updateData).length === 0) {
        setErrors({ submit: "Không có thay đổi nào để cập nhật" });
        setLoading(false);
        return;
      }

      console.log("📤 Sending update data:", updateData);

      // Call API with PUT method to /api/admin/users/{userId}/update
      const response = await userService.updateUser(user.id, updateData);

      if (response.success) {
        console.log("✅ User updated successfully:", response.data);
        onSave(response.data); // Pass updated user data to parent
        onClose();
      } else {
        // Handle validation errors from backend
        if (response.error && typeof response.error === "object") {
          setErrors(response.error);
        } else {
          setErrors({ submit: response.error || "Cập nhật thất bại" });
        }
      }
    } catch (error) {
      console.error("❌ Update user error:", error);
      setErrors({
        submit: error.message || "Có lỗi xảy ra khi cập nhật người dùng",
      });
    } finally {
      setLoading(false);
      setUploadingAvatar(false);
    }
  };

  // Tab configuration
  const tabs = [
    { id: "basic", name: "Thông tin cơ bản", icon: User },
    { id: "role", name: "Vai trò & Quyền", icon: Shield },
    {
      id: "employee",
      name: "Thông tin nhân viên",
      icon: Briefcase,
      show: formData.role === 2 || formData.role === 3 || formData.role === 4,
    },
  ];

  // Enum options - Following API documentation
  const genderOptions = [
    { value: 0, label: "Không xác định" },
    { value: 1, label: "Nam" },
    { value: 2, label: "Nữ" },
    { value: 3, label: "Khác" },
    { value: 4, label: "Không muốn nói" },
  ];

  const roleOptions = [
    {
      value: 1,
      label: "Khách hàng",
      color: "bg-blue-500",
      desc: "Quyền truy cập cơ bản",
    },
    {
      value: 2,
      label: "Nhân viên",
      color: "bg-green-500",
      desc: "Quản lý khách hàng",
    },
    {
      value: 3,
      label: "Quản trị viên",
      color: "bg-orange-500",
      desc: "Quản lý toàn hệ thống",
    },
    {
      value: 4,
      label: "Super Admin",
      color: "bg-red-500",
      desc: "Quyền cao nhất",
    },
  ];

  const statusOptions = [
    { value: 1, label: "Chờ xác thực", color: "bg-yellow-500", icon: "⏳" },
    { value: 2, label: "Hoạt động", color: "bg-green-500", icon: "✅" },
    { value: 3, label: "Tạm khóa", color: "bg-orange-500", icon: "⏸️" },
    { value: 4, label: "Cấm vĩnh viễn", color: "bg-red-500", icon: "🚫" },
    { value: 5, label: "Không hoạt động", color: "bg-gray-500", icon: "💤" },
  ];

  const tierOptions = [
    {
      value: 1,
      label: "Bronze",
      color: "bg-gradient-to-r from-amber-700 to-orange-700",
      range: "0 - 1M VND",
    },
    {
      value: 2,
      label: "Silver",
      color: "bg-gradient-to-r from-gray-300 to-gray-400",
      range: "1M - 5M VND",
    },
    {
      value: 3,
      label: "Gold",
      color: "bg-gradient-to-r from-yellow-400 to-amber-500",
      range: "5M - 10M VND",
    },
    {
      value: 4,
      label: "Platinum",
      color: "bg-gradient-to-r from-slate-400 to-slate-500",
      range: "10M - 20M VND",
    },
    {
      value: 5,
      label: "Diamond",
      color: "bg-gradient-to-r from-cyan-400 to-blue-500",
      range: "> 20M VND",
    },
  ];

  return (
    <div
      className="fixed top-0 left-0 right-0 bottom-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[99999]"
      style={{ margin: 0, padding: 0 }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden m-4">
        {/* Header - Fixed */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <User size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold">Chỉnh sửa người dùng</h2>
                <p className="text-blue-100 text-sm">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar Tabs - Fixed */}
            <div className="w-1/4 bg-gray-50 border-r flex-shrink-0">
              <div className="p-4 space-y-2">
                {tabs
                  .filter((tab) => tab.show !== false)
                  .map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                          activeTab === tab.id
                            ? "bg-blue-100 text-blue-700 border border-blue-200"
                            : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        <Icon size={18} />
                        <span className="font-medium">{tab.name}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 p-6 overflow-y-auto">
              {/* Basic Information Tab */}
              {activeTab === "basic" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <User size={20} className="text-blue-600" />
                    <h3 className="text-lg font-semibold">Thông tin cơ bản</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label required">
                        Họ{" "}
                        <span className="text-xs text-gray-500">
                          (max: 100 ký tự)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        className={`form-input ${
                          errors.firstName ? "border-red-500" : ""
                        }`}
                        placeholder="Nguyễn Văn"
                        maxLength={100}
                      />
                      {errors.firstName && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.firstName}
                        </p>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label required">
                        Tên{" "}
                        <span className="text-xs text-gray-500">
                          (max: 100 ký tự)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        className={`form-input ${
                          errors.lastName ? "border-red-500" : ""
                        }`}
                        placeholder="A"
                        maxLength={100}
                      />
                      {errors.lastName && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Mail size={16} className="inline mr-2" />
                      Email{" "}
                      <span className="text-xs text-gray-500">
                        (Không thể thay đổi)
                      </span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className={`form-input ${
                        errors.email ? "border-red-500" : ""
                      }`}
                      placeholder="user@example.com"
                      required
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      ⚠️ Đảm bảo email chính xác - được dùng để đăng nhập
                    </p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Phone size={16} className="inline mr-2" />
                      Số điện thoại{" "}
                      <span className="text-xs text-gray-500">
                        (10-11 chữ số)
                      </span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        handleInputChange("phoneNumber", e.target.value)
                      }
                      className={`form-input ${
                        errors.phoneNumber ? "border-red-500" : ""
                      }`}
                      placeholder="0901234567"
                    />
                    {errors.phoneNumber && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="form-label">
                        <Calendar size={16} className="inline mr-2" />
                        Ngày sinh{" "}
                        <span className="text-xs text-gray-500">
                          (16-100 tuổi)
                        </span>
                      </label>
                      <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) =>
                          handleInputChange("dateOfBirth", e.target.value)
                        }
                        className={`form-input ${
                          errors.dateOfBirth ? "border-red-500" : ""
                        }`}
                      />
                      {errors.dateOfBirth && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.dateOfBirth}
                        </p>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <Users size={16} className="inline mr-2" />
                        Giới tính
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) =>
                          handleInputChange("gender", parseInt(e.target.value))
                        }
                        className="form-input"
                      >
                        {genderOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <User size={16} className="inline mr-2" />
                      Avatar{" "}
                      <span className="text-xs text-gray-500">
                        (Chọn ảnh hoặc nhập URL)
                      </span>
                    </label>

                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarFileSelect}
                      className="hidden"
                    />

                    {/* Upload button and URL input */}
                    <div className="flex gap-2 mb-2">
                      <button
                        type="button"
                        onClick={handleAvatarButtonClick}
                        disabled={uploadingAvatar}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {uploadingAvatar ? (
                          <>
                            <Loader size={16} className="animate-spin" />
                            <span>Đang upload...</span>
                          </>
                        ) : (
                          <>
                            <Upload size={16} />
                            <span>Chọn ảnh</span>
                          </>
                        )}
                      </button>

                      <div className="flex-1 relative">
                        <input
                          type="url"
                          value={formData.avatar}
                          onChange={(e) =>
                            handleInputChange("avatar", e.target.value)
                          }
                          className={`form-input ${
                            errors.avatar ? "border-red-500" : ""
                          }`}
                          placeholder="hoặc nhập URL: https://example.com/avatar.jpg"
                          maxLength={500}
                        />
                      </div>
                    </div>

                    {errors.avatar && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.avatar}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 mt-1">
                      📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB)
                      {selectedAvatarFile && (
                        <span className="ml-2 text-blue-600 font-medium">
                          • File đã chọn: {selectedAvatarFile.name} - Sẽ upload
                          khi lưu
                        </span>
                      )}
                    </p>

                    {/* Preview - Show local preview if file selected, otherwise show current avatar */}
                    {(localAvatarPreview || formData.avatar) && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-start gap-4">
                          <div className="relative">
                            <img
                              src={localAvatarPreview || formData.avatar}
                              alt="Avatar preview"
                              className="w-24 h-24 rounded-full object-cover border-2 border-blue-500"
                              onError={(e) => {
                                e.target.src = "/images/default-avatar.png";
                                e.target.classList.add("opacity-50");
                              }}
                            />
                            {uploadingAvatar && (
                              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                                <Loader
                                  size={24}
                                  className="text-white animate-spin"
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <ImageIcon
                                size={14}
                                className={
                                  localAvatarPreview
                                    ? "text-orange-600"
                                    : "text-green-600"
                                }
                              />
                              <span
                                className={`text-sm font-medium ${
                                  localAvatarPreview
                                    ? "text-orange-600"
                                    : "text-green-600"
                                }`}
                              >
                                {localAvatarPreview
                                  ? "Preview (Chưa upload)"
                                  : "Avatar hiện tại"}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 break-all">
                              {localAvatarPreview
                                ? selectedAvatarFile?.name
                                : formData.avatar}
                            </p>
                            {localAvatarPreview && (
                              <p className="text-xs text-orange-600 mt-1">
                                ⚠️ Ảnh sẽ được upload khi bạn bấm &quot;Lưu thay
                                đổi&quot;
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={handleClearAvatar}
                              className="mt-2 text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
                            >
                              <X size={12} />
                              Xóa ảnh
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Role & Status Tab */}
              {activeTab === "role" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield size={20} className="text-purple-600" />
                    <h3 className="text-lg font-semibold">
                      Vai trò & Quyền hạn
                    </h3>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-blue-600" />
                      <p className="text-blue-800 text-sm">
                        Thay đổi vai trò và trạng thái sẽ ảnh hưởng đến quyền
                        truy cập của người dùng
                      </p>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Shield size={16} className="inline mr-2" />
                      Vai trò
                    </label>
                    <div className="space-y-3">
                      {roleOptions.map((role) => (
                        <label
                          key={role.value}
                          className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            formData.role === role.value
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="role"
                            value={role.value}
                            checked={formData.role === role.value}
                            onChange={(e) =>
                              handleInputChange(
                                "role",
                                parseInt(e.target.value)
                              )
                            }
                            className="w-4 h-4"
                          />
                          <div
                            className={`w-3 h-3 rounded-full ${role.color}`}
                          ></div>
                          <div className="flex-1">
                            <div className="font-medium">{role.label}</div>
                            <div className="text-xs text-gray-500">
                              {role.desc}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <CheckCircle size={16} className="inline mr-2" />
                      Trạng thái tài khoản
                    </label>
                    <div className="space-y-2">
                      {statusOptions.map((status) => (
                        <label
                          key={status.value}
                          className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            formData.status === status.value
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="status"
                            value={status.value}
                            checked={formData.status === status.value}
                            onChange={(e) =>
                              handleInputChange(
                                "status",
                                parseInt(e.target.value)
                              )
                            }
                            className="w-4 h-4"
                          />
                          <span className="text-lg">{status.icon}</span>
                          <div className="flex-1">
                            <div className="font-medium">{status.label}</div>
                          </div>
                          <div
                            className={`w-3 h-3 rounded-full ${status.color}`}
                          ></div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          handleInputChange("isActive", e.target.checked)
                        }
                        className="w-5 h-5 rounded"
                      />
                      <span className="font-medium">
                        Tài khoản đang hoạt động
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-7">
                      Tắt để vô hiệu hóa tài khoản tạm thời
                    </p>
                  </div>

                  {/* Customer Tier - Only show for Customer role */}
                  {formData.role === 1 && (
                    <div className="form-group">
                      <label className="form-label">
                        <Star size={16} className="inline mr-2" />
                        Hạng thành viên{" "}
                        <span className="text-xs text-gray-500">
                          (Chỉ áp dụng cho Khách hàng)
                        </span>
                      </label>
                      <div className="space-y-2">
                        {tierOptions.map((tier) => (
                          <label
                            key={tier.value}
                            className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                              formData.tier === tier.value
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="tier"
                              value={tier.value}
                              checked={formData.tier === tier.value}
                              onChange={(e) =>
                                handleInputChange(
                                  "tier",
                                  parseInt(e.target.value)
                                )
                              }
                              className="w-4 h-4"
                            />
                            <div
                              className={`w-8 h-8 rounded-full ${tier.color} flex items-center justify-center`}
                            >
                              <Star size={14} className="text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">{tier.label}</div>
                              <div className="text-xs text-gray-500">
                                {tier.range}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        💡 Tier được tự động tính dựa trên tổng chi tiêu, nhưng
                        Admin có thể thay đổi thủ công
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Employee Information Tab - Only show for Staff/Admin */}
              {activeTab === "employee" &&
                (formData.role === 2 ||
                  formData.role === 3 ||
                  formData.role === 4) && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase size={20} className="text-green-600" />
                      <h3 className="text-lg font-semibold">
                        Thông tin nhân viên
                      </h3>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={16} className="text-green-600" />
                        <p className="text-green-800 text-sm">
                          Thông tin này chỉ áp dụng cho Nhân viên và Quản trị
                          viên
                        </p>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <CreditCard size={16} className="inline mr-2" />
                        Số CCCD/CMND{" "}
                        <span className="text-xs text-gray-500">
                          (9-12 chữ số)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={formData.nationalIdCard}
                        onChange={(e) =>
                          handleInputChange("nationalIdCard", e.target.value)
                        }
                        className={`form-input ${
                          errors.nationalIdCard ? "border-red-500" : ""
                        }`}
                        placeholder="001234567890"
                        maxLength={20}
                      />
                      {errors.nationalIdCard && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.nationalIdCard}
                        </p>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <Calendar size={16} className="inline mr-2" />
                        Ngày vào làm
                      </label>
                      <input
                        type="date"
                        value={formData.hireDate}
                        onChange={(e) =>
                          handleInputChange("hireDate", e.target.value)
                        }
                        className={`form-input ${
                          errors.hireDate ? "border-red-500" : ""
                        }`}
                        max={new Date().toISOString().split("T")[0]}
                      />
                      {errors.hireDate && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.hireDate}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Ngày vào làm không thể là ngày tương lai
                      </p>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        💰 Lương cơ bản (VND){" "}
                        <span className="text-xs text-gray-500">
                          (0 - 100,000,000)
                        </span>
                      </label>
                      <input
                        type="number"
                        value={formData.baseSalary}
                        onChange={(e) =>
                          handleInputChange(
                            "baseSalary",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className={`form-input ${
                          errors.baseSalary ? "border-red-500" : ""
                        }`}
                        placeholder="15000000"
                        min={0}
                        max={100000000}
                        step={100000}
                      />
                      {errors.baseSalary && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.baseSalary}
                        </p>
                      )}
                      {formData.baseSalary > 0 && (
                        <p className="text-sm text-gray-600 mt-1">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(formData.baseSalary)}
                        </p>
                      )}
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium mb-2">📋 Thông tin bổ sung</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>
                          • Các trường này bắt buộc đối với tài khoản nhân viên
                        </li>
                        <li>
                          • Lương cơ bản có thể được điều chỉnh theo quy định
                          công ty
                        </li>
                        <li>• CCCD phải là số hợp lệ và không trùng lặp</li>
                      </ul>
                    </div>
                  </div>
                )}

              {/* Submit Error */}
              {errors.submit && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 text-sm">{errors.submit}</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer - Fixed */}
          <div className="border-t bg-gray-50 px-6 py-4 flex items-center justify-between flex-shrink-0">
            <div className="text-sm text-gray-500">
              Cập nhật lần cuối: {new Date().toLocaleString("vi-VN")}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline"
                disabled={loading}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={16} className="mr-2" />
                    Lưu thay đổi
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEditModal;
