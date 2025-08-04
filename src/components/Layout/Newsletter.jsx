import React, { useState } from "react";

const Newsletter = ({ onSubscribe }) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      onSubscribe(email);
      setEmail("");
    }
  };

  return (
    <section className="py-16 bg-gradient-to-r from-red-500 to-pink-500">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          Nhận Tin Khuyến Mãi
        </h2>
        <p className="text-white opacity-90 mb-8 max-w-2xl mx-auto">
          Đăng ký để nhận thông tin về sản phẩm mới và ưu đãi đặc biệt từ Nihon
          Store
        </p>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row max-w-md mx-auto gap-4"
        >
          <input
            type="email"
            placeholder="Email của bạn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-3 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-white"
            required
          />
          <button
            type="submit"
            className="bg-white text-red-500 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Đăng Ký
          </button>
        </form>
      </div>
    </section>
  );
};

export default Newsletter;
