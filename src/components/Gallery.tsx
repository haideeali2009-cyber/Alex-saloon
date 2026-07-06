import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GALLERY_DATA } from '../data';
import { Sparkles, Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const Gallery: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'haircut' | 'beard' | 'interior'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories: { id: 'all' | 'haircut' | 'beard' | 'interior'; label: string }[] = [
    { id: 'all', label: 'All Projects' },
    { id: 'haircut', label: 'Signature Cuts' },
    { id: 'beard', label: 'Beard Sculpting' },
    { id: 'interior', label: 'Salon Ambiance' },
  ];

  const filteredItems = filter === 'all'
    ? GALLERY_DATA
    : GALLERY_DATA.filter((item) => item.category === filter);

  // Lightbox Navigation helpers
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    const prevIndex = (lightboxIndex - 1 + filteredItems.length) % filteredItems.length;
    setLightboxIndex(prevIndex);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    const nextIndex = (lightboxIndex + 1) % filteredItems.length;
    setLightboxIndex(nextIndex);
  };

  return (
    <section id="gallery" className="py-24 bg-luxury-gray relative overflow-hidden border-t border-b border-gold/10">
      
      {/* Background radial soft light */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-gold/3 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center gap-2 mb-3"
          >
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-[11px] font-mono tracking-[0.4em] text-gold uppercase">
              Exquisite Portfolios
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight"
          >
            The Lookbook of <span className="italic font-light text-gold">Masterpieces</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 font-light max-w-xl mx-auto mt-4 text-sm leading-relaxed"
          >
            A high-definition view into our signature tapers, razor trims, and custom designed matte interior stations.
          </motion.p>
        </div>

        {/* Gallery Filters */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-5 py-2.5 text-[10px] uppercase tracking-widest transition-all duration-300 font-medium cursor-pointer rounded-none border ${
                filter === cat.id
                  ? 'bg-gold border-gold text-luxury-black font-semibold shadow-[0_4px_15px_rgba(212,175,55,0.25)]'
                  : 'bg-transparent border-white/5 text-gray-400 hover:text-white hover:border-white/20'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Masonry-like Grid Layout */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                onClick={() => setLightboxIndex(index)}
                className="relative h-[300px] overflow-hidden group border border-gold/10 hover:border-gold/40 cursor-pointer shadow-lg"
              >
                {/* Photo */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-90"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />

                {/* Dark & Gold Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/90 via-luxury-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex flex-col justify-end p-5" />
                
                {/* Floating zoom button */}
                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-luxury-black/80 backdrop-blur-md border border-gold/30 flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-[-10px] group-hover:translate-y-0 transition-all duration-400">
                  <Maximize2 className="w-4 h-4 text-gold" />
                </div>

                {/* Title & Category text on hover */}
                <div className="absolute bottom-5 left-5 right-5 z-10 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-400">
                  <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-gold block mb-1">
                    {item.category === 'interior' ? 'Ambiance' : item.category === 'beard' ? 'Beard' : 'Haircut'}
                  </span>
                  <h4 className="text-sm font-display font-medium text-white tracking-wide">
                    {item.title}
                  </h4>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>

      {/* Lightbox Preview Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-110 bg-black/95 backdrop-blur-lg flex items-center justify-center p-6"
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-center text-white hover:text-gold transition-colors z-120 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Navigation Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-6 w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-center text-white hover:text-gold transition-colors z-120 cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-6 w-12 h-12 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 flex items-center justify-center text-white hover:text-gold transition-colors z-120 cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Lightbox Content Container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[80vh] flex flex-col items-center border border-gold/20"
            >
              <img
                src={filteredItems[lightboxIndex].image}
                alt={filteredItems[lightboxIndex].title}
                className="max-w-full max-h-[70vh] object-contain shadow-2xl"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-luxury-black/95 border-t border-gold/10 p-4 text-center">
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-gold">
                  {filteredItems[lightboxIndex].category.toUpperCase()} • Portfolio
                </span>
                <h3 className="text-md font-display font-medium text-white tracking-wide mt-1">
                  {filteredItems[lightboxIndex].title}
                </h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
