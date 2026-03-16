import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, Filter, ShoppingCart, ChevronLeft, ChevronRight, Wind, Ruler } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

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
  }, []);

  useEffect(() => { fetchBalloons(); }, [fetchBalloons]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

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
    <div className="bg-white min-h-screen" data-testid="order-balloons-page">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-red-50 py-10 md:py-14">
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] mb-3">Order Balloons</h1>
          <p className="text-base text-slate-500 max-w-xl">Browse our selection of {total} balloons. Pick your favorites and we'll have them ready for pickup!</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8" data-testid="balloon-filters">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search balloons..."
              value={search}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
              data-testid="balloon-search-input"
            />
          </div>
          <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-48" data-testid="category-filter">
              <Filter size={16} className="mr-2 text-slate-400" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-slate-50 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="balloons-grid">
              {balloons.map((b, i) => (
                <BalloonCard key={b.id} balloon={b} index={i} onAdd={handleAdd} />
              ))}
            </div>
            {balloons.length === 0 && (
              <p className="text-center text-slate-400 py-16">No balloons found. Try a different search or category.</p>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10" data-testid="pagination">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                  data-testid="prev-page-btn"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-sm text-slate-600 px-3">
                  Page {page} of {pages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(pages, p + 1))}
                  disabled={page === pages}
                  className="p-2 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
                  data-testid="next-page-btn"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BalloonCard({ balloon, index, onAdd }) {
  const [selectedColor, setSelectedColor] = useState(balloon.colors[0]);
  const [helium, setHelium] = useState(true);

  return (
    <motion.div
      className="bg-white rounded-2xl border border-slate-100 overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      data-testid={`balloon-card-${balloon.id}`}
    >
      <div className="relative aspect-square bg-slate-50 overflow-hidden">
        <img src={balloon.image_url} alt={balloon.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div className="absolute top-3 left-3">
          <span className="bg-blue-100 text-[#1E40AF] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
            {balloon.category}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-heading font-semibold text-[#0F172A] text-sm">{balloon.name}</h3>
          <span className="font-heading font-bold text-[#DC2626] text-lg">${balloon.price.toFixed(2)}</span>
        </div>
        <p className="text-xs text-slate-400 mb-3">{balloon.size}</p>

        {/* Height info */}
        <div className="flex gap-3 text-[10px] text-slate-500 mb-3">
          <span className="flex items-center gap-1"><Ruler size={10} /> Floor: {balloon.height_floor_weight}</span>
          <span className="flex items-center gap-1"><Ruler size={10} /> Table: {balloon.height_table_weight}</span>
        </div>

        {/* Color select */}
        <div className="mb-3">
          <Select value={selectedColor} onValueChange={setSelectedColor}>
            <SelectTrigger className="h-8 text-xs" data-testid={`color-select-${balloon.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {balloon.colors.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Helium toggle */}
        <div className="flex items-center justify-between mb-3">
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
            <Wind size={12} />
            <span>Helium</span>
          </label>
          <button
            onClick={() => setHelium(!helium)}
            className={`w-9 h-5 rounded-full transition-colors ${helium ? 'bg-[#1E40AF]' : 'bg-slate-200'}`}
            data-testid={`helium-toggle-${balloon.id}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${helium ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <button
          onClick={() => onAdd(balloon, { color: selectedColor, helium })}
          className="w-full flex items-center justify-center gap-2 bg-[#DC2626] text-white text-xs font-semibold rounded-full py-2.5 hover:bg-[#B91C1C] transition-all hover:-translate-y-0.5 shadow-md"
          data-testid={`add-to-cart-${balloon.id}`}
        >
          <ShoppingCart size={14} />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
