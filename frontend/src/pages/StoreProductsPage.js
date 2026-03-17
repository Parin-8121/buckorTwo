import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gift, Candy, PartyPopper, Sparkles, Palette, ShoppingBag, Scissors, Package, Ticket, DollarSign, MapPin, ArrowRight } from 'lucide-react';

const PRODUCTS = [
  { icon: Gift, name: 'Toys', desc: 'Fun toys for kids of all ages, from action figures to puzzles and games.', color: 'bg-red-50 text-[#DC2626]' },
  { icon: Candy, name: 'Candy & Snacks', desc: 'A sweet selection of candy, chocolate, chips, and snack favorites.', color: 'bg-orange-50 text-orange-600' },
  { icon: PartyPopper, name: 'Party Supplies', desc: 'Everything you need for the perfect party: plates, cups, banners, and more.', color: 'bg-blue-50 text-[#1E40AF]' },
  { icon: Sparkles, name: 'Seasonal Decorations', desc: 'Holiday and seasonal decorations for every time of year.', color: 'bg-purple-50 text-purple-600' },
  { icon: Palette, name: 'Craft Supplies', desc: 'Get creative with our selection of arts and crafts materials.', color: 'bg-green-50 text-green-600' },
  { icon: ShoppingBag, name: 'Kitchen Items', desc: 'Kitchen essentials and gadgets for everyday cooking and baking.', color: 'bg-yellow-50 text-yellow-700' },
  { icon: Scissors, name: 'Cleaning Supplies', desc: 'Keep your home sparkling with our cleaning products and tools.', color: 'bg-cyan-50 text-cyan-600' },
  { icon: Package, name: 'Gift Wrap', desc: 'Beautiful wrapping paper, gift bags, bows, and tissue paper.', color: 'bg-pink-50 text-pink-600' },
  { icon: Ticket, name: 'Stationery', desc: 'Notebooks, pens, envelopes, greeting cards, and more.', color: 'bg-indigo-50 text-indigo-600' },
  { icon: DollarSign, name: 'Lottery', desc: 'Try your luck with lottery tickets available at the counter.', color: 'bg-emerald-50 text-emerald-600' },
];

export default function StoreProductsPage() {
  return (
    <div className="bg-slate-50 min-h-screen" data-testid="store-products-page">
      <div className="relative overflow-hidden bg-[#0F172A]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#1E40AF]/20 rounded-full blur-[80px]" />
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16 relative z-10">
          <motion.h1
            className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-3"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          >
            Store Products
          </motion.h1>
          <motion.p
            className="text-slate-300 text-base md:text-lg max-w-xl"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
          >
            More than just balloons! Visit us in Caledonia for these amazing in-store products.
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-10">
        {/* In Store Notice */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-10 flex items-center gap-3" data-testid="in-store-notice">
          <MapPin size={20} className="text-[#1E40AF] shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#1E40AF]">In-Store Only</p>
            <p className="text-xs text-slate-500">These products are available at our Caledonia location. Visit us at 172 Argyle St N!</p>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="store-products-grid">
          {PRODUCTS.map((product, i) => (
            <motion.div
              key={product.name}
              className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              data-testid={`store-product-card-${i}`}
            >
              <div className={`w-14 h-14 rounded-2xl ${product.color.split(' ')[0]} flex items-center justify-center mb-4`}>
                <product.icon size={26} className={product.color.split(' ')[1]} />
              </div>
              <h3 className="font-heading font-semibold text-lg text-[#0F172A] mb-2">{product.name}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{product.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 bg-[#0F172A] rounded-2xl p-8 md:p-12 text-center" data-testid="store-visit-cta">
          <h2 className="font-heading font-bold text-2xl md:text-3xl text-white mb-3">Visit Us Today!</h2>
          <p className="text-slate-300 text-sm mb-6 max-w-md mx-auto">
            Come see everything we have to offer. Great prices on thousands of products!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-[#DC2626] text-white text-sm font-semibold rounded-full px-6 py-3 hover:bg-[#B91C1C] transition-all"
              data-testid="store-get-directions-btn"
            >
              Get Directions <ArrowRight size={16} />
            </Link>
            <a
              href="tel:9057650269"
              className="inline-flex items-center gap-2 bg-white/10 text-white border border-white/20 text-sm font-semibold rounded-full px-6 py-3 hover:bg-white/20 transition-all"
              data-testid="store-call-btn"
            >
              Call (905) 765-0269
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
