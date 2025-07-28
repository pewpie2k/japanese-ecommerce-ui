import React from 'react';
import { Facebook, Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">N</div>
              <span className="text-xl font-bold">Sakura Home</span>
            </div>
            <p className="text-gray-400 mb-4">
              Chuyên cung cấp các sản phẩm chính hãng từ Nhật Bản với chất lượng cao nhất.
            </p>
            <div className="flex space-x-4">
              <Facebook className="w-5 h-5 hover:text-blue-400 cursor-pointer" />
              <Instagram className="w-5 h-5 hover:text-pink-400 cursor-pointer" />
              <Youtube className="w-5 h-5 hover:text-red-400 cursor-pointer" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Liên Kết Nhanh</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white">Về Chúng Tôi</a></li>
              <li><a href="#" className="hover:text-white">Sản Phẩm</a></li>
              <li><a href="#" className="hover:text-white">Tin Tức</a></li>
              <li><a href="#" className="hover:text-white">Liên Hệ</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-semibold mb-4">Chăm Sóc Khách Hàng</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white">Hướng Dẫn Mua Hàng</a></li>
              <li><a href="#" className="hover:text-white">Chính Sách Đổi Trả</a></li>
              <li><a href="#" className="hover:text-white">Câu Hỏi Thường Gặp</a></li>
              <li><a href="#" className="hover:text-white">Bảo Mật Thông Tin</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Thông Tin Liên Hệ</h3>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                <span>123 Đường ABC, Quận 1, TP.HCM</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5" />
                <span>1900-1234</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5" />
                <span>info@nihonstore.vn</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2025 Nihon Store. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
