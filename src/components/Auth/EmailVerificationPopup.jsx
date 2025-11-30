import React from "react";
import { MailCheck } from "lucide-react";

const EmailVerificationPopup = ({ isOpen, onClose, onResend, isLoginContext = false }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center relative">
        <MailCheck className="mx-auto mb-4 text-emerald-600" size={48} />
        <h3 className="text-xl font-bold mb-2">Xác thực email</h3>
        <p className="text-gray-700 mb-4">
          {isLoginContext 
            ? "Email của bạn đã được đăng ký nhưng chưa được xác thực. Bạn có muốn gửi lại email xác thực không?"
            : "Vui lòng kiểm tra email và nhấn vào liên kết xác thực để hoàn tất đăng ký tài khoản."
          }
        </p>
        <button
          onClick={onResend}
          className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white px-4 py-2 rounded-xl font-medium shadow hover:scale-105 transition"
        >
          Gửi lại email xác nhận
        </button>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default EmailVerificationPopup;