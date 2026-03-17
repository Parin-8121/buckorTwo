import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Check, Palette, ChevronDown, ChevronUp, ArrowDown, Plus, Minus, Weight as WeightIcon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const RIBBON_COLORS = ['Red', 'Blue', 'Gold', 'Pink', 'Green', 'Purple', 'Silver', 'White', 'Orange', 'Black'];

export default function BalloonBundlesPage() {
  const { addToCart } = useCart();
  const [bundles, setBundles] = useState([]);
  const [weights, setWeights] = useState([]);
  const [balloons, setBalloons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/bundles`),
      axios.get(`${API}/weights`),
      axios.get(`${API}/balloons`, { params: { page: 1, limit: 50 } }),
    ]).then(([b, w, bl]) => {
      setBundles(b.data);
      setWeights(w.data);
      setBalloons(bl.data.items || []);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-[#DC2626] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen" data-testid="bundles-page">
      {/* Header */}
      <div className="relative overflow-hidden bg-[#DC2626]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-[10%] w-20 h-28 rounded-full bg-white animate-pulse" />
          <div className="absolute top-8 right-[15%] w-16 h-22 rounded-full bg-yellow-300 animate-pulse" style={{ animationDelay: '0.5s' }} />
        </div>
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16 relative z-10">
          <motion.h1
            className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-3"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            Balloon Bundles
          </motion.h1>
          <motion.p
            className="text-red-100 text-base md:text-lg max-w-xl"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            Pre-built packages you can fully customize. Pick every balloon, height, ribbon, and weight!
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-10">
        {/* Bundles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16" data-testid="bundles-grid">
          {bundles.map((bundle, i) => (
            <BundleCard key={bundle.id} bundle={bundle} index={i} onAdd={handleAddBundle} balloons={balloons} weights={weights} />
          ))}
        </div>

        {/* Weights Section */}
        <section className="mb-16" data-testid="weights-section">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#1E40AF] flex items-center justify-center">
              <WeightIcon size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-2xl text-[#0F172A]">Weights</h2>
              <p className="text-xs text-slate-500">Keep your balloons grounded with decorative weights.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {weights.map((w, i) => (
              <motion.div
                key={w.id}
                className="bg-white rounded-2xl p-4 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group border border-slate-100"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                data-testid={`weight-card-${w.id}`}
              >
                <div className="w-14 h-14 rounded-xl bg-slate-50 mx-auto mb-3 flex items-center justify-center overflow-hidden group-hover:bg-slate-100 transition-colors">
                  <img src={w.image_url} alt={w.name} className="w-10 h-10 object-cover rounded" loading="lazy" />
                </div>
                <h4 className="font-heading font-semibold text-sm text-[#0F172A] mb-1">{w.name}</h4>
                <p className="font-heading font-bold text-[#DC2626] text-sm mb-3">${w.price.toFixed(2)}</p>
                <button
                  onClick={() => handleAddWeight(w)}
                  className="w-full text-xs font-bold bg-slate-50 text-slate-600 rounded-xl py-2.5 hover:bg-[#DC2626] hover:text-white transition-all border border-slate-100 hover:border-transparent"
                  data-testid={`add-weight-${w.id}`}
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

function BundleCard({ bundle, index, onAdd, balloons, weights }) {
  const [expanded, setExpanded] = useState(false);
  const [ribbonColor, setRibbonColor] = useState('Gold');
  const [selectedBalloons, setSelectedBalloons] = useState(
    bundle.includes.map((inc, idx) => ({
      key: idx,
      label: inc,
      balloonId: '',
      height: 'floor',
    }))
  );

  const updateBalloon = (idx, field, value) => {
    setSelectedBalloons(prev => prev.map((b, i) => i === idx ? { ...b, [field]: value } : b));
  };

  const buildOptions = () => {
    const balloonChoices = selectedBalloons.map(b => {
      const found = balloons.find(bl => bl.id === b.balloonId);
      return {
        slot: b.label,
        balloon: found ? found.name : 'Default',
        height: b.height,
      };
    });
    return {
      ribbonColor,
      balloons: balloonChoices.map(b => `${b.slot}: ${b.balloon} (${b.height})`).join(', '),
    };
  };

  return (
    <motion.div
      className="bg-white rounded-2xl overflow-hidden hover:shadow-[0_16px_40px_rgba(0,0,0,0.1)] transition-all duration-500 border border-slate-100"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      data-testid={`bundle-card-${bundle.id}`}
    >
      {/* Image */}
      <div className="aspect-[2/1] relative overflow-hidden">
        <img src={bundle.image_url} alt={bundle.name} className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <h3 className="font-heading font-bold text-white text-xl">{bundle.name}</h3>
            <p className="text-white/70 text-xs mt-0.5">{bundle.description}</p>
          </div>
          <span className="bg-white text-[#DC2626] px-4 py-2 rounded-full text-lg font-extrabold shadow-lg shrink-0 ml-3">
            ${bundle.price.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* What's included */}
        <div className="mb-4">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">What's Included</h4>
          <div className="flex flex-wrap gap-1.5">
            {bundle.includes.map(item => (
              <span key={item} className="inline-flex items-center gap-1 text-xs bg-blue-50 text-[#1E40AF] px-3 py-1.5 rounded-full font-medium">
                <Check size={10} className="text-[#16A34A]" /> {item}
              </span>
            ))}
          </div>
        </div>

        {/* Ribbon Color */}
        <div className="mb-4">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            Ribbon Color <span className="text-[#16A34A]">(Free)</span>
          </label>
          <Select value={ribbonColor} onValueChange={setRibbonColor}>
            <SelectTrigger className="h-9 text-xs rounded-xl bg-slate-50 border-slate-100" data-testid={`bundle-ribbon-${bundle.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RIBBON_COLORS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Expand/collapse balloon customization */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl px-4 py-3 text-sm font-semibold transition-colors mb-4"
          data-testid={`customize-balloons-${bundle.id}`}
        >
          <span>Customize Each Balloon</span>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className="space-y-3 bg-slate-50 rounded-xl p-4" data-testid={`balloon-customization-${bundle.id}`}>
                {selectedBalloons.map((sel, idx) => (
                  <div key={sel.key} className="bg-white rounded-lg p-3 border border-slate-100">
                    <p className="text-[10px] font-bold text-[#1E40AF] uppercase tracking-wider mb-2">
                      Slot {idx + 1}: {sel.label}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* Balloon picker */}
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase mb-0.5 block">Balloon</label>
                        <Select value={sel.balloonId || 'default'} onValueChange={v => updateBalloon(idx, 'balloonId', v === 'default' ? '' : v)}>
                          <SelectTrigger className="h-8 text-[10px] rounded-lg bg-slate-50" data-testid={`bundle-balloon-pick-${bundle.id}-${idx}`}>
                            <SelectValue placeholder="Default" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="default">Default</SelectItem>
                            {balloons.slice(0, 30).map(b => (
                              <SelectItem key={b.id} value={b.id}>{b.name} ({b.size})</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {/* Height toggle */}
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 uppercase mb-0.5 flex items-center gap-1">
                          <ArrowDown size={7} /> Height
                        </label>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            onClick={() => updateBalloon(idx, 'height', 'floor')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                              sel.height === 'floor'
                                ? 'bg-[#1E40AF] text-white'
                                : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'
                            }`}
                            data-testid={`bundle-height-floor-${bundle.id}-${idx}`}
                          >
                            Floor
                          </button>
                          <button
                            onClick={() => updateBalloon(idx, 'height', 'table')}
                            className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                              sel.height === 'table'
                                ? 'bg-[#1E40AF] text-white'
                                : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'
                            }`}
                            data-testid={`bundle-height-table-${bundle.id}-${idx}`}
                          >
                            Table
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => onAdd(bundle, buildOptions())}
          className="w-full flex items-center justify-center gap-2 bg-[#DC2626] text-white text-sm font-bold rounded-xl py-3.5 hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(220,38,38,0.3)] active:scale-[0.98]"
          data-testid={`add-bundle-${bundle.id}`}
        >
          <ShoppingCart size={16} />
          Add Bundle to Cart
        </button>
      </div>
    </motion.div>
  );
}
