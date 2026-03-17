import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { User, Phone, Mail, MapPin, Clock, Calendar, Truck, Store, CreditCard, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TIME_SLOTS = [
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
  '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM',
];

export default function CheckoutPage() {
  const { items, cartTotal, sessionId } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    email: '',
    order_type: 'pickup',
    delivery_address: '',
    pickup_date: '',
    pickup_time: '',
    special_instructions: '',
  });
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState({});

  const deliveryFee = form.order_type === 'delivery' ? 5.99 : 0;
  const total = cartTotal + deliveryFee;

  const validate = () => {
    const errs = {};
    if (!form.customer_name.trim()) errs.customer_name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.pickup_date) errs.pickup_date = 'Date is required';
    if (!form.pickup_time) errs.pickup_time = 'Time is required';
    if (form.order_type === 'delivery' && !form.delivery_address.trim()) errs.delivery_address = 'Delivery address is required';
    if (form.order_type === 'delivery' && cartTotal < 25) errs.delivery_min = 'Minimum order for delivery is $25';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setProcessing(true);
    try {
      // Create order
      const orderRes = await axios.post(`${API}/orders`, {
        session_id: sessionId,
        ...form,
      });
      const orderId = orderRes.data.id;

      // Create checkout session
      const origin = window.location.origin;
      const checkoutRes = await axios.post(`${API}/checkout/session`, {
        order_id: orderId,
        origin_url: origin,
      });

      // Redirect to Stripe
      if (checkoutRes.data.url) {
        window.location.href = checkoutRes.data.url;
      }
    } catch (e) {
      const msg = e.response?.data?.detail || 'Something went wrong. Please try again.';
      toast.error(msg);
      setProcessing(false);
    }
  };

  const update = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="bg-slate-50 min-h-screen" data-testid="checkout-page">
      <div className="relative overflow-hidden bg-[#0F172A]">
        <div className="absolute top-0 left-0 w-64 h-64 bg-[#1E40AF]/20 rounded-full blur-[80px]" />
        <div className="container mx-auto px-4 max-w-7xl py-10 md:py-14 relative z-10">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white mb-2">Checkout</h1>
          <p className="text-slate-300 text-base">Complete your order details below</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Customer Info */}
              <motion.div
                className="bg-white rounded-2xl border border-slate-100 p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                data-testid="customer-info-section"
              >
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4 flex items-center gap-2">
                  <User size={18} className="text-[#1E40AF]" /> Customer Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Name *</label>
                    <input
                      type="text"
                      value={form.customer_name}
                      onChange={e => update('customer_name', e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${errors.customer_name ? 'border-red-300' : 'border-slate-200'}`}
                      placeholder="Your full name"
                      data-testid="checkout-name-input"
                    />
                    {errors.customer_name && <p className="text-xs text-[#DC2626] mt-1">{errors.customer_name}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Phone *</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => update('phone', e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${errors.phone ? 'border-red-300' : 'border-slate-200'}`}
                      placeholder="(905) 000-0000"
                      data-testid="checkout-phone-input"
                    />
                    {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Email *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => update('email', e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${errors.email ? 'border-red-300' : 'border-slate-200'}`}
                      placeholder="your@email.com"
                      data-testid="checkout-email-input"
                    />
                    {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                  </div>
                </div>
              </motion.div>

              {/* Pickup or Delivery */}
              <motion.div
                className="bg-white rounded-2xl border border-slate-100 p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                data-testid="order-type-section"
              >
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4 flex items-center gap-2">
                  <Truck size={18} className="text-[#1E40AF]" /> Pickup or Delivery
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => update('order_type', 'pickup')}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      form.order_type === 'pickup'
                        ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                    data-testid="order-type-pickup"
                  >
                    <Store size={24} className="mx-auto mb-2" />
                    <span className="text-sm font-semibold block">In-Store Pickup</span>
                    <span className="text-xs">Free</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => update('order_type', 'delivery')}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      form.order_type === 'delivery'
                        ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                    data-testid="order-type-delivery"
                  >
                    <Truck size={24} className="mx-auto mb-2" />
                    <span className="text-sm font-semibold block">Local Delivery</span>
                    <span className="text-xs">$5.99</span>
                  </button>
                </div>

                {form.order_type === 'delivery' && (
                  <div className="space-y-3">
                    <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 flex items-start gap-2" data-testid="delivery-info-notice">
                      <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-amber-700">
                        <p className="font-semibold">Delivery Rules:</p>
                        <ul className="list-disc pl-3 mt-1 space-y-0.5">
                          <li>Available within 15 km radius</li>
                          <li>Minimum order $25</li>
                          <li>At least 1 hour notice required</li>
                        </ul>
                      </div>
                    </div>
                    {errors.delivery_min && (
                      <p className="text-xs text-[#DC2626]">{errors.delivery_min}</p>
                    )}
                    <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Delivery Address *</label>
                      <input
                        type="text"
                        value={form.delivery_address}
                        onChange={e => update('delivery_address', e.target.value)}
                        className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${errors.delivery_address ? 'border-red-300' : 'border-slate-200'}`}
                        placeholder="Full delivery address"
                        data-testid="delivery-address-input"
                      />
                      {errors.delivery_address && <p className="text-xs text-[#DC2626] mt-1">{errors.delivery_address}</p>}
                    </div>
                  </div>
                )}

                {form.order_type === 'pickup' && (
                  <div className="bg-green-50 border border-green-100 rounded-lg p-3 flex items-start gap-2" data-testid="pickup-info-notice">
                    <Store size={16} className="text-green-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-green-700">
                      <p className="font-semibold">Pickup at: Buck or Two Plus Caledonia</p>
                      <p>172 Argyle St N Unit 2/3/4, Caledonia, ON</p>
                      <p className="mt-1">Same-day pickup available! No minimum order.</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Date & Time */}
              <motion.div
                className="bg-white rounded-2xl border border-slate-100 p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                data-testid="date-time-section"
              >
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4 flex items-center gap-2">
                  <Calendar size={18} className="text-[#1E40AF]" /> Date & Time
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
                      {form.order_type === 'pickup' ? 'Pickup' : 'Delivery'} Date *
                    </label>
                    <input
                      type="date"
                      value={form.pickup_date}
                      onChange={e => update('pickup_date', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] ${errors.pickup_date ? 'border-red-300' : 'border-slate-200'}`}
                      data-testid="checkout-date-input"
                    />
                    {errors.pickup_date && <p className="text-xs text-[#DC2626] mt-1">{errors.pickup_date}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">
                      {form.order_type === 'pickup' ? 'Pickup' : 'Delivery'} Time *
                    </label>
                    <Select value={form.pickup_time} onValueChange={v => update('pickup_time', v)}>
                      <SelectTrigger className={`h-10 ${errors.pickup_time ? 'border-red-300' : ''}`} data-testid="checkout-time-select">
                        <Clock size={14} className="mr-2 text-slate-400" />
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {errors.pickup_time && <p className="text-xs text-[#DC2626] mt-1">{errors.pickup_time}</p>}
                  </div>
                </div>
              </motion.div>

              {/* Special Instructions */}
              <motion.div
                className="bg-white rounded-2xl border border-slate-100 p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                data-testid="special-instructions-section"
              >
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4">Special Instructions</h3>
                <textarea
                  value={form.special_instructions}
                  onChange={e => update('special_instructions', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] resize-none"
                  placeholder="Any special requests? (e.g., custom message on balloons, specific arrangement)"
                  data-testid="special-instructions-input"
                />
              </motion.div>
            </div>

            {/* Order Summary Sidebar */}
            <div data-testid="checkout-summary">
              <div className="bg-slate-50 rounded-2xl p-6 sticky top-24">
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-4">Order Summary</h3>

                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-slate-600 truncate mr-2">
                        {item.product_name} x{item.quantity}
                      </span>
                      <span className="font-semibold text-[#0F172A] shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-semibold">${cartTotal.toFixed(2)}</span>
                  </div>
                  {form.order_type === 'delivery' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Delivery Fee</span>
                      <span className="font-semibold">${deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-2 flex justify-between">
                    <span className="font-heading font-bold text-[#0F172A]">Total</span>
                    <span className="font-heading font-bold text-xl text-[#DC2626]">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full mt-6 flex items-center justify-center gap-2 bg-[#DC2626] text-white font-semibold rounded-full py-3.5 text-sm hover:bg-[#B91C1C] transition-all disabled:opacity-50 shadow-[0_4px_14px_0_rgba(220,38,38,0.39)]"
                  data-testid="pay-now-btn"
                >
                  <CreditCard size={16} />
                  {processing ? 'Processing...' : `Pay $${total.toFixed(2)} Now`}
                </button>

                <div className="mt-4 space-y-2 text-center">
                  <p className="text-[10px] text-slate-400">Secure payment powered by Stripe</p>
                  <p className="text-[10px] text-slate-400">PayPal option coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
