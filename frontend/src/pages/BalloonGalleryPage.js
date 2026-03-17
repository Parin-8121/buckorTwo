import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image, Trash2, ZoomIn } from 'lucide-react';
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

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchGallery(); }, [category]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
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

  const handleDelete = async (imageId) => {
    try {
      await axios.delete(`${API}/gallery/${imageId}`);
      toast.success('Image deleted');
      setImages(prev => prev.filter(img => img.id !== imageId));
      if (lightbox?.id === imageId) setLightbox(null);
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const SAMPLE_IMAGES = [
    { id: 's1', title: 'Birthday Celebration', category: 'Birthday', image_data: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=500&h=500&fit=crop', isSample: true },
    { id: 's2', title: 'Graduation Party', category: 'Graduation', image_data: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=500&h=500&fit=crop', isSample: true },
    { id: 's3', title: 'Baby Shower', category: 'Baby Shower', image_data: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=500&h=500&fit=crop', isSample: true },
    { id: 's4', title: 'Colorful Balloons', category: 'General', image_data: 'https://images.unsplash.com/photo-1530104091755-015d31dfa0b9?w=500&h=500&fit=crop', isSample: true },
    { id: 's5', title: 'Party Decorations', category: 'Custom Bundles', image_data: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=500&h=500&fit=crop', isSample: true },
    { id: 's6', title: 'Gold Balloons', category: 'Birthday', image_data: 'https://images.unsplash.com/photo-1562618411-c8b04af7b21a?w=500&h=500&fit=crop', isSample: true },
  ];

  const displayImages = images.length > 0 ? images : SAMPLE_IMAGES.filter(img => category === 'All' || img.category === category);

  return (
    <div className="bg-slate-50 min-h-screen" data-testid="gallery-page">
      {/* Header */}
      <div className="relative overflow-hidden bg-[#1E40AF]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-[15%] w-16 h-22 rounded-full bg-pink-300 animate-pulse" />
          <div className="absolute top-8 right-[25%] w-20 h-28 rounded-full bg-yellow-300 animate-pulse" style={{ animationDelay: '0.7s' }} />
        </div>
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16 relative z-10">
          <motion.h1
            className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white mb-3"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            Balloon Gallery
          </motion.h1>
          <motion.p
            className="text-blue-100 text-base md:text-lg max-w-xl"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            See our beautiful balloon creations and get inspired!
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Filters & Upload */}
        <motion.div
          className="flex flex-col sm:flex-row justify-between gap-4 mb-8 bg-white rounded-2xl p-4 shadow-sm border border-slate-100"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        >
          <div className="flex flex-wrap gap-2" data-testid="gallery-category-filters">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  category === c
                    ? 'bg-[#1E40AF] text-white shadow-md'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100'
                }`}
                data-testid={`gallery-filter-${c.toLowerCase().replace(/\s/g, '-')}`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="inline-flex items-center gap-2 bg-[#DC2626] text-white text-xs font-bold rounded-full px-5 py-2.5 hover:bg-[#B91C1C] transition-all shadow-md shrink-0"
            data-testid="upload-photo-btn"
          >
            <Upload size={14} /> Upload Photo
          </button>
        </motion.div>

        {/* Upload area */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-white rounded-2xl border-2 border-dashed border-blue-200 p-10 text-center" data-testid="upload-area">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                  <Image size={28} className="text-[#1E40AF]" />
                </div>
                <p className="text-sm text-slate-500 mb-4">Select an image to upload to the gallery</p>
                <label className="inline-flex items-center gap-2 bg-[#1E40AF] text-white text-sm font-semibold rounded-full px-6 py-3 cursor-pointer hover:bg-[#1E3A8A] transition-all shadow-md">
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
              <div key={i} className="aspect-square bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid">
            {displayImages.map((img, i) => (
              <motion.div
                key={img.id}
                className="relative aspect-square rounded-2xl overflow-hidden group bg-white shadow-sm"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`gallery-image-${img.id}`}
              >
                <img
                  src={img.image_data}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Hover actions */}
                <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button
                    onClick={() => setLightbox(img)}
                    className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:bg-white transition-all shadow-lg hover:scale-110"
                    data-testid={`gallery-zoom-${img.id}`}
                  >
                    <ZoomIn size={18} />
                  </button>
                  {!img.isSample && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(img.id); }}
                      className="w-11 h-11 rounded-full bg-red-500/90 backdrop-blur-sm flex items-center justify-center text-white hover:bg-red-600 transition-all shadow-lg hover:scale-110"
                      data-testid={`gallery-delete-${img.id}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                {/* Info bar */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <h3 className="font-heading font-semibold text-white text-sm">{img.title}</h3>
                  <span className="text-xs text-white/70">{img.category}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {displayImages.length === 0 && (
          <div className="text-center py-20">
            <Image size={48} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400">No gallery images yet. Be the first to upload!</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            data-testid="lightbox-overlay"
          >
            <motion.div
              className="relative max-w-4xl max-h-[85vh] rounded-2xl overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <img src={lightbox.image_data} alt={lightbox.title} className="max-w-full max-h-[85vh] object-contain" />
              <div className="absolute top-3 right-3 flex gap-2">
                {!lightbox.isSample && (
                  <button
                    onClick={() => handleDelete(lightbox.id)}
                    className="p-2.5 bg-red-500/80 backdrop-blur-sm rounded-full text-white hover:bg-red-600 transition-colors shadow-lg"
                    data-testid="lightbox-delete-btn"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <button
                  onClick={() => setLightbox(null)}
                  className="p-2.5 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors shadow-lg"
                  data-testid="lightbox-close-btn"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/70 to-transparent">
                <h3 className="font-heading font-bold text-white text-lg">{lightbox.title}</h3>
                <span className="text-sm text-white/70">{lightbox.category}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
