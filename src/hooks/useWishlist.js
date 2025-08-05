import { useState, useEffect } from "react";
import { wishlistService } from "../services/wishlistService";

export const useWishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load wishlist from API
  const loadWishlist = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await wishlistService.getWishlist();

      if (response.success) {
        setWishlists(response.items || []);

        // Extract all items from all wishlists for easy checking
        const allItems = [];
        if (response.items && Array.isArray(response.items)) {
          response.items.forEach((wishlist) => {
            if (wishlist.items && Array.isArray(wishlist.items)) {
              allItems.push(...wishlist.items);
            }
          });
        }
        setWishlistItems(allItems);
      } else {
        setError(response.message || "Không thể tải danh sách yêu thích");
      }
    } catch (error) {
      console.error("Error loading wishlist:", error);
      setError("Không thể tải danh sách yêu thích");
    } finally {
      setLoading(false);
    }
  };

  // Add to wishlist
  const addToWishlist = async (productId) => {
    try {
      setLoading(true);

      const response = await wishlistService.addToWishlist(productId);

      if (response.success) {
        await loadWishlist(); // Refresh list
        return { success: true, message: "Đã thêm vào danh sách yêu thích" };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      const errorMessage = "Không thể thêm vào danh sách yêu thích";
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Remove from wishlist
  const removeFromWishlist = async (wishlistItemId) => {
    try {
      setLoading(true);

      const response = await wishlistService.removeFromWishlist(wishlistItemId);

      if (response.success) {
        await loadWishlist(); // Refresh list
        return { success: true, message: "Đã xóa khỏi danh sách yêu thích" };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      const errorMessage = "Không thể xóa khỏi danh sách yêu thích";
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Toggle wishlist status
  const toggleWishlist = async (productId) => {
    // Check if product is in any wishlist
    const existingItem = wishlistItems.find(
      (item) => (item.productId || item.product?.id) === productId
    );

    if (existingItem) {
      // Product exists in wishlist, remove it
      return await removeFromWishlist(existingItem.id);
    } else {
      // Product not in wishlist, add it to default wishlist
      return await addToWishlist(productId);
    }
  };

  // Check if product is in wishlist
  const isInWishlist = (productId) => {
    return wishlistItems.some(
      (item) => (item.productId || item.product?.id) === productId
    );
  };

  // Move item from wishlist to cart
  const moveToCart = async (productId) => {
    try {
      setLoading(true);

      const response = await wishlistService.moveToCart(productId);

      if (response.success) {
        await loadWishlist(); // Refresh list after moving
        return { success: true, message: "Đã chuyển vào giỏ hàng" };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error moving to cart:", error);
      const errorMessage = "Không thể chuyển vào giỏ hàng";
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Move all items to cart
  const moveAllToCart = async () => {
    try {
      setLoading(true);

      const response = await wishlistService.moveAllToCart();

      if (response.success) {
        await loadWishlist(); // Refresh list after moving all
        return { success: true, message: "Đã chuyển tất cả vào giỏ hàng" };
      } else {
        setError(response.message);
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error("Error moving all to cart:", error);
      const errorMessage = "Không thể chuyển vào giỏ hàng";
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Get wishlist item count
  const getWishlistCount = () => {
    return wishlistItems.length;
  };

  // Load wishlist on mount
  useEffect(() => {
    loadWishlist();
  }, []);

  return {
    // State
    wishlistItems,
    loading,
    error,
    wishlistCount: getWishlistCount(),

    // Actions
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    loadWishlist,
    moveToCart,
    moveAllToCart,

    // Utilities
    isInWishlist,
    getWishlistCount,
  };
};

export default useWishlist;
