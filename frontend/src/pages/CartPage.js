import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft, Package, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const BUNDLE_RIBBON_COLORS = ['Red', 'Blue', 'Gold', 'Pink', 'Green', 'Purple', 'Silver', 'White'];

export default function CartPage() {
  const { items, cartTotal, cartCount, updateQuantity, removeItem, clearCart, addToCart } = useCart();
  const navigate = useNavigate();
  const [showBundleBuilder, setShowBundleBuilder] = useState(false);
  const [bundleName, setBundleName] = useState('My Custom Bundle');
  const [bundleRibbon, setBundleRibbon] = useState('Gold');

  const balloonItems = items.filter(i => i.product_type === 'balloon');
  const canBundle = balloonItems.length >= 2;

  const handleMakeBundle = async () => {
    const balloonNames = balloonItems.map(i => `${i.product_name} x${i.quantity}`).join(', ');
    const bundlePrice = balloonItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Remove individual balloons from cart
    for (const item of balloonItems) {
      await removeItem(item.id);
    }

    // Add as a single bundle item
    await addToCart({
      id: `custom-bundle-${Date.now()}`,
      type: 'bundle',
      name: bundleName || 'My Custom Bundle',
      price: bundlePrice,
      quantity: 1,
      options: {
        items: balloonNames,
        ribbonColor: bundleRibbon,
        balloonCount: balloonItems.reduce((sum, i) => sum + i.quantity, 0),
      },
    });

    setShowBundleBuilder(false);
    toast.success('Custom bundle created from your balloons!');
  };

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
    <div className="bg-slate-50 min-h-screen" data-testid="cart-page">
      <div className="relative overflow-hidden bg-[#0F172A]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#DC2626]/20 rounded-full blur-[80px]" />
        <div className="container mx-auto px-4 max-w-7xl py-10 md:py-14 relative z-10">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white mb-2">Your Cart</h1>
          <p className="text-slate-300 text-base">{cartCount} item{cartCount !== 1 ? 's' : ''} in your cart</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Bundle Builder Banner */}
        {canBundle && !showBundleBuilder && (
          <motion.div
            className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            data-testid="bundle-suggestion-banner"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#1E40AF] flex items-center justify-center shrink-0">
                <Package size={22} className="text-white" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-sm text-[#0F172A]">
                  You have {balloonItems.length} balloon{balloonItems.length > 1 ? 's' : ''} in your cart!
                </h3>
                <p className="text-xs text-slate-500">Combine them into a custom bundle with ribbon options.</p>
              </div>
            </div>
            <button
              onClick={() => setShowBundleBuilder(true)}
              className="inline-flex items-center gap-2 bg-[#1E40AF] text-white text-xs font-semibold rounded-full px-5 py-2.5 hover:bg-[#1E3A8A] transition-all hover:-translate-y-0.5 shrink-0"
              data-testid="make-bundle-btn"
            >
              <Sparkles size={14} /> Make a Bundle
            </button>
          </motion.div>
        )}

        {/* Bundle Builder Panel */}
        <AnimatePresence>
          {showBundleBuilder && (
            <motion.div
              className="mb-6 bg-white rounded-2xl border-2 border-[#1E40AF] p-6"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              data-testid="bundle-builder-panel"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-bold text-lg text-[#0F172A] flex items-center gap-2">
                  <Package size={20} className="text-[#1E40AF]" /> Create Custom Bundle
                </h3>
                <button onClick={() => setShowBundleBuilder(false)} className="text-slate-400 hover:text-slate-600" data-testid="close-bundle-builder">
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-slate-500 mb-4">
                Combining {balloonItems.length} balloon{balloonItems.length > 1 ? 's' : ''} into one bundle:
              </p>

              {/* Balloons being bundled */}
              <div className="space-y-2 mb-4 bg-slate-50 rounded-xl p-3">
                {balloonItems.map(item => (
                  <div key={item.id} className="flex justify-between text-xs text-slate-600">
                    <span>{item.product_name} x{item.quantity}</span>
                    <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between text-sm font-semibold text-[#0F172A]">
                  <span>Bundle Total</span>
                  <span className="text-[#DC2626]">${balloonItems.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Bundle options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Bundle Name</label>
                  <input
                    type="text"
                    value={bundleName}
                    onChange={e => setBundleName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                    placeholder="My Custom Bundle"
                    data-testid="bundle-name-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Ribbon Color</label>
                  <Select value={bundleRibbon} onValueChange={setBundleRibbon}>
                    <SelectTrigger className="h-9 text-sm" data-testid="bundle-ribbon-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BUNDLE_RIBBON_COLORS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <button
                onClick={handleMakeBundle}
                className="w-full flex items-center justify-center gap-2 bg-[#1E40AF] text-white font-semibold rounded-full py-3 text-sm hover:bg-[#1E3A8A] transition-all shadow-md"
                data-testid="confirm-bundle-btn"
              >
                <Sparkles size={16} /> Create Bundle
              </button>
            </motion.div>
          )}
        </AnimatePresence>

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
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 ${item.product_type === 'bundle' ? 'bg-blue-50' : 'bg-slate-50'}`}>
                  {item.product_type === 'bundle' ? <Package size={24} className="text-[#1E40AF]" /> : <ShoppingBag size={24} className="text-slate-300" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-sm text-[#0F172A] truncate">{item.product_name}</h3>
                  <p className="text-xs text-slate-400 capitalize">{item.product_type}</p>
                  {item.options && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(item.options).filter(([k, v]) => v !== null && v !== false && k !== 'helium').map(([k, v]) => (
                        <span key={k} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full">
                          {k === 'height' ? (v === 'floor' ? 'Floor height' : 'Table height') : `${k}: ${String(v)}`}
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
