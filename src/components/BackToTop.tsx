import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp } from 'lucide-react';

export const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Show button when scrolled down 300px
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(progress);
      }
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // SVG parameters for progress circle
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          transition={{ duration: 0.3 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 w-11 h-11 bg-luxury-black/90 hover:bg-luxury-black border border-gold/10 hover:border-gold/50 flex items-center justify-center text-white hover:text-gold shadow-2xl transition-all duration-300 focus:outline-none cursor-pointer group"
          style={{ borderRadius: '0px' }}
        >
          {/* Circular Scroll Progress Overlay */}
          <svg className="absolute -inset-[1px] w-[45px] h-[45px] -rotate-90 pointer-events-none">
            <circle
              cx="22.5"
              cy="22.5"
              r={radius}
              className="stroke-white/5"
              strokeWidth="1.5"
              fill="transparent"
            />
            <circle
              cx="22.5"
              cy="22.5"
              r={radius}
              className="stroke-gold shadow-[0_0_8px_#D4AF37]"
              strokeWidth="1.5"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="square"
            />
          </svg>

          {/* Up Arrow Icon */}
          <ChevronUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform duration-300" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
