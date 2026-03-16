import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, AlertCircle, Home, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCart();
  const [status, setStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      setStatus('error');
      return;
    }
    pollStatus();
  }, [sessionId]);

  const pollStatus = async () => {
    const maxAttempts = 5;
    const pollOnce = async (attempt) => {
      if (attempt >= maxAttempts) {
        setStatus('timeout');
        return;
      }
      try {
        const res = await axios.get(`${API}/checkout/status/${sessionId}`);
        if (res.data.payment_status === 'paid') {
          setStatus('paid');
          clearCart();
          return;
        } else if (res.data.status === 'expired') {
          setStatus('expired');
          return;
        }
        setAttempts(attempt + 1);
        setTimeout(() => pollOnce(attempt + 1), 2000);
      } catch (e) {
        setStatus('error');
      }
    };
    pollOnce(0);
  };

  return (
    <div className="bg-white min-h-screen flex items-center justify-center p-4" data-testid="payment-success-page">
      <motion.div
        className="max-w-md w-full text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        {status === 'checking' && (
          <div data-testid="payment-checking">
            <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
              <Clock size={36} className="text-[#1E40AF] animate-pulse" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-[#0F172A] mb-2">Verifying Payment...</h2>
            <p className="text-sm text-slate-500">Please wait while we confirm your payment.</p>
            <div className="mt-4 flex justify-center">
              <div className="w-8 h-8 border-4 border-[#1E40AF] border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        )}

        {status === 'paid' && (
          <div data-testid="payment-confirmed">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-[#16A34A]" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-[#0F172A] mb-2">Payment Successful!</h2>
            <p className="text-sm text-slate-500 mb-6">
              Thank you for your order! You'll receive a confirmation email shortly.
              We'll have your balloons ready for pickup at the selected time.
            </p>
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6 text-left">
              <p className="text-xs font-semibold text-green-700 mb-1">Pickup Location</p>
              <p className="text-sm text-green-800">Buck or Two Plus Caledonia</p>
              <p className="text-xs text-green-600">172 Argyle St N Unit 2/3/4, Caledonia, ON</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 bg-[#1E40AF] text-white font-semibold rounded-full px-6 py-3 text-sm hover:bg-[#1E3A8A] transition-all"
                data-testid="back-home-btn"
              >
                <Home size={16} /> Back to Home
              </Link>
              <Link
                to="/order"
                className="inline-flex items-center justify-center gap-2 border-2 border-slate-200 text-slate-600 font-semibold rounded-full px-6 py-3 text-sm hover:bg-slate-50 transition-all"
                data-testid="order-more-btn"
              >
                <ShoppingBag size={16} /> Order More
              </Link>
            </div>
          </div>
        )}

        {(status === 'error' || status === 'expired' || status === 'timeout') && (
          <div data-testid="payment-error">
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={40} className="text-[#DC2626]" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-[#0F172A] mb-2">
              {status === 'expired' ? 'Payment Session Expired' : status === 'timeout' ? 'Payment Verification Timeout' : 'Something Went Wrong'}
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              {status === 'timeout'
                ? 'We could not verify your payment yet. Please check your email for a confirmation or contact us.'
                : 'There was an issue with your payment. Please try again or contact us for help.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/checkout"
                className="inline-flex items-center justify-center gap-2 bg-[#DC2626] text-white font-semibold rounded-full px-6 py-3 text-sm hover:bg-[#B91C1C] transition-all"
                data-testid="try-again-btn"
              >
                Try Again
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 border-2 border-slate-200 text-slate-600 font-semibold rounded-full px-6 py-3 text-sm hover:bg-slate-50 transition-all"
                data-testid="contact-support-btn"
              >
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
