import React from "react";
import { Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";

const TopBar = () => {
  return (
    <div className="bg-red-600 text-white py-2">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center space-x-4">
            <span className="flex items-center">
              <Phone className="w-4 h-4 mr-1" /> 1900-1234
            </span>
            <span className="flex items-center">
              <Mail className="w-4 h-4 mr-1" /> info@nihonstore.vn
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Facebook className="w-4 h-4 hover:text-blue-200 cursor-pointer transition-colors" />
            <Instagram className="w-4 h-4 hover:text-pink-200 cursor-pointer transition-colors" />
            <Youtube className="w-4 h-4 hover:text-red-200 cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
