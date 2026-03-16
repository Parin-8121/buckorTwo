import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const CartContext = createContext();
const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function getSessionId() {
  let sid = localStorage.getItem('cart_session_id');
  if (!sid) {
    sid = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem('cart_session_id', sid);
  }
  return sid;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const sessionId = getSessionId();

  const fetchCart = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/cart/${sessionId}`);
      setItems(res.data);
    } catch (e) {
      console.error('Failed to fetch cart', e);
    }
  }, [sessionId]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (product) => {
    setLoading(true);
    try {
      await axios.post(`${API}/cart`, {
        session_id: sessionId,
        product_id: product.id,
        product_type: product.type || 'balloon',
        product_name: product.name,
        quantity: product.quantity || 1,
        price: product.price,
        options: product.options || null,
      });
      await fetchCart();
    } catch (e) {
      console.error('Failed to add to cart', e);
    }
    setLoading(false);
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      if (quantity <= 0) {
        await axios.delete(`${API}/cart/${itemId}`);
      } else {
        await axios.put(`${API}/cart/${itemId}`, { quantity });
      }
      await fetchCart();
    } catch (e) {
      console.error('Failed to update cart', e);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await axios.delete(`${API}/cart/${itemId}`);
      await fetchCart();
    } catch (e) {
      console.error('Failed to remove item', e);
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API}/cart/session/${sessionId}`);
      setItems([]);
    } catch (e) {
      console.error('Failed to clear cart', e);
    }
  };

  const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, loading, cartTotal, cartCount, sessionId, addToCart, updateQuantity, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
