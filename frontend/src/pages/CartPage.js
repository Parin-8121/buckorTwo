import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, cartTotal, cartCount, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center" data-testid="cart-page-empty">
        <div className="text-center px-4">
          <ShoppingBag size={64} className="mx-auto text-slate-200 mb-4" />
          <h2 className="font-heading font-bold text-2xl text-[#0F172A] mb-2">Your Cart is Empty</h2>
          <p className="text-sm text-slate-500 mb-6">Browse our balloons and add some to your cart!</p>
          <Link
            to="/order"
            className="inline-flex items-center gap-2 bg-[#DC2626] text-white font-semibold rounded-full px-6 py-3 text-sm hover:bg-[#B91C1C] transition-all"
            data-testid="cart-shop-now-btn"
          >
            Browse Balloons <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen" data-testid="cart-page">
      <div className="bg-gradient-to-r from-blue-50 to-red-50 py-10 md:py-14">
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A] mb-2">Your Cart</h1>
          <p className="text-base text-slate-500">{cartCount} item{cartCount !== 1 ? 's' : ''} in your cart</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4" data-testid="cart-items-list">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                className="bg-white rounded-xl border border-slate-100 p-4 flex items-center gap-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`cart-item-${item.id}`}
              >
                <div className="w-16 h-16 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                  <ShoppingBag size={24} className="text-slate-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-sm text-[#0F172A] truncate">{item.product_name}</h3>
                  <p className="text-xs text-slate-400 capitalize">{item.product_type}</p>
                  {item.options && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(item.options).map(([k, v]) => v && (
                        <span key={k} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full">
                          {k}: {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2" data-testid={`quantity-controls-${item.id}`}>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
                    data-testid={`decrease-qty-${item.id}`}
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-sm font-semibold w-6 text-center" data-testid={`qty-display-${item.id}`}>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
                    data-testid={`increase-qty-${item.id}`}
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-heading font-bold text-[#DC2626]">${(item.price * item.quantity).toFixed(2)}</p>
                  <p className="text-[10px] text-slate-400">${item.price.toFixed(2)} each</p>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-slate-300 hover:text-[#DC2626] transition-colors"
                  data-testid={`remove-item-${item.id}`}
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}

            <div className="flex justify-between items-center pt-2">
              <Link to="/order" className="inline-flex items-center gap-1 text-sm text-[#1E40AF] font-medium hover:underline" data-testid="continue-shopping-link">
                <ArrowLeft size={14} /> Continue Shopping
              </Link>
              <button
                onClick={clearCart}
                className="text-xs text-slate-400 hover:text-[#DC2626] transition-colors"
                data-testid="clear-cart-btn"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div data-testid="order-summary">
            <div className="bg-slate-50 rounded-2xl p-6 sticky top-24">
              <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4">Order Summary</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Subtotal ({cartCount} items)</span>
                  <span className="font-semibold text-[#0F172A]">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Pickup/Delivery</span>
                  <span className="text-slate-400 text-xs">Calculated at checkout</span>
                </div>
                <div className="border-t border-slate-200 pt-3 flex justify-between">
                  <span className="font-heading font-bold text-[#0F172A]">Estimated Total</span>
                  <span className="font-heading font-bold text-xl text-[#DC2626]">${cartTotal.toFixed(2)}</span>
                </div>
              </div>
              <Link
                to="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-[#DC2626] text-white font-semibold rounded-full py-3.5 text-sm hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(220,38,38,0.39)]"
                data-testid="proceed-checkout-btn"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </Link>
              <p className="text-[10px] text-slate-400 text-center mt-3">Secure payment powered by Stripe</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
