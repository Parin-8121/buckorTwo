import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, DollarSign, Smile, Zap, Gift, Candy, PartyPopper, Sparkles, Palette, ShoppingBag, Scissors, Package, Ticket } from 'lucide-react';
import FloatingBalloons from '../components/FloatingBalloons';

const fadeInUp = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: 'easeOut' } };
const stagger = { animate: { transition: { staggerChildren: 0.1 } } };

const WHY_US = [
  { icon: Zap, title: 'Fast Preparation', desc: 'Balloons prepared quickly so you never have to wait long.' },
  { icon: Clock, title: 'Same-Day Pickup', desc: 'Order today, pick up today. Even same-hour when available!' },
  { icon: DollarSign, title: 'Affordable Prices', desc: 'Great quality balloons at prices that fit your budget.' },
  { icon: Smile, title: 'Friendly Service', desc: 'Our local team is always happy to help with your order.' },
];

const STORE_PRODUCTS = [
  { icon: Gift, label: 'Toys' },
  { icon: Candy, label: 'Candy & Snacks' },
  { icon: PartyPopper, label: 'Party Supplies' },
  { icon: Sparkles, label: 'Seasonal Decor' },
  { icon: Palette, label: 'Craft Supplies' },
  { icon: ShoppingBag, label: 'Kitchen Items' },
  { icon: Scissors, label: 'Cleaning Supplies' },
  { icon: Package, label: 'Gift Wrap' },
  { icon: Ticket, label: 'Stationery' },
  { icon: DollarSign, label: 'Lottery' },
];

export default function HomePage() {
  return (
    <div data-testid="home-page">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white overflow-hidden min-h-[600px] md:min-h-[700px] flex items-center" data-testid="hero-section">
        <FloatingBalloons count={12} />
        <div className="container mx-auto px-4 max-w-7xl relative z-10 py-20 md:py-28">
          <motion.div className="max-w-3xl" {...stagger} initial="initial" animate="animate">
            <motion.div {...fadeInUp}>
              <span className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-full px-4 py-1.5 text-xs font-semibold text-[#1E40AF] uppercase tracking-wider mb-6">
                <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-pulse" /> Now Taking Online Orders
              </span>
            </motion.div>
            <motion.h1
              className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] leading-tight mb-6"
              {...fadeInUp}
            >
              Order Balloons Online{' '}
              <span className="text-[#DC2626]">–</span>{' '}
              <span className="text-[#1E40AF]">Pickup at Buck or Two Plus Caledonia</span>
            </motion.h1>
            <motion.p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl" {...fadeInUp}>
              Your local store for balloons, party supplies, toys, candy, and more. Same-day pickup available!
            </motion.p>
            <motion.div className="flex flex-wrap gap-3" {...fadeInUp}>
              <Link
                to="/order"
                className="inline-flex items-center bg-[#DC2626] text-white font-semibold rounded-full px-7 py-3.5 text-sm hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(220,38,38,0.39)]"
                data-testid="hero-order-btn"
              >
                Order Balloons Now
              </Link>
              <Link
                to="/bundles"
                className="inline-flex items-center border-2 border-[#1E40AF] text-[#1E40AF] font-semibold rounded-full px-7 py-3.5 text-sm hover:bg-blue-50 transition-all"
                data-testid="hero-bundles-btn"
              >
                View Balloon Bundles
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Why Order From Us */}
      <section className="py-16 md:py-24 bg-white" data-testid="why-order-section">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div className="text-center mb-12" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-[#0F172A] mb-3">Why Order From Us</h2>
            <p className="text-base text-slate-500 max-w-lg mx-auto">We make balloon ordering easy, affordable, and fun for everyone in Caledonia.</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_US.map((item, i) => (
              <motion.div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-100 p-6 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                data-testid={`why-us-card-${i}`}
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                  <item.icon size={26} className="text-[#1E40AF]" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-[#0F172A] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Store Highlights */}
      <section className="py-16 md:py-24 bg-slate-50" data-testid="store-highlights-section">
        <div className="container mx-auto px-4 max-w-7xl">
          <motion.div className="text-center mb-12" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-[#0F172A] mb-3">More In Store</h2>
            <p className="text-base text-slate-500 max-w-lg mx-auto">Visit us in Caledonia for a wide variety of products. These items are available in-store only.</p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {STORE_PRODUCTS.map((item, i) => (
              <motion.div
                key={item.label}
                className="bg-white rounded-xl border border-slate-100 p-4 text-center hover:shadow-lg hover:border-blue-200 transition-all duration-300 group"
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                data-testid={`store-product-${i}`}
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-3 group-hover:bg-red-100 transition-colors">
                  <item.icon size={20} className="text-[#DC2626]" />
                </div>
                <span className="text-sm font-medium text-slate-700">{item.label}</span>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              to="/store-products"
              className="inline-flex items-center text-[#1E40AF] font-semibold text-sm hover:underline"
              data-testid="view-all-store-products"
            >
              View All Store Products &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-[#1E40AF]" data-testid="cta-section">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <motion.h2
            className="font-heading font-bold text-3xl md:text-4xl text-white mb-4"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          >
            Ready to Make Your Event Special?
          </motion.h2>
          <motion.p
            className="text-blue-100 text-base mb-8 max-w-lg mx-auto"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
          >
            Browse our balloon catalog and create the perfect arrangement for your celebration.
          </motion.p>
          <motion.div
            className="flex flex-wrap justify-center gap-3"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          >
            <Link to="/order" className="bg-[#DC2626] text-white font-semibold rounded-full px-7 py-3.5 text-sm hover:bg-[#B91C1C] transition-all shadow-lg" data-testid="cta-order-btn">
              Order Balloons Now
            </Link>
            <Link to="/contact" className="bg-white/10 text-white border border-white/30 font-semibold rounded-full px-7 py-3.5 text-sm hover:bg-white/20 transition-all" data-testid="cta-contact-btn">
              Contact Us
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
