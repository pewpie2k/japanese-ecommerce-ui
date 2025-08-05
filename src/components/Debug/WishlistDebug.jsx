import React, { useState, useEffect } from "react";
import { wishlistService } from "../../services/wishlistService";

const WishlistDebug = () => {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testWishlistAPI = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("🧪 Testing wishlist API...");
      const result = await wishlistService.getWishlist();

      console.log("🧪 Raw API Response:", result);
      setResponse(result);

      // Process the items like useWishlist does
      const allItems = [];
      if (result.success && result.items && Array.isArray(result.items)) {
        result.items.forEach((wishlist) => {
          console.log("🧪 Processing wishlist:", wishlist);
          if (wishlist.items && Array.isArray(wishlist.items)) {
            allItems.push(...wishlist.items);
          }
        });
      }

      console.log("🧪 Extracted items:", allItems);
      console.log("🧪 Total item count:", allItems.length);
    } catch (err) {
      console.error("🧪 Wishlist API error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testWishlistAPI();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-blue-500 rounded-lg p-4 max-w-sm max-h-96 overflow-auto shadow-lg z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-blue-600">Wishlist Debug</h3>
        <button
          onClick={testWishlistAPI}
          className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
        >
          Refresh
        </button>
      </div>

      {loading && <div className="text-blue-600">Loading...</div>}

      {error && <div className="text-red-600 text-sm">Error: {error}</div>}

      {response && (
        <div className="text-xs">
          <div className="mb-2">
            <strong>Success:</strong> {response.success ? "Yes" : "No"}
          </div>

          {response.message && (
            <div className="mb-2">
              <strong>Message:</strong> {response.message}
            </div>
          )}

          <div className="mb-2">
            <strong>Wishlists Count:</strong> {response.items?.length || 0}
          </div>

          {response.items &&
            response.items.map((wishlist, i) => (
              <div key={i} className="mb-2 border border-gray-300 p-2 rounded">
                <div>
                  <strong>Wishlist {i + 1}:</strong>
                </div>
                <div>Items: {wishlist.items?.length || 0}</div>
                {wishlist.items &&
                  wishlist.items.slice(0, 2).map((item, j) => (
                    <div
                      key={j}
                      className="ml-2 text-xs border-l-2 border-blue-200 pl-2"
                    >
                      <div>ID: {item.wishlistItemId || item.id}</div>
                      <div>
                        Product: {item.productName || item.name || "No name"}
                      </div>
                      <div>
                        Price: {item.unitPrice || item.price || "No price"}
                      </div>
                    </div>
                  ))}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default WishlistDebug;
