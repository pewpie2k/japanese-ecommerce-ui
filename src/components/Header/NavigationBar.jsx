import React from "react";
import { categories } from "../../constants/mockData";

const NavigationBar = ({
  isMenuOpen,
  selectedCategory,
  setSelectedCategory,
}) => {
  return (
    <nav
      className={`${
        isMenuOpen ? "block" : "hidden"
      } md:block border-t border-gray-200`}
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 py-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center space-x-2 py-2 px-4 rounded-lg transition-colors ${
                selectedCategory === category.id
                  ? "bg-red-500 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span>{category.icon}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
