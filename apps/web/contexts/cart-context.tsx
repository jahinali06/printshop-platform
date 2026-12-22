'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { apiClient } from '@/lib/api-client';

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  sku: string;
  quantity: number;
  price: number;
  image?: string;
  options: {
    [key: string]: string;
  };
  variantId?: string;
  /** The exact choices made on the product page, so the item can be reopened and edited from the basket. */
  config?: CartItemConfig;
}

export interface CartItemConfig {
  selection: { [groupId: string]: string };
  quantity: number;
  deliveryId: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  /** Adds several saved lines at once (Reorder, or a quote put back into the basket). */
  addItems: (items: CartItem[]) => void;
  removeItem: (itemId: string) => void;
  /** Swaps a basket line for an edited version, keeping its place and how many of it are in the basket. */
  replaceItem: (itemId: string, item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string, options?: { [key: string]: string }) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'printshop_cart';

const generateItemId = (productId: string, options: { [key: string]: string }): string => {
  const optionsString = Object.keys(options)
    .sort()
    .map((key) => `${key}:${options[key]}`)
    .join('|');
  return `${productId}-${optionsString}`;
};

/** Adds lines to a basket, combining any that are the same item. */
const mergeLines = (base: CartItem[], extra: CartItem[]): CartItem[] => {
  const out = [...base];
  for (const line of extra) {
    const i = out.findIndex((x) => x.id === line.id);
    if (i > -1) out[i] = { ...out[i], quantity: Math.max(out[i].quantity, line.quantity) };
    else out.push(line);
  }
  return out;
};

/**
 * The basket. Visitors who aren't signed in keep it in this browser only.
 * When someone signs in, the basket they had in the browser is combined with the one saved
 * in their account, and from then on every change is saved to the database (carts / cart_items),
 * so it follows them to any device. Signing out empties the basket in this browser.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  // Saving waits until the stored basket has been read, so a page load never wipes it.
  const [loaded, setLoaded] = useState(false);
  // Which signed-in account the basket is currently in step with (null = not signed in).
  const [syncedUser, setSyncedUser] = useState<string | null>(null);
  const lastUser = useRef<string | null>(null);

  // Load cart from localStorage on mount
  useEffect(() => {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart));
      } catch (error) {
        console.error('Failed to parse cart:', error);
      }
    }
    setLoaded(true);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (loaded) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  // Signing in: combine this browser's basket with the saved one. Signing out: empty it.
  useEffect(() => {
    if (!loaded || authLoading) return;
    const userId = user?.id ?? null;
    if (userId === lastUser.current) return;
    const previous = lastUser.current;
    lastUser.current = userId;

    if (!userId) {
      setSyncedUser(null);
      if (previous) setItems([]); // signed out: don't leave their basket for the next person
      return;
    }
    let cancelled = false;
    apiClient
      .getCart()
      .then(({ items: saved }) => {
        if (cancelled) return;
        setItems((local) => mergeLines(saved as CartItem[], local));
        setSyncedUser(userId);
      })
      .catch(() => {
        // The API is unreachable: keep the browser basket and try again on the next sign-in.
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, authLoading, loaded]);

  // While signed in, save every change to the database (a moment after the last change).
  useEffect(() => {
    if (!syncedUser || syncedUser !== user?.id) return;
    const t = setTimeout(() => {
      apiClient.saveCart(items).catch((e) => console.error('Could not save the basket:', e));
    }, 400);
    return () => clearTimeout(t);
  }, [items, syncedUser, user?.id]);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  const addItem = (itemData: Omit<CartItem, 'id'>) => {
    const itemId = generateItemId(itemData.productId, itemData.options);

    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex((item) => item.id === itemId);

      if (existingItemIndex > -1) {
        // Item already exists, update quantity
        const updatedItems = [...currentItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + itemData.quantity,
        };
        return updatedItems;
      }
      return [...currentItems, { ...itemData, id: itemId }];
    });
  };

  const addItems = (lines: CartItem[]) => {
    setItems((currentItems) => {
      const out = [...currentItems];
      for (const line of lines) {
        const id = generateItemId(line.productId, line.options);
        const i = out.findIndex((x) => x.id === id);
        if (i > -1) out[i] = { ...out[i], quantity: out[i].quantity + line.quantity };
        else out.push({ ...line, id });
      }
      return out;
    });
  };

  const replaceItem = (itemId: string, itemData: Omit<CartItem, 'id'>) => {
    const newId = generateItemId(itemData.productId, itemData.options);
    setItems((currentItems) => {
      const old = currentItems.find((item) => item.id === itemId);
      if (!old) return [...currentItems, { ...itemData, id: newId }];
      const edited: CartItem = { ...itemData, id: newId, quantity: old.quantity };
      const twin = currentItems.find((item) => item.id === newId && item.id !== itemId);
      if (twin) {
        // The edit made it identical to another line: merge the two.
        return currentItems
          .filter((item) => item.id !== itemId)
          .map((item) => (item.id === newId ? { ...item, quantity: item.quantity + old.quantity } : item));
      }
      return currentItems.map((item) => (item.id === itemId ? edited : item));
    });
  };

  const removeItem = (itemId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (productId: string, options?: { [key: string]: string }): boolean => {
    if (!options) {
      return items.some((item) => item.productId === productId);
    }

    const itemId = generateItemId(productId, options);
    return items.some((item) => item.id === itemId);
  };

  const value: CartContextType = {
    items,
    itemCount,
    subtotal,
    addItem,
    addItems,
    removeItem,
    replaceItem,
    updateQuantity,
    clearCart,
    isInCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
