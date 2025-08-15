import React from "react";

const CategoriesShowcase = () => {
  const categories = [
    {
      id: 1,
      name: "Mỹ Phẩm & Skincare",
      image: "/api/placeholder/300/200",
      productCount: "120+ sản phẩm",
      color: "from-pink-400 to-rose-500",
      description: "Chăm sóc da theo chuẩn Nhật",
    },
    {
      id: 2,
      name: "Thực Phẩm & Đồ Uống",
      image: "/api/placeholder/300/200",
      productCount: "80+ sản phẩm",
      color: "from-green-400 to-emerald-500",
      description: "Hương vị authentic từ Nhật",
    },
    {
      id: 3,
      name: "Điện Tử & Gia Dụng",
      image: "/api/placeholder/300/200",
      productCount: "60+ sản phẩm",
      color: "from-blue-400 to-indigo-500",
      description: "Công nghệ tiên tiến Nhật Bản",
    },
    {
      id: 4,
      name: "Thời Trang & Phụ Kiện",
      image: "/api/placeholder/300/200",
      productCount: "90+ sản phẩm",
      color: "from-purple-400 to-violet-500",
      description: "Style Nhật thanh lịch",
    },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Khám Phá Danh Mục Sản Phẩm
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Từ mỹ phẩm đến công nghệ, chúng tôi có đầy đủ những gì bạn cần từ
            Nhật Bản
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
          {categories.map((category) => (
            <div key={category.id} className="group cursor-pointer">
              <div className="relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-80`}
                ></div>

                <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                  <h3 className="font-bold text-xl mb-2">{category.name}</h3>
                  <p className="text-sm opacity-90 mb-1">
                    {category.description}
                  </p>
                  <p className="text-sm font-medium">{category.productCount}</p>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <button className="bg-white text-gray-800 px-6 py-2 rounded-full font-medium hover:bg-gray-100 transition-colors">
                    Xem Ngay
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesShowcase;
