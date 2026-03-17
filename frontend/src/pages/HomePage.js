import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, DollarSign, Smile, Zap, Gift, Candy, PartyPopper, Sparkles, Palette, ShoppingBag, Scissors, Package, Ticket, ArrowRight, Star } from 'lucide-react';
import FloatingBalloons from '../components/FloatingBalloons';

const fadeUp = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const WHY_US = [
  { icon: Zap, title: 'Fast Preparation', desc: 'Balloons prepared quickly so you never have to wait long.', gradient: 'from-blue-500 to-blue-600' },
  { icon: Clock, title: 'Same-Day Pickup', desc: 'Order today, pick up today. Even same-hour when available!', gradient: 'from-red-500 to-red-600' },
  { icon: DollarSign, title: 'Affordable Prices', desc: 'Great quality balloons at prices that fit your budget.', gradient: 'from-emerald-500 to-emerald-600' },
  { icon: Smile, title: 'Friendly Service', desc: 'Our local team is always happy to help with your order.', gradient: 'from-amber-500 to-amber-600' },
];

const STORE_PRODUCTS = [
  { icon: Gift, label: 'Toys', color: 'text-red-500 bg-red-50' },
  { icon: Candy, label: 'Candy & Snacks', color: 'text-orange-500 bg-orange-50' },
  { icon: PartyPopper, label: 'Party Supplies', color: 'text-blue-600 bg-blue-50' },
  { icon: Sparkles, label: 'Seasonal Decor', color: 'text-purple-500 bg-purple-50' },
  { icon: Palette, label: 'Craft Supplies', color: 'text-green-500 bg-green-50' },
  { icon: ShoppingBag, label: 'Kitchen Items', color: 'text-yellow-600 bg-yellow-50' },
  { icon: Scissors, label: 'Cleaning Supplies', color: 'text-cyan-500 bg-cyan-50' },
  { icon: Package, label: 'Gift Wrap', color: 'text-pink-500 bg-pink-50' },
  { icon: Ticket, label: 'Stationery', color: 'text-indigo-500 bg-indigo-50' },
  { icon: DollarSign, label: 'Lottery', color: 'text-emerald-500 bg-emerald-50' },
];

