import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Crown, CalendarCheck, FileSpreadsheet } from 'lucide-react';

interface NavbarProps {
  onOpenBooking: () => void;
  onOpenSheetsSync: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking, onOpenSheetsSync }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'why-choose-us', label: 'Why Us' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'testimonials', label: 'Reviews' },
    { id: 'offers', label: 'Offers' },
    { id: 'contact', label: 'Contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      // Simple active section highlights on scroll
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom >= 120) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // height of navbar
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
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 1.5 }}
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? 'py-4 bg-luxury-black/90 backdrop-blur-md border-b border-gold/10 shadow-lg'
            : 'py-6 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
          
          {/* Logo with gold crown */}
          <button
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2 group text-left cursor-pointer focus:outline-none"
          >
            <Crown className="w-5 h-5 text-gold group-hover:rotate-12 transition-transform duration-300" />
            <div className="flex flex-col">
              <span className="text-xl font-display font-medium tracking-[0.2em] text-white group-hover:text-gold transition-colors duration-300">
                ALEX
              </span>
              <span className="text-[9px] font-mono tracking-[0.4em] text-gold -mt-1 uppercase">
                Saloon
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-8">
            <ul className="flex items-center gap-6">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={`relative text-xs uppercase tracking-widest font-medium py-2 cursor-pointer transition-all duration-300 ${
                      activeSection === item.id
                        ? 'text-gold text-gold-glow'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                    {activeSection === item.id && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-0 w-full h-[1px] bg-gold shadow-[0_0_8px_#D4AF37]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>

            {/* Google Sheets Sync Button */}
            <button
              onClick={onOpenSheetsSync}
              className="px-4 py-2.5 bg-[#121212]/50 border border-white/10 hover:border-gold hover:bg-gold text-gray-300 hover:text-luxury-black font-medium text-xs uppercase tracking-widest transition-all duration-300 rounded-none relative overflow-hidden group flex items-center gap-2 cursor-pointer"
              title="Sync bookings to Google Sheets"
            >
              <FileSpreadsheet className="w-4 h-4 text-gold group-hover:scale-110 transition-transform duration-300" />
              <span className="hidden xl:inline">Sheets Sync</span>
            </button>

            {/* Premium Gold Accent Book Now Button */}
            <button
              onClick={onOpenBooking}
              className="px-5 py-2.5 bg-transparent border border-gold hover:bg-gold text-white hover:text-luxury-black font-medium text-xs uppercase tracking-widest transition-all duration-500 rounded-none relative overflow-hidden group shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center gap-2 cursor-pointer"
            >
              <CalendarCheck className="w-4.5 h-4.5 group-hover:scale-110 transition-transform duration-300" />
              <span>Book Appointment</span>
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-white hover:text-gold transition-colors focus:outline-none cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-[72px] z-40 bg-luxury-black/95 backdrop-blur-lg border-b border-gold/10 py-8 px-6 lg:hidden flex flex-col gap-6"
          >
            <ul className="flex flex-col gap-4">
              {navItems.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full text-left text-sm uppercase tracking-widest py-2 border-b border-white/5 ${
                      activeSection === item.id ? 'text-gold font-semibold' : 'text-gray-400'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3.5 bg-gold text-luxury-black font-semibold text-xs uppercase tracking-widest text-center shadow-[0_4px_20px_rgba(212,175,55,0.3)] hover:shadow-[0_6px_30px_rgba(212,175,55,0.5)] transition-all duration-300 cursor-pointer"
            >
              Book Appointment Now
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSheetsSync();
              }}
              className="w-full py-3 bg-transparent border border-white/25 hover:border-gold text-white hover:text-gold font-semibold text-xs uppercase tracking-widest text-center transition-all duration-300 flex justify-center items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-gold" />
              <span>Google Sheets Sync</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
