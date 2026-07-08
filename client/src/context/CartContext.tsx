import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

interface CartItem {
  id: number;
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  stock: number;
  images: string[];
  status: string;
  category_name?: string;
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  count: number;
  addToCart: (product_id: number, quantity?: number) => Promise<void>;
  updateQuantity: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  clearCart: () => Promise<void>;
  fetchCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType>(null!);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    try {
      const res = await cartAPI.getList();
      setItems(res.data.items || []);
    } catch { setItems([]); }
    finally { setLoading(false); }
  }, [user]);

  // 用户变化时重新获取购物车
  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = useCallback(async (product_id: number, quantity = 1) => {
    if (!user) throw new Error('请先登录');
    await cartAPI.add(product_id, quantity);
    await fetchCart();
  }, [user, fetchCart]);

  const updateQuantity = useCallback(async (id: number, quantity: number) => {
    await cartAPI.updateQuantity(id, quantity);
    await fetchCart();
  }, [fetchCart]);

  const removeItem = useCallback(async (id: number) => {
    await cartAPI.remove(id);
    await fetchCart();
  }, [fetchCart]);

  const clearCart = useCallback(async () => {
    await cartAPI.clear();
    setItems([]);
  }, []);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, loading, count, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
