import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem } from '@/types';
import { cartAPI } from '@/services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  addToCart: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Sync cart from server when authenticated
  useEffect(() => {
    const syncCart = async () => {
      if (isAuthenticated) {
        setIsLoading(true);
        try {
          const response = await cartAPI.get();
          if (response.success && response.cart) {
            // Map MongoDB cart items to local format
            const cartItems = response.cart.items.map((item: any) => ({
              id: item._id,
              type: item.type,
              fabricId: item.fabricId,
              fabricName: item.fabricName,
              designId: item.designId,
              designName: item.designName,
              measurements: item.measurements,
              uniformDetails: item.uniformDetails,
              fabricMeters: item.fabricMeters,
              price: item.price
            }));
            setItems(cartItems);
          }
        } catch (error) {
          console.error('Failed to sync cart:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        // Clear cart when logged out
        setItems([]);
      }
    };

    syncCart();
  }, [isAuthenticated]);

  const addItem = async (item: CartItem) => {
    // Optimistically update local state
    setItems(prev => [...prev, item]);

    if (isAuthenticated) {
      try {
        const response = await cartAPI.addItem({
          type: item.type,
          fabricId: item.fabricId,
          fabricName: item.fabricName,
          designId: item.designId,
          designName: item.designName,
          measurements: item.measurements,
          uniformDetails: item.uniformDetails,
          fabricMeters: item.fabricMeters,
          price: item.price
        });

        if (response.success && response.cart) {
          // Sync with server response
          const cartItems = response.cart.items.map((serverItem: any) => ({
            id: serverItem._id,
            type: serverItem.type,
            fabricId: serverItem.fabricId,
            fabricName: serverItem.fabricName,
            designId: serverItem.designId,
            designName: serverItem.designName,
            measurements: serverItem.measurements,
            uniformDetails: serverItem.uniformDetails,
            fabricMeters: serverItem.fabricMeters,
            price: serverItem.price
          }));
          setItems(cartItems);
        }
      } catch (error) {
        console.error('Failed to add item to cart:', error);
        // Revert on error
        setItems(prev => prev.filter(i => i.id !== item.id));
      }
    }
  };

  const removeItem = async (id: string) => {
    const itemToRemove = items.find(item => item.id === id);

    // Optimistically update local state
    setItems(prev => prev.filter(item => item.id !== id));

    if (isAuthenticated && itemToRemove) {
      try {
        await cartAPI.removeItem(id);
      } catch (error) {
        console.error('Failed to remove item from cart:', error);
        // Revert on error
        if (itemToRemove) {
          setItems(prev => [...prev, itemToRemove]);
        }
      }
    }
  };

  const updateQuantity = (id: string, quantity: number) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = async () => {
    const previousItems = [...items];

    // Optimistically clear local state
    setItems([]);

    if (isAuthenticated) {
      try {
        await cartAPI.clear();
      } catch (error) {
        console.error('Failed to clear cart:', error);
        // Revert on error
        setItems(previousItems);
      }
    }
  };

  const totalItems = items.length;
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        addToCart: addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isLoading
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
