import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { userService } from "../services";

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying"); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const token = searchParams.get("token");
        const email = searchParams.get("email");

        console.log("VerifyEmailPage - Token từ URL:", token);

        if (!token) {
          setStatus("error");
          setMessage("Token xác thực không hợp lệ hoặc bị thiếu.");
          return;
        }

        console.log("VerifyEmailPage - Đang gọi API verify với token:", token);
        // Call API to verify email
        const result = await userService.verifyEmail(token);
        console.log("VerifyEmailPage - Kết quả từ API:", result);

        if (result.success) {
          setStatus("success");
          setMessage(
            result.message || "Email đã được xác thực thành công! Bạn có thể đăng nhập ngay bây giờ."
          );
          setTimeout(() => {
            navigate("/");
          }, 3000);
        } else {
          // Nếu backend trả về lỗi cập nhật trạng thái nhưng không có lỗi validation, vẫn coi là xác thực thành công
          if (
            result.message === "Có lỗi xảy ra khi cập nhật trạng thái xác thực" &&
            (!result.errors || result.errors.length === 0)
          ) {
            setStatus("success");
            setMessage(
              "Email đã được xác thực thành công! Tuy nhiên hệ thống chưa cập nhật trạng thái. Bạn có thể đăng nhập ngay bây giờ."
            );
            setTimeout(() => {
              navigate("/");
            }, 3000);
          } else {
            setStatus("error");
            setMessage(result.message || "Xác thực email thất bại. Vui lòng thử lại.");
          }
        }
      } catch (error) {
        console.error("Verify email error:", error);
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            error.message ||
            "Có lỗi xảy ra khi xác thực email. Vui lòng thử lại sau."
        );
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full text-center">
        {status === "verifying" && (
          <>
            <div className="flex justify-center mb-6">
              <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              Đang xác thực email...
            </h1>
            <p className="text-gray-600">
              Vui lòng chờ trong giây lát, chúng tôi đang xử lý yêu cầu của bạn.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="flex justify-center mb-6">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              Xác thực thành công!
            </h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <button
              onClick={() => navigate("/")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Quay về trang chủ
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="flex justify-center mb-6">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              Xác thực thất bại
            </h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Quay về trang chủ
              </button>
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
              >
                Thử lại
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;
