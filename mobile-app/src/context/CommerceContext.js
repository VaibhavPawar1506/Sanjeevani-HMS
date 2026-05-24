import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CommerceContext = createContext(null);

/**
 * CommerceProvider — local-only wishlist for the Pharmacy screens.
 * Stores wishlisted product IDs in component state (no persistence yet).
 */
export const CommerceProvider = ({ children }) => {
  const [wishlistIds, setWishlistIds] = useState([]);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const clearWishlist = useCallback(() => setWishlistIds([]), []);

  const value = useMemo(
    () => ({ wishlistIds, toggleWishlist, isWishlisted, clearWishlist }),
    [wishlistIds, toggleWishlist, isWishlisted, clearWishlist]
  );

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
};

export const useCommerce = () => {
  const ctx = useContext(CommerceContext);
  if (!ctx) throw new Error('useCommerce must be used within a CommerceProvider');
  return ctx;
};
