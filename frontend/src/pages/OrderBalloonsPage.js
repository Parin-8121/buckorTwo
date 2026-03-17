import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, Filter, ShoppingCart, ChevronLeft, ChevronRight, ArrowDown, Palette, Weight as WeightIcon, Ribbon as RibbonIcon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RIBBON_COLORS = ['Red', 'Blue', 'Gold', 'Pink', 'Green', 'Purple', 'Silver', 'White', 'Orange', 'Black'];

export default function OrderBalloonsPage() {
  const { addToCart } = useCart();
  const [balloons, setBalloons] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weights, setWeights] = useState([]);
  const limit = 20;

  const fetchBalloons = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (category !== 'All') params.category = category;
      if (search) params.search = search;
      const res = await axios.get(`${API}/balloons`, { params });
      setBalloons(res.data.items);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [page, category, search]);

  useEffect(() => {
    axios.get(`${API}/categories`).then(r => setCategories(['All', ...r.data.categories])).catch(() => {});
    axios.get(`${API}/weights`).then(r => setWeights(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchBalloons(); }, [fetchBalloons]);

  const handleAdd = async (balloon, options) => {
    await addToCart({
      id: balloon.id,
      type: 'balloon',
      name: balloon.name,
      price: balloon.price,
      quantity: 1,
      options,
    });
    toast.success(`${balloon.name} added to cart!`);
  };

  return (
    <div className="bg-slate-50 min-h-screen" data-testid="order-balloons-page">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-[#1E40AF]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-[10%] w-20 h-28 rounded-full bg-white animate-pulse" style={{ animationDelay: '0s' }} />
          <div className="absolute top-8 left-[30%] w-16 h-22 rounded-full bg-red-300 animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute top-2 right-[20%] w-24 h-32 rounded-full bg-yellow-300 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-6 right-[40%] w-14 h-20 rounded-full bg-pink-300 animate-pulse" style={{ animationDelay: '1.5s' }} />
        </div>
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16 relative z-10">
          <motion.h1
            className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-3"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            Order Balloons
          </motion.h1>
          <motion.p
            className="text-blue-100 text-base md:text-lg max-w-xl"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            Browse our selection of {total} balloons. Pick your favorites and we'll have them ready!
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Filters */}
        <motion.div
          className="flex flex-col sm:flex-row gap-3 mb-8 bg-white rounded-2xl p-4 shadow-sm border border-slate-100"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          data-testid="balloon-filters"
        >
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search balloons..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent bg-slate-50"
              data-testid="balloon-search-input"
            />
          </div>
          <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-48 rounded-xl bg-slate-50" data-testid="category-filter">
              <Filter size={16} className="mr-2 text-slate-400" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="balloons-grid">
              {balloons.map((b, i) => (
                <BalloonCard key={b.id} balloon={b} index={i} onAdd={handleAdd} weights={weights} />
              ))}
            </div>
            {balloons.length === 0 && (
              <div className="text-center py-20">
                <p className="text-slate-400 text-lg">No balloons found</p>
                <p className="text-slate-300 text-sm mt-1">Try a different search or category</p>
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10" data-testid="pagination">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-full border border-slate-200 text-sm font-medium disabled:opacity-30 hover:bg-white hover:shadow-sm transition-all bg-white"
                  data-testid="prev-page-btn"
                >
                  <ChevronLeft size={16} className="inline mr-1" /> Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                    const p = page <= 3 ? i + 1 : page + i - 2;
                    if (p < 1 || p > pages) return null;
                    return (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${
                          p === page ? 'bg-[#DC2626] text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(pages, p + 1))}
                  disabled={page === pages}
                  className="px-4 py-2 rounded-full border border-slate-200 text-sm font-medium disabled:opacity-30 hover:bg-white hover:shadow-sm transition-all bg-white"
                  data-testid="next-page-btn"
                >
                  Next <ChevronRight size={16} className="inline ml-1" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BalloonCard({ balloon, index, onAdd, weights }) {
  const [selectedColor, setSelectedColor] = useState(balloon.colors[0]);
  const [heightType, setHeightType] = useState('floor');
  const [selectedWeight, setSelectedWeight] = useState('none');
  const [ribbonColor, setRibbonColor] = useState('none');

  const weightObj = weights.find(w => w.id === selectedWeight);
  const extras = weightObj ? weightObj.price : 0;

  return (
    <motion.div
      className="bg-white rounded-2xl overflow-hidden group hover:shadow-[0_16px_40px_rgba(0,0,0,0.1)] transition-all duration-500 hover:-translate-y-2 relative"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
      data-testid={`balloon-card-${balloon.id}`}
    >
      {/* Image with gradient overlay */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={balloon.image_url} alt={balloon.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-[#1E40AF] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
            {balloon.category}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span className="bg-[#DC2626] text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
            ${balloon.price.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-heading font-bold text-[#0F172A] text-base">{balloon.name}</h3>
          <p className="text-xs text-slate-400">{balloon.size} &middot; Helium Filled</p>
        </div>

        {/* Color */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Palette size={9} /> Color
          </label>
          <Select value={selectedColor} onValueChange={setSelectedColor}>
            <SelectTrigger className="h-9 text-xs rounded-xl bg-slate-50 border-slate-100" data-testid={`color-select-${balloon.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {balloon.colors.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Height - Floor or Table only */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <ArrowDown size={9} /> Display Height
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setHeightType('floor')}
              className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                heightType === 'floor'
                  ? 'bg-[#1E40AF] text-white shadow-md'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
              }`}
              data-testid={`height-floor-${balloon.id}`}
            >
              Floor
            </button>
            <button
              onClick={() => setHeightType('table')}
              className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                heightType === 'table'
                  ? 'bg-[#1E40AF] text-white shadow-md'
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
              }`}
              data-testid={`height-table-${balloon.id}`}
            >
              Table
            </button>
          </div>
        </div>

        {/* Weight */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <WeightIcon size={9} /> Weight
          </label>
          <Select value={selectedWeight} onValueChange={setSelectedWeight}>
            <SelectTrigger className="h-9 text-xs rounded-xl bg-slate-50 border-slate-100" data-testid={`weight-select-${balloon.id}`}>
              <SelectValue placeholder="No weight" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No weight</SelectItem>
              {weights.map(w => (
                <SelectItem key={w.id} value={w.id}>{w.name} (+${w.price.toFixed(2)})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Ribbon Color - Free */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <RibbonIcon size={9} /> Ribbon <span className="text-[#16A34A]">(Free)</span>
          </label>
          <Select value={ribbonColor} onValueChange={setRibbonColor}>
            <SelectTrigger className="h-9 text-xs rounded-xl bg-slate-50 border-slate-100" data-testid={`ribbon-select-${balloon.id}`}>
              <SelectValue placeholder="No ribbon" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No ribbon</SelectItem>
              {RIBBON_COLORS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Extras indicator */}
        {extras > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-1.5 text-[10px] text-amber-700 flex justify-between">
            <span>Weight add-on</span>
            <span className="font-bold">+${extras.toFixed(2)}</span>
          </div>
        )}

        <button
          onClick={() => onAdd(balloon, {
            color: selectedColor,
            height: heightType,
            weight: weightObj ? weightObj.name : null,
            ribbon: ribbonColor !== 'none' ? ribbonColor : null,
          })}
          className="w-full flex items-center justify-center gap-2 bg-[#DC2626] text-white text-sm font-bold rounded-xl py-3 hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-[0_4px_14px_0_rgba(220,38,38,0.3)] active:scale-[0.98]"
          data-testid={`add-to-cart-${balloon.id}`}
        >
          <ShoppingCart size={16} />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
