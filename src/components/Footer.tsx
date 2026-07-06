import React from 'react';
import { motion } from 'motion/react';
import { Crown, ArrowUpRight, Instagram, Facebook, MessageCircle, FileSpreadsheet } from 'lucide-react';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenSheetsSync: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBooking, onOpenSheetsSync }) => {
  const currentYear = new Date().getFullYear();

  const handleScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <footer className="bg-[#0a0a0a] border-t border-gold/10 pt-16 pb-8 relative overflow-hidden">
      
      {/* Decorative vertical bounds */}
      <div className="absolute top-0 bottom-0 left-10 w-[1px] bg-white/[0.02] hidden md:block" />
      <div className="absolute top-0 bottom-0 right-10 w-[1px] bg-white/[0.02] hidden md:block" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-16">
          
          {/* Column 1: Brand Coordinates */}
          <div className="flex flex-col gap-4">
            <button
              onClick={() => handleScrollTo('home')}
              className="flex items-center gap-2 text-left focus:outline-none cursor-pointer self-start group"
            >
              <Crown className="w-5 h-5 text-gold group-hover:rotate-12 transition-transform duration-300" />
              <div className="flex flex-col">
                <span className="text-xl font-display font-medium tracking-[0.2em] text-white">
                  ALEX
                </span>
                <span className="text-[9px] font-mono tracking-[0.4em] text-gold -mt-1 uppercase">
                  Saloon
                </span>
              </div>
            </button>
            
            <p className="text-xs text-gray-400 font-light leading-relaxed mt-2 max-w-xs">
              The premier destination for distinguished men who demand uncompromising precision, absolute hygiene, and a world-class luxury grooming experience.
            </p>

            {/* Social Icons row */}
            <div className="flex items-center gap-3 mt-4">
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-luxury-gray hover:bg-gold border border-gold/10 hover:border-gold text-white hover:text-luxury-black flex items-center justify-center transition-all duration-300"
                aria-label="Instagram handle"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-luxury-gray hover:bg-gold border border-gold/10 hover:border-gold text-white hover:text-luxury-black flex items-center justify-center transition-all duration-300"
                aria-label="Facebook page"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/1234567890"
                className="w-9 h-9 rounded-full bg-luxury-gray hover:bg-gold border border-gold/10 hover:border-gold text-white hover:text-luxury-black flex items-center justify-center transition-all duration-300"
                aria-label="WhatsApp conversation"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Elite Grooming Services */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-gold font-medium mb-6">
              Elite Treatments
            </h4>
            <ul className="flex flex-col gap-3">
              {[
                { name: 'Royal Signature Cut', id: 'services' },
                { name: 'Artisanal Beard Sculpt', id: 'services' },
                { name: 'Couture Coloring', id: 'services' },
                { name: 'Gold Radiance Facial', id: 'services' },
                { name: 'The Millionaire Package', id: 'services' }
              ].map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => handleScrollTo(link.id)}
                    className="text-xs text-gray-400 hover:text-gold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ArrowUpRight className="w-3 h-3 text-gold/60" />
                    <span>{link.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Navigation Quick Links */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-gold font-medium mb-6">
              Private Links
            </h4>
            <ul className="flex flex-col gap-3">
              {[
                { label: 'Home Lounge', id: 'home' },
                { label: 'Our Story', id: 'about' },
                { label: 'The Service Menu', id: 'services' },
                { label: 'The Lookbook', id: 'gallery' },
                { label: 'Patron Reviews', id: 'testimonials' },
                { label: 'Contact & Hours', id: 'contact' }
              ].map((link, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => handleScrollTo(link.id)}
                    className="text-xs text-gray-400 hover:text-gold cursor-pointer transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={onOpenSheetsSync}
                  className="text-xs text-gold hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors font-mono"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Google Sheets Sync</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Operational Coordinates */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-mono uppercase tracking-[0.3em] text-gold font-medium mb-2">
              The Sanctuary
            </h4>
            <p className="text-xs text-gray-300 leading-relaxed font-light">
              745 Fifth Avenue, Penthouse B<br />
              New York, NY 10151
            </p>
            <p className="text-xs text-gray-400 leading-relaxed font-light">
              Reservation Desk:<br />
              <span className="text-white font-semibold font-mono">+1 (555) 019-2834</span>
            </p>
            <button
              onClick={onOpenBooking}
              className="mt-2 py-3 border border-gold hover:bg-gold text-white hover:text-luxury-black text-xs font-mono font-semibold uppercase tracking-widest transition-all duration-300 rounded-none shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.3)] cursor-pointer"
            >
              Book Sovereign Slot
            </button>
          </div>

        </div>

        {/* Fine copyright and legal footer */}
        <div className="pt-8 border-t border-white/[0.05] flex flex-col md:flex-row justify-between items-center gap-4 text-center text-gray-500 text-[10px] uppercase tracking-widest font-mono">
          <div>
            © {currentYear} ALEX SALOON. All Rights Reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gold transition-colors">Privacy Charter</a>
            <a href="#" className="hover:text-gold transition-colors">Terms of Luxury</a>
            <a href="#" className="hover:text-gold transition-colors">Accessibility Code</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
