import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ShoppingCart, Check, Palette, Hash, Ribbon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function BalloonBundlesPage() {
  const { addToCart } = useCart();
  const [bundles, setBundles] = useState([]);
  const [weights, setWeights] = useState([]);
  const [ribbons, setRibbons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/bundles`),
      axios.get(`${API}/weights`),
      axios.get(`${API}/ribbons`),
    ]).then(([b, w, r]) => {
      setBundles(b.data);
      setWeights(w.data);
      setRibbons(r.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleAddBundle = async (bundle, options) => {
    await addToCart({
      id: bundle.id,
      type: 'bundle',
      name: bundle.name,
      price: bundle.price,
      quantity: 1,
      options,
    });
    toast.success(`${bundle.name} added to cart!`);
  };

  const handleAddWeight = async (weight) => {
    await addToCart({ id: weight.id, type: 'weight', name: weight.name, price: weight.price, quantity: 1 });
    toast.success(`${weight.name} added to cart!`);
  };

  const handleAddRibbon = async (ribbon) => {
    await addToCart({ id: ribbon.id, type: 'ribbon', name: ribbon.name, price: ribbon.price, quantity: 1 });
    toast.success(`${ribbon.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#DC2626] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen" data-testid="bundles-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-50 to-blue-50 py-10 md:py-14">
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] mb-3">Balloon Bundles</h1>
          <p className="text-base text-slate-500 max-w-xl">Pre-built balloon packages for every celebration. Customize colors, ribbons, and weights!</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-10">
        {/* Bundles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16" data-testid="bundles-grid">
          {bundles.map((bundle, i) => (
            <BundleCard key={bundle.id} bundle={bundle} index={i} onAdd={handleAddBundle} />
          ))}
        </div>

        {/* Weights Section */}
        <section className="mb-16" data-testid="weights-section">
          <h2 className="font-heading font-bold text-2xl md:text-3xl text-[#0F172A] mb-2">Weights</h2>
          <p className="text-sm text-slate-500 mb-6">Keep your balloons grounded with our selection of decorative weights.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {weights.map((w, i) => (
              <motion.div
                key={w.id}
                className="bg-white rounded-xl border border-slate-100 p-4 text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                data-testid={`weight-card-${w.id}`}
              >
                <div className="w-16 h-16 rounded-xl bg-slate-50 mx-auto mb-3 flex items-center justify-center">
                  <img src={w.image_url} alt={w.name} className="w-12 h-12 object-cover rounded" loading="lazy" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-[#0F172A] mb-1">{w.name}</h4>
                <p className="font-heading font-bold text-[#DC2626] text-sm mb-3">${w.price.toFixed(2)}</p>
                <button
                  onClick={() => handleAddWeight(w)}
                  className="w-full text-xs font-semibold bg-slate-100 text-slate-700 rounded-full py-2 hover:bg-[#DC2626] hover:text-white transition-all"
                  data-testid={`add-weight-${w.id}`}
                >
                  Add to Cart
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Ribbons Section */}
        <section data-testid="ribbons-section">
          <h2 className="font-heading font-bold text-2xl md:text-3xl text-[#0F172A] mb-2">Ribbons</h2>
          <p className="text-sm text-slate-500 mb-6">Add the finishing touch with beautiful ribbons.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {ribbons.map((r, i) => (
              <motion.div
                key={r.id}
                className="bg-white rounded-xl border border-slate-100 p-4 text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                data-testid={`ribbon-card-${r.id}`}
              >
                <div className="w-16 h-16 rounded-xl bg-slate-50 mx-auto mb-3 flex items-center justify-center">
                  <img src={r.image_url} alt={r.name} className="w-12 h-12 object-cover rounded" loading="lazy" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-[#0F172A] mb-1">{r.name}</h4>
                <p className="font-heading font-bold text-[#DC2626] text-sm mb-3">${r.price.toFixed(2)}</p>
                <button
                  onClick={() => handleAddRibbon(r)}
                  className="w-full text-xs font-semibold bg-slate-100 text-slate-700 rounded-full py-2 hover:bg-[#DC2626] hover:text-white transition-all"
                  data-testid={`add-ribbon-${r.id}`}
                >
                  Add to Cart
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function BundleCard({ bundle, index, onAdd }) {
  const [color, setColor] = useState(bundle.customization.colors?.[0] || 'Red');
  const [ribbonColor, setRibbonColor] = useState(bundle.customization.ribbon_colors?.[0] || 'Red');
  const [number, setNumber] = useState(bundle.customization.numbers?.[0]?.toString() || '');

  return (
    <motion.div
      className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      data-testid={`bundle-card-${bundle.id}`}
    >
      <div className="aspect-[2/1] relative overflow-hidden">
        <img src={bundle.image_url} alt={bundle.name} className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-4 left-4">
          <h3 className="font-heading font-bold text-white text-xl">{bundle.name}</h3>
          <span className="font-heading font-extrabold text-white text-2xl">${bundle.price.toFixed(2)}</span>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm text-slate-500 mb-4">{bundle.description}</p>

        {/* Includes */}
        <div className="mb-4">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Includes</h4>
          <div className="flex flex-wrap gap-1.5">
            {bundle.includes.map(item => (
              <span key={item} className="inline-flex items-center gap-1 text-xs bg-slate-50 text-slate-600 px-2.5 py-1 rounded-full">
                <Check size={10} className="text-[#16A34A]" /> {item}
              </span>
            ))}
          </div>
        </div>

        {/* Customization */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="flex items-center gap-1 text-xs text-slate-500 mb-1"><Palette size={10} /> Color</label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger className="h-8 text-xs" data-testid={`bundle-color-${bundle.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {bundle.customization.colors?.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="flex items-center gap-1 text-xs text-slate-500 mb-1"><Ribbon size={10} /> Ribbon</label>
            <Select value={ribbonColor} onValueChange={setRibbonColor}>
              <SelectTrigger className="h-8 text-xs" data-testid={`bundle-ribbon-${bundle.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {bundle.customization.ribbon_colors?.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {bundle.customization.numbers && (
            <div>
              <label className="flex items-center gap-1 text-xs text-slate-500 mb-1"><Hash size={10} /> Number</label>
              <Select value={number} onValueChange={setNumber}>
                <SelectTrigger className="h-8 text-xs" data-testid={`bundle-number-${bundle.id}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bundle.customization.numbers.map(n => <SelectItem key={n} value={n.toString()}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <button
          onClick={() => onAdd(bundle, { color, ribbonColor, number })}
          className="w-full flex items-center justify-center gap-2 bg-[#1E40AF] text-white text-sm font-semibold rounded-full py-3 hover:bg-[#1E3A8A] transition-all hover:-translate-y-0.5 shadow-md"
          data-testid={`add-bundle-${bundle.id}`}
        >
          <ShoppingCart size={16} />
          Add Bundle to Cart
        </button>
      </div>
    </motion.div>
  );
}
