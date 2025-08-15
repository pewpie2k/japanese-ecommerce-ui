import React, { useState } from "react";
import { Award, Users, Heart, Gift, Play } from "lucide-react";

const BrandStorySection = () => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  const achievements = [
    { icon: Award, number: "5", label: "Năm Kinh Nghiệm" },
    { icon: Users, number: "1000+", label: "Khách Hàng Tin Tưởng" },
    { icon: Heart, number: "50+", label: "Thương Hiệu Nhật" },
    { icon: Gift, number: "10000+", label: "Đơn Hàng Thành Công" },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div>
            <h2 className="text-4xl font-bold text-gray-800 mb-6">
              Câu Chuyện Của <span className="text-red-500">Sakura Home</span>
            </h2>
            <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
              <p>
                Bắt đầu từ tình yêu dành cho văn hóa và sản phẩm Nhật Bản,
                Sakura Home được thành lập với sứ mệnh mang đến những sản phẩm
                chất lượng cao từ đất nước mặt trời mọc.
              </p>
              <p>
                Chúng tôi tin rằng mỗi sản phẩm không chỉ là hàng hóa, mà còn là
                cầu nối văn hóa, mang đến cho bạn trải nghiệm authentic của
                lifestyle Nhật Bản.
              </p>
            </div>

            {/* Achievements */}
            <div className="grid grid-cols-2 gap-6 mt-12">
              {achievements.map((achievement, index) => {
                const IconComponent = achievement.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <IconComponent className="w-8 h-8 text-red-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-800">
                      {achievement.number}
                    </div>
                    <div className="text-gray-600">{achievement.label}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Video/Image */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="/api/placeholder/600/400"
                alt="Sakura Home Story"
                className="w-full h-96 object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                <button
                  onClick={() => setIsVideoOpen(true)}
                  className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-transform"
                >
                  <Play className="w-8 h-8 text-red-500 ml-1" />
                </button>
              </div>
            </div>

            {/* Floating elements */}
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-red-500 rounded-full opacity-20"></div>
            <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-pink-500 rounded-full opacity-30"></div>

            {/* Video Modal - Simple version */}
            {isVideoOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
                onClick={() => setIsVideoOpen(false)}
              >
                <div className="relative bg-white p-4 rounded-lg max-w-4xl mx-4">
                  <button
                    onClick={() => setIsVideoOpen(false)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    ×
                  </button>
                  <div className="w-96 h-64 bg-gray-200 rounded flex items-center justify-center">
                    <p className="text-gray-500">Video placeholder</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BrandStorySection;
