import React, { useState } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Phone,
  Calendar,
  MapPin,
  Settings,
  Eye,
  EyeOff,
  Users,
  Briefcase,
  UserPlus,
  CreditCard,
  DollarSign,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AdminUserService from "../services/AdminUserService";
import AvatarUpload from "../components/AvatarUpload";
import DatePicker from "../components/DatePicker";
import { UserRole, Gender, AccountStatus } from "../../constants/userEnums";

const AdminUserAdd = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userType = searchParams.get("type") || "customer"; // customer or staff

  // Form state
  const [formData, setFormData] = useState({
    // Basic Info
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: Gender.MALE, // 1: Male, 2: Female, 0: Unknown
    avatar: null,
    avatarPreview: null,

    // Role & Status
    role: userType === "staff" ? UserRole.STAFF : UserRole.CUSTOMER,
    isActive: true,
    status: AccountStatus.ACTIVE,

    // Staff specific (theo BE API requirements)
    ...(userType === "staff" && {
      nationalIdCard: "", // CCCD - Required for Staff
      hireDate: "", // Ngày vào làm - Required for Staff
      baseSalary: "", // Lương cơ bản - Required for Staff
    }),

    // Customer specific
    ...(userType === "customer" && {
      tier: 1, // Customer tier (Bronze)
    }),
  });

  const [validation, setValidation] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Email/CCCD checking states
  const [emailChecking, setEmailChecking] = useState(false);
  const [cccdChecking, setCccdChecking] = useState(false);

  // Password strength
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    level: "weak",
    checks: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    },
  });

  // Validate field
  const validateField = (field, value) => {
    let error = null;

    switch (field) {
      case "firstName":
      case "lastName":
        if (!value || value.trim().length < 2) {
          error = "Họ tên phải có ít nhất 2 ký tự";
        }
        break;
      case "email":
        if (!value) {
          error = "Email là bắt buộc";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = "Định dạng email không hợp lệ";
        }
        break;
      case "password":
        if (!value) {
          error = "Mật khẩu là bắt buộc";
        } else if (value.length < 3) {
          error = "Mật khẩu phải có ít nhất 3 ký tự";
        }
        break;
      case "confirmPassword":
        if (value !== formData.password) {
          error = "Mật khẩu xác nhận không khớp";
        }
        break;
      case "phoneNumber":
        if (value && !/^(\+84|0)[0-9]{9,10}$/.test(value.replace(/\s+/g, ""))) {
          error =
            "Số điện thoại không hợp lệ (VD: 0901234567 hoặc +84901234567)";
        }
        break;
      case "nationalIdCard":
        if (userType === "staff") {
          if (!value) {
            error = "CCCD là bắt buộc cho nhân viên";
          } else if (value.length < 9 || value.length > 20) {
            error = "CCCD phải từ 9-20 ký tự";
          } else if (!/^[0-9]+$/.test(value)) {
            error = "CCCD chỉ chấp nhận số";
          }
        }
        break;
      case "hireDate":
        if (userType === "staff") {
          if (!value) {
            error = "Ngày vào làm là bắt buộc cho nhân viên";
          } else if (new Date(value) > new Date()) {
            error = "Ngày vào làm không được trong tương lai";
          }
        }
        break;
      case "baseSalary":
        if (userType === "staff") {
          if (!value || parseFloat(value) <= 0) {
            error = "Lương cơ bản phải lớn hơn 0";
          } else if (parseFloat(value) > 100000000) {
            error = "Lương cơ bản không được vượt quá 100,000,000 VND";
          }
        }
        break;
    }

    setValidation((prev) => ({ ...prev, [field]: error }));
    return error === null;
  };

  // Check email availability on blur
  const handleEmailBlur = async () => {
    if (!formData.email || validation.email) return;

    try {
      setEmailChecking(true);
      const response = await AdminUserService.checkEmail(formData.email);

      if (!response.data.available) {
        setValidation((prev) => ({
          ...prev,
          email: "Email đã tồn tại trong hệ thống",
        }));
      }
    } catch (error) {
      console.error("Error checking email:", error);
    } finally {
      setEmailChecking(false);
    }
  };

  // Check CCCD availability on blur
  const handleCCCDBlur = async () => {
    if (!formData.nationalIdCard || validation.nationalIdCard) return;

    try {
      setCccdChecking(true);
      const response = await AdminUserService.checkCCCD(
        formData.nationalIdCard
      );

      if (!response.data.available) {
        setValidation((prev) => ({
          ...prev,
          nationalIdCard: "CCCD đã tồn tại trong hệ thống",
        }));
      }
    } catch (error) {
      console.error("Error checking CCCD:", error);
    } finally {
      setCccdChecking(false);
    }
  };

  // Update form field
  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  // Handle salary input with formatting
  const handleSalaryChange = (e) => {
    const rawValue = e.target.value.replace(/[^\d]/g, ""); // Remove all non-numeric
    setFormData((prev) => ({ ...prev, baseSalary: rawValue }));
    validateField("baseSalary", rawValue);
  };

  // Handle avatar upload
  const handleAvatarChange = (file, error, preview) => {
    if (error) {
      setValidation((prev) => ({ ...prev, avatar: error }));
    } else {
      setFormData((prev) => ({
        ...prev,
        avatar: file,
        avatarPreview: preview,
      }));
      setValidation((prev) => ({ ...prev, avatar: null }));
    }
  };

  // Remove avatar
  const handleAvatarRemove = () => {
    setFormData((prev) => ({
      ...prev,
      avatar: null,
      avatarPreview: null,
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate all required fields based on role
      let requiredFields = [
        "firstName",
        "lastName",
        "email",
        "password",
        "confirmPassword",
      ];

      // Add staff-specific required fields
      if (userType === "staff") {
        requiredFields = [
          ...requiredFields,
          "nationalIdCard",
          "hireDate",
          "baseSalary",
        ];
      }

      let isValid = true;
      requiredFields.forEach((field) => {
        if (!validateField(field, formData[field])) {
          isValid = false;
        }
      });

      if (!isValid) {
        throw new Error("Vui lòng kiểm tra lại thông tin bắt buộc");
      }

      // Create user payload theo chuẩn BE API
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        isActive: formData.isActive,
      };

      // Add optional fields nếu có
      if (formData.phoneNumber) {
        payload.phoneNumber = formData.phoneNumber;
      }
      if (formData.dateOfBirth) {
        payload.dateOfBirth = formData.dateOfBirth;
      }
      if (formData.gender) {
        payload.gender = formData.gender;
      }

      // Add staff specific data (bắt buộc cho Staff/Admin)
      if (userType === "staff") {
        payload.nationalIdCard = formData.nationalIdCard;
        payload.hireDate = formData.hireDate;
        payload.baseSalary = parseFloat(formData.baseSalary);
      }

      // Create user via API
      const response = await AdminUserService.createUser(payload);

      if (response.success) {
        alert(
          `✅ Tạo ${
            userType === "staff" ? "nhân viên" : "khách hàng"
          } thành công!\n\nThông tin:\n- Họ tên: ${
            response.data.fullName
          }\n- Email: ${response.data.email}\n- Role: ${response.data.role}`
        );
        navigate("/admin/users");
      }
    } catch (error) {
      console.error("Create user error:", error);
      alert("❌ Lỗi tạo người dùng:\n" + error.message);
    } finally {
      setLoading(false);
    }
  };

  const userTypeConfig = {
    customer: {
      title: "Thêm khách hàng mới",
      icon: User,
      color: "sakura",
      description: "Tạo tài khoản khách hàng mới cho hệ thống",
    },
    staff: {
      title: "Thêm nhân viên mới",
      icon: Briefcase,
      color: "info",
      description: "Tạo tài khoản nhân viên với quyền truy cập admin",
    },
  };

  const config = userTypeConfig[userType];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate("/admin/users")}
            className="btn btn-ghost btn-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </button>
          <div className="flex items-center space-x-3">
            <div
              className={`p-2 rounded-lg bg-${config.color}-100 text-${config.color}-600`}
            >
              <config.icon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zen-gray-900">
                {config.title}
              </h1>
              <p className="text-zen-gray-500">{config.description}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              navigate(
                `/admin/users/add?type=${
                  userType === "customer" ? "staff" : "customer"
                }`
              )
            }
          >
            <Users className="h-4 w-4" />
            Chuyển sang {userType === "customer" ? "nhân viên" : "khách hàng"}
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-sakura-primary" />
                <h3 className="card-title">Thông tin cơ bản</h3>
              </div>
            </div>
            <div className="card-content space-y-4">
              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label required">Họ</label>
                  <input
                    type="text"
                    className={`form-input ${
                      validation.firstName ? "error" : ""
                    }`}
                    placeholder="Nhập họ"
                    value={formData.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                    required
                  />
                  {validation.firstName && (
                    <p className="form-error">{validation.firstName}</p>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label required">Tên</label>
                  <input
                    type="text"
                    className={`form-input ${
                      validation.lastName ? "error" : ""
                    }`}
                    placeholder="Nhập tên"
                    value={formData.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                    required
                  />
                  {validation.lastName && (
                    <p className="form-error">{validation.lastName}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label required">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                  <input
                    type="email"
                    style={{ paddingLeft: "30px" }}
                    className={`form-input pl-10  ${
                      validation.email ? "error" : ""
                    }`}
                    placeholder="user@example.com"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    onBlur={handleEmailBlur}
                    required
                  />
                </div>
                {emailChecking && (
                  <p className="text-sm text-info mt-1">
                    Đang kiểm tra email...
                  </p>
                )}
                {validation.email && (
                  <p className="form-error">{validation.email}</p>
                )}
              </div>

              {/* Password Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label required">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      style={{ paddingLeft: "30px" }}
                      className={`form-input pl-10 pr-10 ${
                        validation.password ? "error" : ""
                      }`}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zen-gray-400 hover:text-zen-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {validation.password && (
                    <p className="form-error">{validation.password}</p>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label required">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      style={{ paddingLeft: "30px" }}
                      className={`form-input pl-10 pr-10 ${
                        validation.confirmPassword ? "error" : ""
                      }`}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        updateField("confirmPassword", e.target.value)
                      }
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zen-gray-400 hover:text-zen-gray-600"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {validation.confirmPassword && (
                    <p className="form-error">{validation.confirmPassword}</p>
                  )}
                </div>
              </div>

              {/* Phone & Date of Birth */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Số điện thoại</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                    <input
                      type="tel"
                      style={{ paddingLeft: "30px" }}
                      className={`form-input pl-10 ${
                        validation.phoneNumber ? "error" : ""
                      }`}
                      placeholder="0901234567"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        updateField("phoneNumber", e.target.value)
                      }
                    />
                  </div>
                  {validation.phoneNumber && (
                    <p className="form-error">{validation.phoneNumber}</p>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Ngày sinh</label>
                  <DatePicker
                    id="dateOfBirth-input"
                    value={formData.dateOfBirth}
                    onChange={(date) => updateField("dateOfBirth", date)}
                    placeholder="Chọn ngày sinh"
                    maxDate={new Date()}
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="form-group">
                <label className="form-label">Giới tính</label>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="1"
                      checked={formData.gender === 1}
                      onChange={(e) =>
                        updateField("gender", parseInt(e.target.value))
                      }
                      className="form-radio"
                    />
                    <span>Nam</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="2"
                      checked={formData.gender === 2}
                      onChange={(e) =>
                        updateField("gender", parseInt(e.target.value))
                      }
                      className="form-radio"
                    />
                    <span>Nữ</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="0"
                      checked={formData.gender === 0}
                      onChange={(e) =>
                        updateField("gender", parseInt(e.target.value))
                      }
                      className="form-radio"
                    />
                    <span>Khác</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Staff Specific Fields - Theo chuẩn BE API */}
          {userType === "staff" && (
            <div className="card">
              <div className="card-header">
                <div className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-info" />
                  <h3 className="card-title">Thông tin nhân viên</h3>
                </div>
                <p className="text-sm text-zen-gray-500 mt-1">
                  Các thông tin bắt buộc cho nhân viên theo quy định
                </p>
              </div>
              <div className="card-content space-y-4">
                {/* CCCD */}
                <div className="form-group">
                  <label className="form-label required">Số CCCD/CMND</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                    <input
                      type="text"
                      style={{ paddingLeft: "30px" }}
                      className={`form-input pl-10 ${
                        validation.nationalIdCard ? "error" : ""
                      }`}
                      placeholder="Nhập số CCCD/CMND (9-20 chữ số)"
                      value={formData.nationalIdCard}
                      onChange={(e) =>
                        updateField("nationalIdCard", e.target.value)
                      }
                      onBlur={handleCCCDBlur}
                      maxLength={20}
                      required
                    />
                  </div>
                  {cccdChecking && (
                    <p className="text-sm text-info mt-1">
                      Đang kiểm tra CCCD...
                    </p>
                  )}
                  {validation.nationalIdCard && (
                    <p className="form-error">{validation.nationalIdCard}</p>
                  )}
                  <p className="text-sm text-zen-gray-500 mt-1">
                    CCCD phải duy nhất và từ 9-20 chữ số
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Hire Date */}
                  <div className="form-group">
                    <label className="form-label required">Ngày vào làm</label>
                    <DatePicker
                      id="hireDate-input"
                      style={{ paddingLeft: "30px" }}
                      value={formData.hireDate}
                      onChange={(date) => updateField("hireDate", date)}
                      placeholder="Chọn ngày vào làm"
                      maxDate={new Date()}
                      error={validation.hireDate}
                      required
                    />
                    {validation.hireDate && (
                      <p className="form-error">{validation.hireDate}</p>
                    )}
                    <p className="text-sm text-zen-gray-500 mt-1">
                      Không được chọn ngày trong tương lai
                    </p>
                  </div>

                  {/* Base Salary */}
                  <div className="form-group">
                    <label className="form-label required">
                      Lương cơ bản (VND)
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400" />
                      <input
                        type="text"
                        style={{ paddingLeft: "30px" }}
                        className={`form-input pl-10 ${
                          validation.baseSalary ? "error" : ""
                        }`}
                        value={
                          formData.baseSalary
                            ? formData.baseSalary.replace(
                                /\B(?=(\d{3})+(?!\d))/g,
                                "."
                              )
                            : ""
                        }
                        onChange={handleSalaryChange}
                        required
                      />
                    </div>
                    {validation.baseSalary && (
                      <p className="form-error">{validation.baseSalary}</p>
                    )}
                    <p className="text-sm text-zen-gray-500 mt-1">
                      Từ 0 đến 100.000.000 VND
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Status */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-2">
                <Settings className="h-5 w-5 text-zen-gray-600" />
                <h3 className="card-title">Trạng thái tài khoản</h3>
              </div>
            </div>
            <div className="card-content space-y-4">
              <div className="form-group">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => updateField("isActive", e.target.checked)}
                    className="form-checkbox"
                  />
                  <span className="font-medium">Kích hoạt tài khoản ngay</span>
                </label>
                <p className="text-sm text-zen-gray-500 mt-2">
                  {formData.isActive
                    ? "✅ Tài khoản sẽ được kích hoạt ngay sau khi tạo"
                    : "⏸️ Tài khoản sẽ ở trạng thái chờ kích hoạt"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Avatar Upload */}
          <div className="card">
            <div className="card-content">
              <AvatarUpload
                avatarPreview={formData.avatarPreview}
                onAvatarChange={handleAvatarChange}
                onAvatarRemove={handleAvatarRemove}
                error={validation.avatar}
              />
            </div>
          </div>

          {/* Summary */}
          <div className="card bg-gradient-to-br from-sakura-50 to-pink-50 border-sakura-200">
            <div className="card-content space-y-3">
              <h4 className="font-semibold text-zen-gray-800">
                📝 Tóm tắt thông tin
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-zen-gray-600">Loại tài khoản:</span>
                  <span className="font-medium">
                    {userType === "staff" ? "🔧 Nhân viên" : "👤 Khách hàng"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zen-gray-600">Trạng thái:</span>
                  <span className="font-medium">
                    {formData.isActive ? "✅ Hoạt động" : "⏸️ Chưa kích hoạt"}
                  </span>
                </div>
                {userType === "staff" && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-zen-gray-600">CCCD:</span>
                      <span className="font-medium">
                        {formData.nationalIdCard || "Chưa nhập"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zen-gray-600">Lương CB:</span>
                      <span className="font-medium">
                        {formData.baseSalary
                          ? `${parseInt(formData.baseSalary).toLocaleString(
                              "vi-VN"
                            )} ₫`
                          : "Chưa nhập"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="card">
            <div className="card-content space-y-3">
              <button
                type="submit"
                disabled={loading || emailChecking || cccdChecking}
                className="btn-primary w-full"
              >
                {loading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <span className="animate-spin">⏳</span>
                    <span>Đang tạo...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <UserPlus className="h-4 w-4" />
                    <span>
                      Tạo {userType === "staff" ? "nhân viên" : "khách hàng"}
                    </span>
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="btn-outline-secondary w-full"
              >
                Hủy bỏ
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminUserAdd;
