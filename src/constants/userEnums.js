/**
 * User Management Enums
 * Theo chuẩn từ Backend API
 */

// ============================================
// USER ROLES
// ============================================
export const UserRole = {
  CUSTOMER: 1,
  STAFF: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export const UserRoleNames = {
  [UserRole.CUSTOMER]: "Customer",
  [UserRole.STAFF]: "Staff",
  [UserRole.ADMIN]: "Admin",
  [UserRole.SUPER_ADMIN]: "SuperAdmin",
};

export const UserRoleDisplayNames = {
  [UserRole.CUSTOMER]: "Khách hàng",
  [UserRole.STAFF]: "Nhân viên",
  [UserRole.ADMIN]: "Quản lý",
  [UserRole.SUPER_ADMIN]: "Quản trị viên",
};

// ============================================
// ACCOUNT STATUS
// ============================================
export const AccountStatus = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
  BANNED: 4,
  INACTIVE: 5,
};

export const AccountStatusNames = {
  [AccountStatus.PENDING]: "Pending",
  [AccountStatus.ACTIVE]: "Active",
  [AccountStatus.SUSPENDED]: "Suspended",
  [AccountStatus.BANNED]: "Banned",
  [AccountStatus.INACTIVE]: "Inactive",
};

export const AccountStatusDisplayNames = {
  [AccountStatus.PENDING]: "Chờ xác thực",
  [AccountStatus.ACTIVE]: "Hoạt động",
  [AccountStatus.SUSPENDED]: "Tạm khóa",
  [AccountStatus.BANNED]: "Cấm vĩnh viễn",
  [AccountStatus.INACTIVE]: "Không hoạt động",
};

// ============================================
// GENDER
// ============================================
export const Gender = {
  UNKNOWN: 0,
  MALE: 1,
  FEMALE: 2,
  OTHER: 3,
};

export const GenderDisplayNames = {
  [Gender.UNKNOWN]: "Không xác định",
  [Gender.MALE]: "Nam",
  [Gender.FEMALE]: "Nữ",
  [Gender.OTHER]: "Khác",
};

// ============================================
// USER TIER (For Customers)
// ============================================
export const UserTier = {
  BRONZE: 1, // 0 - 1M VND
  SILVER: 2, // 1M - 5M VND
  GOLD: 3, // 5M - 10M VND
  PLATINUM: 4, // 10M - 20M VND
  DIAMOND: 5, // 20M+ VND
};

export const UserTierDisplayNames = {
  [UserTier.BRONZE]: "Đồng",
  [UserTier.SILVER]: "Bạc",
  [UserTier.GOLD]: "Vàng",
  [UserTier.PLATINUM]: "Bạch kim",
  [UserTier.DIAMOND]: "Kim cương",
};

// ============================================
// REQUIRED FIELDS BY ROLE
// ============================================

// Customer (Role = 1) - Minimal fields
export const CustomerRequiredFields = [
  "firstName", // Họ (bắt buộc)
  "lastName", // Tên (bắt buộc)
  "email", // Email (bắt buộc, unique)
  "password", // Mật khẩu (bắt buộc, min 3 ký tự)
  "role", // Role = 1
];

// Staff/Admin/SuperAdmin (Role >= 2) - Full fields
export const StaffRequiredFields = [
  "firstName", // Họ (bắt buộc)
  "lastName", // Tên (bắt buộc)
  "email", // Email (bắt buộc, unique)
  "password", // Mật khẩu (bắt buộc, min 3 ký tự)
  "role", // Role >= 2
  "nationalIdCard", // CCCD (bắt buộc, unique, max 20 ký tự)
  "hireDate", // Ngày vào làm (bắt buộc, không được trong tương lai)
  "baseSalary", // Lương cơ bản (bắt buộc, > 0, max 100,000,000)
];
