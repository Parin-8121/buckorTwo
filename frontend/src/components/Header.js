import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, MapPin, Phone } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/order', label: 'Order Balloons' },
  { to: '/bundles', label: 'Bundles' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/store-products', label: 'Store' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { cartCount } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  return (
    <>
      {/* Top bar */}
      <div className="bg-[#1E40AF] text-white text-xs py-1.5 hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center max-w-7xl">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><MapPin size={12} /> 172 Argyle St N, Caledonia, ON</span>
            <span className="flex items-center gap-1"><Phone size={12} /> (905) 765-0269</span>
          </div>
          <span>Mon-Fri 10am-7pm | Sat 9am-6pm | Sun 10am-5pm</span>
        </div>
      </div>

      {/* Main nav */}
      <header
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_4px_20px_rgba(0,0,0,0.08)]' : 'shadow-none'
        }`}
        data-testid="main-header"
      >
        <div className="container mx-auto px-4 max-w-7xl flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0" data-testid="logo-link">
            <div className="w-9 h-9 rounded-full bg-[#DC2626] flex items-center justify-center text-white font-heading font-extrabold text-lg">B</div>
            <div className="hidden sm:block">
              <div className="font-heading font-bold text-[#0F172A] text-sm leading-tight">Buck or Two Plus</div>
              <div className="text-[10px] text-slate-500 font-body leading-tight">Caledonia</div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" data-testid="desktop-nav">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, '-')}`}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  location.pathname === link.to
                    ? 'text-[#DC2626] bg-red-50'
                    : 'text-slate-600 hover:text-[#DC2626] hover:bg-red-50/50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link
              to="/order"
              className="hidden md:inline-flex bg-[#DC2626] text-white text-sm font-semibold rounded-full px-5 py-2.5 hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-md"
              data-testid="header-order-btn"
            >
              Order Now
            </Link>
            <Link to="/cart" className="relative p-2" data-testid="cart-icon-link">
              <ShoppingCart size={22} className="text-slate-700" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#DC2626] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center" data-testid="cart-count-badge">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              className="lg:hidden p-2 text-slate-700"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="mobile-menu-toggle"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-slate-100 bg-white"
              data-testid="mobile-nav"
            >
              <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
                {NAV_LINKS.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, '-')}`}
                    className={`px-4 py-3 text-sm font-medium rounded-lg ${
                      location.pathname === link.to
                        ? 'text-[#DC2626] bg-red-50'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/order"
                  className="mt-2 bg-[#DC2626] text-white text-sm font-semibold rounded-full px-5 py-3 text-center hover:bg-[#B91C1C]"
                  data-testid="mobile-order-btn"
                >
                  Order Balloons Now
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
