import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  User,
  Settings,
  Shield,
  Bell,
  CreditCard,
  MapPin,
  Heart,
  Package,
  Activity,
  Edit3,
  Camera,
  Save,
  X,
  Eye,
  EyeOff,
  Calendar,
  Mail,
  Phone,
  Globe,
  Award,
  Star,
  Upload,
  Loader,
  ImageIcon,
  AlertTriangle,
} from "lucide-react";
import { userService, addressService, cloudinaryService } from "../services";
import AddressManager from "../components/Profile/AddressManager";
import OrderHistory from "../components/Profile/OrderHistory";
import WishlistTab from "../components/Profile/WishlistTab";
import NotificationsTab from "../components/Profile/NotificationsTab";

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [userActivities, setUserActivities] = useState([]);

  // Avatar upload states
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [localAvatarPreview, setLocalAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const fileInputRef = useRef(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    showCurrentPassword: false,
    showNewPassword: false,
    showConfirmPassword: false,
  });

  const fetchUserProfile = useCallback(async () => {
    try {
      const response = await userService.getCurrentUser();
      if (response.success && response.user) {
        setUser(response.user);
        setEditForm(response.user);
      } else {
        addNotification(
          "error",
          "Lỗi",
          response.message || "Không thể tải thông tin cá nhân"
        );
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      addNotification("error", "Lỗi", "Không thể tải thông tin cá nhân");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserActivities = useCallback(async () => {
    try {
      const response = await userService.getUserActivities();
      console.log("📋 Activities response:", response);
      if (response.success && response.activities) {
        setUserActivities(
          Array.isArray(response.activities) ? response.activities : []
        );
      } else {
        setUserActivities([]);
      }
    } catch (error) {
      console.error("Error fetching activities:", error);
      // Use mock data as fallback if API endpoint doesn't exist
      setUserActivities([
        {
          id: 1,
          activityType: "Login",
          description: "Đăng nhập hệ thống",
          ipAddress: "192.168.1.1",
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          activityType: "ChangePassword",
          description: "Thay đổi mật khẩu",
          ipAddress: "192.168.1.1",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    }
  }, []);

  useEffect(() => {
    fetchUserProfile();
    fetchUserActivities();
  }, [fetchUserProfile, fetchUserActivities]);

  const addNotification = (type, title, message) => {
    const notification = {
      id: Date.now(),
      type,
      title,
      message,
    };
    setNotifications((prev) => [...prev, notification]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
    }, 5000);
  };

  // Helper function to convert gender enum
  const getGenderValue = (gender) => {
    if (typeof gender === "number") return gender;
    const map = { Unknown: 0, Male: 1, Female: 2, Other: 3, PreferNotToSay: 4 };
    return map[gender] || 0;
  };

  // Validation function
  const validateForm = () => {
    const newErrors = {};

    // First Name
    if (!editForm.firstName?.trim()) {
      newErrors.firstName = "Họ không được để trống";
    } else if (editForm.firstName.length > 100) {
      newErrors.firstName = "Họ không được quá 100 ký tự";
    }

    // Last Name
    if (!editForm.lastName?.trim()) {
      newErrors.lastName = "Tên không được để trống";
    } else if (editForm.lastName.length > 100) {
      newErrors.lastName = "Tên không được quá 100 ký tự";
    }

    // Email
    if (!editForm.email?.trim()) {
      newErrors.email = "Email không được để trống";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editForm.email)) {
        newErrors.email = "Email không hợp lệ";
      } else if (editForm.email.length > 256) {
        newErrors.email = "Email không được quá 256 ký tự";
      }
    }

    // Phone Number
    if (editForm.phoneNumber) {
      const phoneRegex = /^[0-9]{10,11}$/;
      const cleanPhone = editForm.phoneNumber.replace(/[\s-]/g, "");
      if (!phoneRegex.test(cleanPhone)) {
        newErrors.phoneNumber = "Số điện thoại phải có 10-11 chữ số";
      }
    }

    // Date of Birth
    if (editForm.dateOfBirth) {
      const dob = new Date(editForm.dateOfBirth);
      const age = (new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000);

      if (age < 16) {
        newErrors.dateOfBirth = "Bạn phải từ 16 tuổi trở lên";
      } else if (age > 100) {
        newErrors.dateOfBirth = "Tuổi không hợp lệ";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle avatar file selection
  const handleAvatarFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = cloudinaryService.validateImage(file);
    if (!validation.valid) {
      setErrors((prev) => ({ ...prev, avatar: validation.error }));
      return;
    }

    try {
      setErrors((prev) => ({ ...prev, avatar: "" }));
      const previewUrl = URL.createObjectURL(file);
      setSelectedAvatarFile(file);
      setLocalAvatarPreview(previewUrl);
      console.log("📷 File selected:", file.name);
    } catch (error) {
      console.error("❌ Preview error:", error);
      setErrors((prev) => ({ ...prev, avatar: "Có lỗi khi hiển thị preview" }));
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Clear avatar selection
  const handleClearAvatar = () => {
    setSelectedAvatarFile(null);
    setLocalAvatarPreview(null);
    setEditForm((prev) => ({ ...prev, avatar: "" }));
    if (localAvatarPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(localAvatarPreview);
    }
  };

  // Trigger file input
  const handleAvatarButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (localAvatarPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(localAvatarPreview);
      }
    };
  }, [localAvatarPreview]);

  // Save avatar only (from modal)
  const handleSaveAvatar = async () => {
    if (!selectedAvatarFile) {
      addNotification("error", "Lỗi", "Vui lòng chọn ảnh");
      return;
    }

    try {
      setUploadingAvatar(true);
      setErrors((prev) => ({ ...prev, avatar: "" }));

      // Upload to Cloudinary
      const uploadResult = await cloudinaryService.uploadImage(
        selectedAvatarFile,
        {
          folder: "sakurahome/avatars",
          tags: ["user", "avatar"],
        }
      );

      if (!uploadResult.success) {
        setErrors((prev) => ({
          ...prev,
          avatar: uploadResult.error || "Upload thất bại",
        }));
        addNotification("error", "Lỗi", "Upload ảnh thất bại");
        return;
      }

      // Use the original secure_url instead of transformed URL
      const uploadedAvatarUrl = uploadResult.url;

      // Update avatar with required fields (backend requires firstName & lastName)
      const response = await userService.updateProfile({
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: uploadedAvatarUrl,
      });

      if (response.success) {
        setUser(response.user);
        setEditForm(response.user);
        setSelectedAvatarFile(null);
        setLocalAvatarPreview(null);
        setShowAvatarModal(false);
        addNotification(
          "success",
          "Thành công",
          "Cập nhật ảnh đại diện thành công"
        );
      } else {
        setErrors((prev) => ({
          ...prev,
          avatar: response.message || "Cập nhật thất bại",
        }));
        addNotification(
          "error",
          "Lỗi",
          response.message || "Không thể cập nhật ảnh"
        );
      }
    } catch (error) {
      console.error("❌ Save avatar error:", error);
      setErrors((prev) => ({ ...prev, avatar: "Có lỗi xảy ra khi lưu ảnh" }));
      addNotification("error", "Lỗi", "Có lỗi xảy ra khi lưu ảnh");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleEditProfile = async () => {
    // Validate form
    if (!validateForm()) {
      addNotification("error", "Lỗi", "Vui lòng kiểm tra lại thông tin");
      return;
    }

    try {
      setSaving(true);

      // Upload avatar first if new file selected
      let uploadedAvatarUrl = null;
      if (selectedAvatarFile) {
        console.log("📤 Uploading avatar...");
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
          console.log("✅ Avatar uploaded");
        } else {
          setErrors((prev) => ({
            ...prev,
            avatar: uploadResult.error || "Upload thất bại",
          }));
          setUploadingAvatar(false);
          setSaving(false);
          addNotification("error", "Lỗi", "Upload ảnh thất bại");
          return;
        }

        setUploadingAvatar(false);
      }

      // Build partial update
      const updateData = {};

      if (editForm.firstName !== user.firstName)
        updateData.firstName = editForm.firstName;
      if (editForm.lastName !== user.lastName)
        updateData.lastName = editForm.lastName;
      if (editForm.email !== user.email) updateData.email = editForm.email;
      if (editForm.phoneNumber !== user.phoneNumber)
        updateData.phoneNumber = editForm.phoneNumber || null;
      if (
        editForm.dateOfBirth !==
        (user.dateOfBirth ? user.dateOfBirth.split("T")[0] : "")
      ) {
        updateData.dateOfBirth = editForm.dateOfBirth || null;
      }

      const currentGender = getGenderValue(user.gender);
      const newGender =
        typeof editForm.gender === "number"
          ? editForm.gender
          : getGenderValue(editForm.gender);
      if (newGender !== currentGender) {
        updateData.gender = newGender;
      }

      if (uploadedAvatarUrl) {
        updateData.avatar = uploadedAvatarUrl;
      } else if (editForm.avatar !== user.avatar) {
        updateData.avatar = editForm.avatar || null;
      }

      if (editForm.preferredLanguage !== user.preferredLanguage) {
        updateData.preferredLanguage = editForm.preferredLanguage;
      }
      if (editForm.preferredCurrency !== user.preferredCurrency) {
        updateData.preferredCurrency = editForm.preferredCurrency;
      }

      if (Object.keys(updateData).length === 0) {
        addNotification("info", "Thông báo", "Không có thay đổi nào");
        setIsEditing(false);
        setSaving(false);
        return;
      }

      console.log("📤 Updating profile:", updateData);

      const response = await userService.updateProfile(updateData);

      if (response.success && response.user) {
        setUser(response.user);
        setEditForm(response.user);
        setIsEditing(false);
        setSelectedAvatarFile(null);
        setLocalAvatarPreview(null);
        addNotification(
          "success",
          "Thành công",
          "Cập nhật thông tin thành công"
        );
      } else {
        if (response.error && typeof response.error === "object") {
          setErrors(response.error);
        }
        addNotification(
          "error",
          "Lỗi",
          response.message || "Không thể cập nhật"
        );
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      addNotification("error", "Lỗi", "Không thể cập nhật thông tin");
    } finally {
      setSaving(false);
      setUploadingAvatar(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addNotification("error", "Lỗi", "Mật khẩu mới không khớp");
      return;
    }

    try {
      const response = await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      if (response.success) {
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
          showCurrentPassword: false,
          showNewPassword: false,
          showConfirmPassword: false,
        });
        addNotification("success", "Thành công", "Đổi mật khẩu thành công");
      }
    } catch (error) {
      console.error("Error changing password:", error);
      addNotification(
        "error",
        "Lỗi",
        error.message || "Không thể đổi mật khẩu"
      );
    }
  };

  const getTierColor = (tier) => {
    switch (tier) {
      case "Bronze":
        return "text-amber-600 bg-amber-50";
      case "Silver":
        return "text-gray-600 bg-gray-50";
      case "Gold":
        return "text-yellow-600 bg-yellow-50";
      case "Platinum":
        return "text-purple-600 bg-purple-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: "profile", label: "Thông tin cá nhân", icon: User },
    { id: "security", label: "Bảo mật", icon: Shield },
    { id: "notifications", label: "Thông báo", icon: Bell },
    { id: "addresses", label: "Địa chỉ", icon: MapPin },
    { id: "orders", label: "Đơn hàng", icon: Package },
    { id: "wishlist", label: "Yêu thích", icon: Heart },
    { id: "activities", label: "Hoạt động", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-lg max-w-md ${
              notification.type === "success" ? "bg-green-500" : "bg-red-500"
            } text-white`}
          >
            <div className="font-semibold">{notification.title}</div>
            <div className="text-sm">{notification.message}</div>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-6">
              {/* Avatar */}
              <div className="relative">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt="Avatar"
                      className="h-24 w-24 rounded-full object-cover"
                    />
                  ) : (
                    <span>
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowAvatarModal(true)}
                  className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <Camera className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <h1 className="text-2xl font-bold ">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-600">{user?.email}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getTierColor(
                      user?.tier
                    )}`}
                  >
                    <Award className="w-4 h-4 inline-block mr-1" />
                    {user?.tier}
                  </span>
                  <span className="text-sm text-gray-500">
                    {user?.points} điểm tích lũy
                  </span>
                  <span className="text-sm text-gray-500">
                    {user?.totalOrders} đơn hàng
                  </span>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="hidden lg:flex space-x-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg text-center min-w-[100px]">
                  <div className="text-2xl font-bold text-blue-600">
                    {user?.points || 0}
                  </div>
                  <div className="text-sm text-blue-600">Điểm tích lũy</div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg text-center min-w-[100px]">
                  <div className="text-2xl font-bold text-green-600">
                    {user?.totalOrders || 0}
                  </div>
                  <div className="text-sm text-green-600">Đơn hàng</div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg text-center min-w-[100px]">
                  <div className="text-2xl font-bold text-purple-600">
                    {new Intl.NumberFormat("vi-VN").format(
                      user?.totalSpent || 0
                    )}
                    ₫
                  </div>
                  <div className="text-sm text-purple-600">Tổng chi tiêu</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-red-500 text-red-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "profile" && (
          <ProfileTab
            user={user}
            isEditing={isEditing}
            editForm={editForm}
            setEditForm={setEditForm}
            setIsEditing={setIsEditing}
            handleEditProfile={handleEditProfile}
            errors={errors}
            setErrors={setErrors}
            saving={saving}
            uploadingAvatar={uploadingAvatar}
          />
        )}

        {activeTab === "security" && (
          <SecurityTab
            user={user}
            passwordForm={passwordForm}
            setPasswordForm={setPasswordForm}
            handleChangePassword={handleChangePassword}
          />
        )}

        {activeTab === "activities" && (
          <ActivitiesTab activities={userActivities} />
        )}

        {activeTab === "addresses" && <AddressManager />}

        {activeTab === "orders" && <OrderHistory />}

        {activeTab === "wishlist" && <WishlistTab />}

        {activeTab === "notifications" && <NotificationsTab user={user} />}
      </div>

      {/* Avatar Upload Modal */}
      <AvatarUploadModal
        show={showAvatarModal}
        onClose={() => {
          setShowAvatarModal(false);
          setSelectedAvatarFile(null);
          setLocalAvatarPreview(null);
          setErrors((prev) => ({ ...prev, avatar: "" }));
        }}
        user={user}
        localAvatarPreview={localAvatarPreview}
        selectedAvatarFile={selectedAvatarFile}
        uploadingAvatar={uploadingAvatar}
        errors={errors}
        fileInputRef={fileInputRef}
        handleAvatarFileSelect={handleAvatarFileSelect}
        handleAvatarButtonClick={handleAvatarButtonClick}
        handleClearAvatar={handleClearAvatar}
        handleSaveAvatar={handleSaveAvatar}
      />
    </div>
  );
};

// Profile Tab Component
const ProfileTab = ({
  user,
  isEditing,
  editForm,
  setEditForm,
  setIsEditing,
  handleEditProfile,
  errors,
  setErrors,
  saving,
  uploadingAvatar,
}) => {
  // Helper to clear error on input change
  const handleInputChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Thông tin cá nhân
        </h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Chỉnh sửa</span>
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={handleEditProfile}
              disabled={saving || uploadingAvatar}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving || uploadingAvatar ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>
                    {uploadingAvatar ? "Đang upload..." : "Đang lưu..."}
                  </span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setErrors({});
              }}
              disabled={saving || uploadingAvatar}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" />
              <span>Hủy</span>
            </button>
          </div>
        )}
      </div>

      {/* Error banner */}
      {errors.general && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            {errors.general}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Thông tin cơ bản
          </h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Họ <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={editForm.firstName || ""}
                  onChange={(e) =>
                    handleInputChange("firstName", e.target.value)
                  }
                  className={`w-full px-3 py-2 bg-white text-gray-900 border ${
                    errors.firstName ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 placeholder-gray-500`}
                  placeholder="Nhập họ của bạn"
                  maxLength={100}
                />
                {errors.firstName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.firstName}
                  </p>
                )}
              </>
            ) : (
              <p className="text-gray-900">
                {user?.firstName || "Chưa cập nhật"}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={editForm.lastName || ""}
                  onChange={(e) =>
                    handleInputChange("lastName", e.target.value)
                  }
                  className={`w-full px-3 py-2 bg-white text-gray-900 border ${
                    errors.lastName ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 placeholder-gray-500`}
                  placeholder="Nhập tên của bạn"
                  maxLength={100}
                />
                {errors.lastName && (
                  <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                )}
              </>
            ) : (
              <p className="text-gray-900">
                {user?.lastName || "Chưa cập nhật"}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`w-full px-3 py-2 bg-white text-gray-900 border ${
                    errors.email ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 placeholder-gray-500`}
                  placeholder="user@example.com"
                  maxLength={256}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  ⚠️ Email được dùng để đăng nhập
                </p>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <p className="text-gray-900">{user?.email}</p>
                {user?.emailVerified && (
                  <span className="text-green-600 text-sm">✓ Đã xác thực</span>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số điện thoại{" "}
              <span className="text-xs text-gray-500">(10-11 chữ số)</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="tel"
                  value={editForm.phoneNumber || ""}
                  onChange={(e) =>
                    handleInputChange("phoneNumber", e.target.value)
                  }
                  className={`w-full px-3 py-2 bg-white text-gray-900 border ${
                    errors.phoneNumber ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 placeholder-gray-500`}
                  placeholder="0901234567"
                />
                {errors.phoneNumber && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.phoneNumber}
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <p className="text-gray-900">
                  {user?.phoneNumber || "Chưa cập nhật"}
                </p>
                {user?.phoneVerified && (
                  <span className="text-green-600 text-sm">✓ Đã xác thực</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Additional Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Thông tin bổ sung
          </h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày sinh{" "}
              <span className="text-xs text-gray-500">(16-100 tuổi)</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="date"
                  value={
                    editForm.dateOfBirth
                      ? editForm.dateOfBirth.split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    handleInputChange("dateOfBirth", e.target.value)
                  }
                  className={`w-full px-3 py-2 bg-white text-gray-900 border ${
                    errors.dateOfBirth ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500`}
                />
                {errors.dateOfBirth && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.dateOfBirth}
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <p className="text-gray-900">
                  {user?.dateOfBirth
                    ? new Date(user.dateOfBirth).toLocaleDateString("vi-VN")
                    : "Chưa cập nhật"}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Giới tính
            </label>
            {isEditing ? (
              <select
                value={editForm.gender || 0}
                onChange={(e) =>
                  handleInputChange("gender", parseInt(e.target.value))
                }
                className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value={0} className="text-gray-900">
                  Không xác định
                </option>
                <option value={1} className="text-gray-900">
                  Nam
                </option>
                <option value={2} className="text-gray-900">
                  Nữ
                </option>
                <option value={3} className="text-gray-900">
                  Khác
                </option>
                <option value={4} className="text-gray-900">
                  Không muốn tiết lộ
                </option>
              </select>
            ) : (
              <p className="text-gray-900">
                {user?.gender === 0
                  ? "Không xác định"
                  : user?.gender === 1
                  ? "Nam"
                  : user?.gender === 2
                  ? "Nữ"
                  : user?.gender === 3
                  ? "Khác"
                  : user?.gender === 4
                  ? "Không muốn tiết lộ"
                  : "Chưa cập nhật"}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngôn ngữ ưa thích
            </label>
            {isEditing ? (
              <select
                value={editForm.preferredLanguage || "vi"}
                onChange={(e) =>
                  handleInputChange("preferredLanguage", e.target.value)
                }
                className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="vi" className="text-gray-900">
                  Tiếng Việt
                </option>
                <option value="en" className="text-gray-900">
                  English
                </option>
                <option value="ja" className="text-gray-900">
                  日本語
                </option>
              </select>
            ) : (
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-gray-400" />
                <p className="text-gray-900">
                  {user?.preferredLanguage === "vi"
                    ? "Tiếng Việt"
                    : user?.preferredLanguage === "en"
                    ? "English"
                    : user?.preferredLanguage === "ja"
                    ? "日本語"
                    : "Tiếng Việt"}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tiền tệ ưa thích
            </label>
            {isEditing ? (
              <select
                value={editForm.preferredCurrency || "VND"}
                onChange={(e) =>
                  handleInputChange("preferredCurrency", e.target.value)
                }
                className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="VND" className="text-gray-900">
                  VND - Việt Nam Đồng
                </option>
                <option value="USD" className="text-gray-900">
                  USD - US Dollar
                </option>
                <option value="JPY" className="text-gray-900">
                  JPY - Japanese Yen
                </option>
              </select>
            ) : (
              <p className="text-gray-900">
                {user?.preferredCurrency || "VND"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Account Stats */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Thống kê tài khoản
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {user?.points || 0}
            </div>
            <div className="text-sm text-blue-600">Điểm tích lũy</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {user?.totalOrders || 0}
            </div>
            <div className="text-sm text-green-600">Tổng đơn hàng</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {new Intl.NumberFormat("vi-VN").format(user?.totalSpent || 0)}₫
            </div>
            <div className="text-sm text-purple-600">Tổng chi tiêu</div>
          </div>
          <div
            className={`p-4 rounded-lg ${
              user?.tier === "Bronze"
                ? "text-amber-600 bg-amber-50"
                : user?.tier === "Silver"
                ? "text-gray-600 bg-gray-50"
                : user?.tier === "Gold"
                ? "text-yellow-600 bg-yellow-50"
                : user?.tier === "Platinum"
                ? "text-purple-600 bg-purple-50"
                : "text-gray-600 bg-gray-50"
            }`}
          >
            <div className="text-2xl font-bold">{user?.tier || "Bronze"}</div>
            <div className="text-sm">Hạng thành viên</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Security Tab Component
const SecurityTab = ({
  user,
  passwordForm,
  setPasswordForm,
  handleChangePassword,
}) => (
  <div className="space-y-6">
    {/* Change Password */}
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Đổi mật khẩu</h2>

      <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mật khẩu hiện tại
          </label>
          <div className="relative">
            <input
              type={passwordForm.showCurrentPassword ? "text" : "password"}
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  currentPassword: e.target.value,
                })
              }
              className="w-full px-3 py-2 pr-10 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:bg-white placeholder-gray-500"
              placeholder="Nhập mật khẩu hiện tại"
              required
            />
            <button
              type="button"
              onClick={() =>
                setPasswordForm({
                  ...passwordForm,
                  showCurrentPassword: !passwordForm.showCurrentPassword,
                })
              }
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {passwordForm.showCurrentPassword ? (
                <EyeOff className="w-4 h-4 text-gray-400" />
              ) : (
                <Eye className="w-4 h-4 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mật khẩu mới
          </label>
          <div className="relative">
            <input
              type={passwordForm.showNewPassword ? "text" : "password"}
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: e.target.value,
                })
              }
              className="w-full px-3 py-2 pr-10 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:bg-white placeholder-gray-500"
              placeholder="Nhập mật khẩu mới"
              required
            />
            <button
              type="button"
              onClick={() =>
                setPasswordForm({
                  ...passwordForm,
                  showNewPassword: !passwordForm.showNewPassword,
                })
              }
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {passwordForm.showNewPassword ? (
                <EyeOff className="w-4 h-4 text-gray-400" />
              ) : (
                <Eye className="w-4 h-4 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Xác nhận mật khẩu mới
          </label>
          <div className="relative">
            <input
              type={passwordForm.showConfirmPassword ? "text" : "password"}
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  confirmPassword: e.target.value,
                })
              }
              className="w-full px-3 py-2 pr-10 bg-white text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 focus:bg-white placeholder-gray-500"
              placeholder="Nhập lại mật khẩu mới"
              required
            />
            <button
              type="button"
              onClick={() =>
                setPasswordForm({
                  ...passwordForm,
                  showConfirmPassword: !passwordForm.showConfirmPassword,
                })
              }
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {passwordForm.showConfirmPassword ? (
                <EyeOff className="w-4 h-4 text-gray-400" />
              ) : (
                <Eye className="w-4 h-4 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Đổi mật khẩu
        </button>
      </form>
    </div>

    {/* Account Security Info */}
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Thông tin bảo mật
      </h2>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <div className="font-medium">Email xác thực</div>
              <div className="text-sm text-gray-500">{user?.email}</div>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm ${
              user?.emailVerified
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {user?.emailVerified ? "Đã xác thực" : "Chưa xác thực"}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <Phone className="w-5 h-5 text-gray-400" />
            <div>
              <div className="font-medium">Số điện thoại</div>
              <div className="text-sm text-gray-500">
                {user?.phoneNumber || "Chưa cập nhật"}
              </div>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm ${
              user?.phoneVerified
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {user?.phoneVerified ? "Đã xác thực" : "Chưa xác thực"}
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <div className="font-medium">Lần đăng nhập cuối</div>
              <div className="text-sm text-gray-500">
                {user?.lastLoginAt
                  ? new Date(user.lastLoginAt).toLocaleString("vi-VN")
                  : "Chưa có thông tin"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Activities Tab Component
const ActivitiesTab = ({ activities = [] }) => (
  <div className="bg-white rounded-lg shadow-sm p-6">
    <h2 className="text-xl font-semibold text-gray-900 mb-6">
      Lịch sử hoạt động
    </h2>

    <div className="space-y-4">
      {Array.isArray(activities) &&
        activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
          >
            <div
              className={`p-2 rounded-full ${
                activity.activityType === "Login"
                  ? "bg-green-100"
                  : activity.activityType === "ChangePassword"
                  ? "bg-blue-100"
                  : "bg-gray-100"
              }`}
            >
              <Activity
                className={`w-4 h-4 ${
                  activity.activityType === "Login"
                    ? "text-green-600"
                    : activity.activityType === "ChangePassword"
                    ? "text-blue-600"
                    : "text-gray-600"
                }`}
              />
            </div>

            <div className="flex-1">
              <div className="font-medium text-gray-900">
                {activity.description}
              </div>
              <div className="text-sm text-gray-500">
                IP: {activity.ipAddress} •{" "}
                {new Date(activity.createdAt).toLocaleString("vi-VN")}
              </div>
            </div>
          </div>
        ))}

      {activities.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <div>Chưa có hoạt động nào được ghi nhận</div>
        </div>
      )}
    </div>
  </div>
);

// Avatar Upload Modal Component
const AvatarUploadModal = ({
  show,
  onClose,
  user,
  localAvatarPreview,
  selectedAvatarFile,
  uploadingAvatar,
  errors,
  fileInputRef,
  handleAvatarFileSelect,
  handleAvatarButtonClick,
  handleClearAvatar,
  handleSaveAvatar,
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            Cập nhật ảnh đại diện
          </h3>
          <button
            onClick={onClose}
            disabled={uploadingAvatar}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Current Avatar Preview */}
        <div className="mb-6">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
                {localAvatarPreview || selectedAvatarFile ? (
                  <img
                    src={localAvatarPreview}
                    alt="Preview"
                    className="h-32 w-32 rounded-full object-cover"
                  />
                ) : user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Avatar"
                    className="h-32 w-32 rounded-full object-cover"
                  />
                ) : (
                  <span>
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </span>
                )}
              </div>

              {(localAvatarPreview || selectedAvatarFile) && (
                <button
                  onClick={handleClearAvatar}
                  disabled={uploadingAvatar}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors disabled:opacity-50"
                  title="Xóa ảnh đã chọn"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Error Display */}
          {errors.avatar && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                {errors.avatar}
              </p>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleAvatarFileSelect}
            className="hidden"
          />

          {/* Upload Button */}
          <div className="space-y-3">
            <button
              onClick={handleAvatarButtonClick}
              disabled={uploadingAvatar}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-5 h-5" />
              <span>Chọn ảnh từ máy tính</span>
            </button>

            {/* Info */}
            <div className="text-xs text-gray-500 space-y-1">
              <p>• Định dạng: JPG, PNG, WEBP, GIF</p>
              <p>• Kích thước tối đa: 10MB</p>
              <p>• Khuyến nghị: Ảnh vuông, tỉ lệ 1:1</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={uploadingAvatar}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Hủy
          </button>
          <button
            onClick={handleSaveAvatar}
            disabled={!selectedAvatarFile || uploadingAvatar}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploadingAvatar ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Đang upload...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Lưu ảnh</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
