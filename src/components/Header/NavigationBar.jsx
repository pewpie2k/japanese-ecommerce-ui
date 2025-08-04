import React from "react";
import { useCategories } from "../../hooks/useProducts.jsx";
import { LoadingSpinner } from "../UI/LoadingComponents.jsx";
import { transformCategories } from "../../utils/dataTransform";

const NavigationBar = ({
  isMenuOpen,
  selectedCategory,
  setSelectedCategory,
}) => {
  const { categories: rawCategories, loading } = useCategories();
  const categories = transformCategories(rawCategories);

  // Add "All" option at the beginning
  const allCategories = [
    {
      id: "all",
      slug: "all",
      name: "Tất cả",
      icon: "🛍️",
    },
    ...categories,
  ];

  if (loading) {
    return (
      <nav
        className={`${
          isMenuOpen ? "block" : "hidden"
        } md:block border-t border-gray-200`}
      >
        <div className="container mx-auto px-4 py-4">
          <LoadingSpinner />
        </div>
      </nav>
    );
  }

  return (
    <nav
      className={`${
        isMenuOpen ? "block" : "hidden"
      } md:block border-t border-gray-200`}
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-8 py-4">
          {allCategories.map((category) => (
            <button
              key={category.slug}
              onClick={() => setSelectedCategory(category.slug)}
              className={`flex items-center space-x-2 py-2 px-4 rounded-lg transition-colors ${
                selectedCategory === category.slug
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
