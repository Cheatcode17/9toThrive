import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";

type WishlistContextValue = {
  items: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  has: (id: string) => boolean;
};

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

const WISHLIST_KEY = "wishlist_v1";

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("persist wishlist error:", e);
    }
  }, [items]);

  const add = (id: string) => {
    setItems((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((pid) => pid !== id));
  };

  const has = (id: string) => items.includes(id);

  return <WishlistContext.Provider value={{ items, add, remove, has }}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
};
