import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-white" data-testid="site-footer">
      <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-[#DC2626] flex items-center justify-center text-white font-heading font-extrabold text-lg">B</div>
              <div>
                <div className="font-heading font-bold text-white text-sm">Buck or Two Plus</div>
                <div className="text-xs text-slate-400">Caledonia</div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your local store for balloons, party supplies, toys, candy, and more. Order balloons online for quick pickup!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-slate-300 mb-4">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              {[
                { to: '/order', label: 'Order Balloons' },
                { to: '/bundles', label: 'Balloon Bundles' },
                { to: '/gallery', label: 'Balloon Gallery' },
                { to: '/store-products', label: 'Store Products' },
                { to: '/contact', label: 'Contact Us' },
              ].map(link => (
                <Link key={link.to} to={link.to} className="text-sm text-slate-400 hover:text-white transition-colors">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Store Info */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-slate-300 mb-4">Store Info</h4>
            <div className="flex flex-col gap-3 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin size={16} className="shrink-0 mt-0.5 text-[#DC2626]" />
                <span>172 Argyle St N Unit 2/3/4<br/>Caledonia, ON N3W 2J7</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0 text-[#DC2626]" />
                <a href="tel:9057650269" className="hover:text-white transition-colors">(905) 765-0269</a>
              </div>
              <div className="flex items-start gap-2">
                <Clock size={16} className="shrink-0 mt-0.5 text-[#DC2626]" />
                <div>
                  <div>Mon-Fri: 10am - 7pm</div>
                  <div>Sat: 9am - 6pm</div>
                  <div>Sun: 10am - 5pm</div>
                </div>
              </div>
            </div>
          </div>

          {/* Order CTA */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-slate-300 mb-4">Order Today</h4>
            <p className="text-sm text-slate-400 mb-4">Same-day pickup available! No minimum order for in-store pickup.</p>
            <Link
              to="/order"
              className="inline-flex bg-[#DC2626] text-white text-sm font-semibold rounded-full px-6 py-3 hover:bg-[#B91C1C] transition-all"
              data-testid="footer-order-btn"
            >
              Order Balloons
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} Buck or Two Plus Caledonia. All rights reserved.</p>
          <p className="text-xs text-slate-500 flex items-center gap-1">Made with <Heart size={12} className="text-[#DC2626]" /> in Caledonia</p>
        </div>
      </div>
    </footer>
  );
}
