'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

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
  removeItem: (itemId: string) => void;
  /** Swaps a basket line for an edited version, keeping its place and how many of it are in the basket. */
  replaceItem: (itemId: string, item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string, options?: { [key: string]: string }) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'printshop_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // Saving waits until the stored basket has been read, so a page load never wipes it.
  const [loaded, setLoaded] = useState(false);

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

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  const generateItemId = (
    productId: string,
    options: { [key: string]: string }
  ): string => {
    const optionsString = Object.keys(options)
      .sort()
      .map((key) => `${key}:${options[key]}`)
      .join('|');
    return `${productId}-${optionsString}`;
  };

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
      } else {
        // Add new item
        return [
          ...currentItems,
          {
            ...itemData,
            id: itemId,
          },
        ];
      }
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
      currentItems.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (
    productId: string,
    options?: { [key: string]: string }
  ): boolean => {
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