export default function HomePage() {
  return (
    <div data-testid="home-page">
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[640px] md:min-h-[720px] flex items-center bg-[#0F172A]" data-testid="hero-section">
        <FloatingBalloons count={14} />
        {/* Gradient orbs */}
        <div className="absolute top-20 -left-32 w-96 h-96 bg-[#DC2626]/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-10 -right-32 w-96 h-96 bg-[#1E40AF]/20 rounded-full blur-[100px]" />
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10 py-20 md:py-28">
          <motion.div className="max-w-3xl" initial="initial" animate="whileInView" viewport={{ once: true }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 text-xs font-semibold text-white uppercase tracking-wider mb-8">
                <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-pulse" /> Now Taking Online Orders
              </span>
            </motion.div>
            <motion.h1
              className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.1] mb-6"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            >
              Order Balloons Online{' '}
              <span className="text-[#DC2626]">&#8212;</span>
              <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-blue-400 to-blue-300 text-transparent bg-clip-text">
                Pickup at Buck or Two Plus
              </span>
            </motion.h1>
            <motion.p
              className="text-lg md:text-xl text-slate-300 leading-relaxed mb-10 max-w-xl"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            >
              Your local store for balloons, party supplies, toys, candy, and more. Same-day pickup available!
            </motion.p>
            <motion.div
              className="flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            >
              <Link
                to="/order"
                className="inline-flex items-center gap-2 bg-[#DC2626] text-white font-bold rounded-full px-8 py-4 text-sm hover:bg-[#B91C1C] transition-all hover:-translate-y-1 shadow-[0_8px_24px_rgba(220,38,38,0.4)] active:scale-[0.98]"
                data-testid="hero-order-btn"
              >
                Order Balloons Now <ArrowRight size={18} />
              </Link>
              <Link
                to="/bundles"
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white border border-white/20 font-bold rounded-full px-8 py-4 text-sm hover:bg-white/20 transition-all"
                data-testid="hero-bundles-btn"
              >
                View Balloon Bundles
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              className="flex flex-wrap gap-6 mt-12"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            >
              {['Same-Day Pickup', 'No Minimum Order', 'Local Delivery'].map(badge => (
                <span key={badge} className="flex items-center gap-2 text-xs text-slate-400">
                  <Star size={12} className="text-amber-400 fill-amber-400" /> {badge}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Order From Us */}
      <section className="py-20 md:py-28 bg-white" data-testid="why-order-section">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div className="text-center mb-14" {...fadeUp}>
            <span className="text-xs font-bold text-[#DC2626] uppercase tracking-wider">Why Choose Us</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-4xl text-[#0F172A] mt-2 mb-3">The Best Balloon Experience</h2>
            <p className="text-base text-slate-500 max-w-lg mx-auto">We make balloon ordering easy, affordable, and fun for everyone in Caledonia.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_US.map((item, i) => (
              <motion.div
                key={item.title}
                className="relative bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 group overflow-hidden"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                data-testid={`why-us-card-${i}`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                  <item.icon size={24} className="text-white" />
                </div>
                <h3 className="font-heading font-bold text-lg text-[#0F172A] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Store Highlights */}
      <section className="py-20 md:py-28 bg-slate-50" data-testid="store-highlights-section">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div className="text-center mb-14" {...fadeUp}>
            <span className="text-xs font-bold text-[#1E40AF] uppercase tracking-wider">Visit In Store</span>
            <h2 className="font-heading font-extrabold text-3xl md:text-4xl text-[#0F172A] mt-2 mb-3">More In Store</h2>
            <p className="text-base text-slate-500 max-w-lg mx-auto">Visit us in Caledonia for a wide variety of products. Available in-store only.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {STORE_PRODUCTS.map((item, i) => (
              <motion.div
                key={item.label}
                className="bg-white rounded-2xl border border-slate-100 p-5 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                data-testid={`store-product-${i}`}
              >
                <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <item.icon size={22} />
                </div>
                <span className="text-sm font-semibold text-slate-700">{item.label}</span>
              </motion.div>
            ))}
          </div>
          <motion.div className="text-center mt-8" {...fadeUp}>
            <Link
              to="/store-products"
              className="inline-flex items-center gap-2 text-[#1E40AF] font-bold text-sm hover:gap-3 transition-all"
              data-testid="view-all-store-products"
            >
              View All Store Products <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-24 bg-[#1E40AF] relative overflow-hidden" data-testid="cta-section">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute top-10 left-[10%] w-32 h-44 rounded-full bg-white animate-pulse" />
          <div className="absolute bottom-10 right-[10%] w-24 h-32 rounded-full bg-red-300 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        <div className="container mx-auto px-4 max-w-7xl text-center relative z-10">
          <motion.h2
            className="font-heading font-extrabold text-3xl md:text-4xl text-white mb-4"
            {...fadeUp}
          >
            Ready to Make Your Event Special?
          </motion.h2>
          <motion.p className="text-blue-100 text-base mb-10 max-w-lg mx-auto" {...fadeUp}>
            Browse our balloon catalog and create the perfect arrangement for your celebration.
          </motion.p>
          <motion.div className="flex flex-wrap justify-center gap-4" {...fadeUp}>
            <Link
              to="/order"
              className="inline-flex items-center gap-2 bg-[#DC2626] text-white font-bold rounded-full px-8 py-4 text-sm hover:bg-[#B91C1C] transition-all shadow-[0_8px_24px_rgba(220,38,38,0.4)] hover:-translate-y-1"
              data-testid="cta-order-btn"
            >
              Order Balloons Now <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white border border-white/20 font-bold rounded-full px-8 py-4 text-sm hover:bg-white/20 transition-all"
              data-testid="cta-contact-btn"
            >
              Contact Us
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
