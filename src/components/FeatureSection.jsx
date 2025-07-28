import React from "react";
import { Shield, Zap, Clock, RefreshCw } from "lucide-react";

const FeatureSection = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 bg-red-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-blue-500 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Tại Sao Chọn Sakura Home?
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Chúng tôi cam kết mang đến trải nghiệm mua sắm tuyệt vời nhất
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {[
            {
              icon: <Shield className="w-10 h-10 text-white" />,
              title: "Chính Hãng 100%",
              desc: "Nhập khẩu trực tiếp từ Nhật Bản, cam kết chất lượng",
              bg: "from-red-400 to-red-600",
              effect: "from-red-500/5 to-pink-500/5",
            },
            {
              icon: <Zap className="w-10 h-10 text-white" />,
              title: "Miễn Phí Vận Chuyển",
              desc: "Đơn hàng từ 500.000đ, giao hàng nhanh chóng",
              bg: "from-blue-400 to-blue-600",
              effect: "from-blue-500/5 to-cyan-500/5",
            },
            {
              icon: <Clock className="w-10 h-10 text-white" />,
              title: "Hỗ Trợ 24/7",
              desc: "Tư vấn nhiệt tình, giải đáp mọi thắc mắc",
              bg: "from-green-400 to-green-600",
              effect: "from-green-500/5 to-emerald-500/5",
            },
            {
              icon: <RefreshCw className="w-10 h-10 text-white" />,
              title: "Đổi Trả Dễ Dàng",
              desc: "Trong vòng 7 ngày, không cần lý do",
              bg: "from-purple-400 to-purple-600",
              effect: "from-purple-500/5 to-pink-500/5",
            },
          ].map((f, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${f.effect} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />
              <div className="relative">
                <div
                  className={`w-20 h-20 bg-gradient-to-br ${f.bg} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500 shadow-lg`}
                >
                  {f.icon}
                </div>
                <h3 className="font-bold text-xl text-gray-800 mb-3 text-center">
                  {f.title}
                </h3>
                <p className="text-gray-600 text-center leading-relaxed">
                  {f.desc}
                </p>
                <div
                  className={`mt-4 h-1 w-12 bg-gradient-to-r ${f.bg} rounded-full mx-auto group-hover:w-16 transition-all duration-500`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-3xl p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-red-600 mb-2">
                10K+
              </div>
              <div className="text-gray-600 font-semibold">Khách Hàng</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                5K+
              </div>
              <div className="text-gray-600 font-semibold">Sản Phẩm</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-600 mb-2">
                99%
              </div>
              <div className="text-gray-600 font-semibold">Hài Lòng</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-purple-600 mb-2">
                24/7
              </div>
              <div className="text-gray-600 font-semibold">Hỗ Trợ</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
