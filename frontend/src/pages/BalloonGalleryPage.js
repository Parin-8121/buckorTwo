import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const CATEGORIES = ['All', 'Birthday', 'Graduation', 'Baby Shower', 'Custom Bundles', 'General'];

export default function BalloonGalleryPage() {
  const [images, setImages] = useState([]);
  const [category, setCategory] = useState('All');
  const [showUpload, setShowUpload] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchGallery = async () => {
    try {
      const params = category !== 'All' ? { category } : {};
      const res = await axios.get(`${API}/gallery`, { params });
      setImages(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchGallery(); }, [category]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.split('.')[0]);
    formData.append('category', 'General');
    try {
      await axios.post(`${API}/gallery/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        params: { title: file.name.split('.')[0], category: 'General' },
      });
      toast.success('Image uploaded!');
      fetchGallery();
      setShowUpload(false);
    } catch (e) {
      toast.error('Upload failed');
    }
  };

  // Sample gallery placeholders when empty
  const SAMPLE_IMAGES = [
    { id: 's1', title: 'Birthday Celebration', category: 'Birthday', image_data: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&h=500&fit=crop' },
    { id: 's2', title: 'Graduation Party', category: 'Graduation', image_data: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&h=500&fit=crop' },
    { id: 's3', title: 'Baby Shower', category: 'Baby Shower', image_data: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=500&h=500&fit=crop' },
    { id: 's4', title: 'Colorful Balloons', category: 'General', image_data: 'https://images.unsplash.com/photo-1530104091755-015d31dfa0b9?w=500&h=500&fit=crop' },
    { id: 's5', title: 'Party Decorations', category: 'Custom Bundles', image_data: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=500&h=500&fit=crop' },
    { id: 's6', title: 'Gold Balloons', category: 'Birthday', image_data: 'https://images.unsplash.com/photo-1562618411-c8b04af7b21a?w=500&h=500&fit=crop' },
  ];

  const displayImages = images.length > 0 ? images : SAMPLE_IMAGES.filter(img => category === 'All' || img.category === category);

  return (
    <div className="bg-white min-h-screen" data-testid="gallery-page">
      <div className="bg-gradient-to-r from-blue-50 to-red-50 py-10 md:py-14">
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#0F172A] mb-3">Balloon Gallery</h1>
          <p className="text-base text-slate-500 max-w-xl">See our beautiful balloon creations and get inspired for your next event!</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Filters & Upload */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-8">
          <div className="flex flex-wrap gap-2" data-testid="gallery-category-filters">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  category === c
                    ? 'bg-[#1E40AF] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                data-testid={`gallery-filter-${c.toLowerCase().replace(/\s/g, '-')}`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="inline-flex items-center gap-2 bg-[#DC2626] text-white text-xs font-semibold rounded-full px-5 py-2.5 hover:bg-[#B91C1C] transition-all"
            data-testid="upload-photo-btn"
          >
            <Upload size={14} /> Upload Photo
          </button>
        </div>

        {/* Upload form */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-8 text-center" data-testid="upload-area">
                <Image size={40} className="mx-auto text-slate-300 mb-3" />
                <p className="text-sm text-slate-500 mb-4">Select an image to upload to the gallery</p>
                <label className="inline-flex items-center gap-2 bg-[#1E40AF] text-white text-sm font-semibold rounded-full px-6 py-2.5 cursor-pointer hover:bg-[#1E3A8A] transition-all">
                  <Upload size={16} /> Choose File
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" data-testid="upload-file-input" />
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gallery Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-slate-50 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid">
            {displayImages.map((img, i) => (
              <motion.div
                key={img.id}
                className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setLightbox(img)}
                data-testid={`gallery-image-${img.id}`}
              >
                <img
                  src={img.image_data}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <h3 className="font-heading font-semibold text-white text-sm">{img.title}</h3>
                  <span className="text-xs text-white/70">{img.category}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {displayImages.length === 0 && (
          <p className="text-center text-slate-400 py-16">No gallery images yet. Be the first to upload!</p>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            data-testid="lightbox-overlay"
          >
            <motion.div
              className="relative max-w-4xl max-h-[85vh] rounded-2xl overflow-hidden"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
            >
              <img src={lightbox.image_data} alt={lightbox.title} className="max-w-full max-h-[85vh] object-contain" />
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
                data-testid="lightbox-close-btn"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                <h3 className="font-heading font-semibold text-white">{lightbox.title}</h3>
                <span className="text-xs text-white/70">{lightbox.category}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
