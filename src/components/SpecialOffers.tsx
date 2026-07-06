import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SPECIAL_OFFERS_DATA } from '../data';
import { Sparkles, Gift, Tag, Check, Copy } from 'lucide-react';

interface SpecialOffersProps {
  onBookWithCode: (code: string, serviceId?: string) => void;
}

export const SpecialOffers: React.FC<SpecialOffersProps> = ({ onBookWithCode }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getServiceIdFromCode = (code: string) => {
    if (code === 'ROYAL20') return 'haircut';
    if (code === 'VANGUARD') return 'luxury-groom-package';
    return undefined; // Default/generic
  };

  return (
    <section id="offers" className="py-24 bg-luxury-black relative overflow-hidden">
      
      {/* Dynamic blurred glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none" />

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
              Exclusive Privileges
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight"
          >
            Sovereign <span className="italic font-light text-gold">Offers</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 font-light max-w-xl mx-auto mt-4 text-sm leading-relaxed"
          >
            Unlock exceptional terms on our signature cuts, skin purifications, and complete physical rejuvenations.
          </motion.p>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SPECIAL_OFFERS_DATA.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              whileHover={{ y: -6 }}
              className="glass-panel p-8 relative flex flex-col justify-between overflow-hidden border border-gold/15 hover:border-gold/30 shadow-2xl min-h-[260px] group"
            >
              {/* Premium Luxury diagonal ribbon */}
              {offer.badge && (
                <div className="absolute top-4 right-[-32px] bg-gold text-luxury-black text-[9px] font-mono font-bold uppercase tracking-wider py-1 px-10 rotate-45 shadow-md">
                  {offer.badge}
                </div>
              )}

              {/* Offer Header: Icon + Value */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gold/5 border border-gold/20 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-gold" />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-gold/80 font-medium">
                    Limited Privilege
                  </span>
                </div>

                <div className="mb-4 pr-16">
                  <span className="text-3xl md:text-4xl font-display font-bold text-white block tracking-tight text-gold-glow">
                    {offer.discount}
                  </span>
                  <h3 className="text-lg font-display font-medium text-white mt-1.5 tracking-wide">
                    {offer.title}
                  </h3>
                </div>

                <p className="text-xs text-gray-400 font-light leading-relaxed max-w-md mb-8">
                  {offer.description}
                </p>
              </div>

              {/* Offer Footer: Promo code action + Booking button */}
              <div className="pt-4 border-t border-white/5 flex flex-wrap justify-between items-center gap-4 mt-auto">
                {/* Code Copy Box */}
                <div
                  onClick={(e) => handleCopyCode(e, offer.code)}
                  className="px-3.5 py-2 bg-luxury-black/60 hover:bg-luxury-black border border-white/10 hover:border-gold/30 flex items-center gap-2.5 cursor-pointer group/code transition-colors duration-300"
                >
                  <Tag className="w-3.5 h-3.5 text-gold" />
                  <span className="text-xs font-mono font-semibold text-white tracking-widest">{offer.code}</span>
                  {copiedCode === offer.code ? (
                    <Check className="w-3.5 h-3.5 text-green-400 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-gray-500 group-hover/code:text-gold transition-colors shrink-0" />
                  )}
                </div>

                <button
                  onClick={() => onBookWithCode(offer.code, getServiceIdFromCode(offer.code))}
                  className="px-5 py-2.5 bg-gold hover:bg-gold/90 text-luxury-black font-semibold text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-[0_4px_15px_rgba(212,175,55,0.15)]"
                >
                  Book with Code
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
