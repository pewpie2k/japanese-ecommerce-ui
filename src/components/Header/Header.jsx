import React from 'react';
import TopBar from './TopBar';
import MainHeader from './MainHeader';
import NavigationBar from './NavigationBar';

const Header = ({ 
  isMenuOpen, 
  setIsMenuOpen,
  selectedCategory,
  setSelectedCategory,
  cartItems,
  user,
  isUserMenuOpen,
  setIsUserMenuOpen,
  setIsLoginModalOpen,
  setIsSignupModalOpen,
  handleLogout
}) => {
  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      {/* Top Bar */}
      <TopBar />

      {/* Main Header */}
      <MainHeader 
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        cartItems={cartItems}
        user={user}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
        setIsSignupModalOpen={setIsSignupModalOpen}
        handleLogout={handleLogout}
      />

      {/* Navigation */}
      <NavigationBar 
        isMenuOpen={isMenuOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />
    </header>
  );
};

export default Header;