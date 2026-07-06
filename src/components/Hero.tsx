import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Sparkles, Calendar, Search } from 'lucide-react';

interface HeroProps {
  onOpenBooking: () => void;
  onExploreServices: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenBooking, onExploreServices }) => {
  const { scrollY } = useScroll();
  
  // Parallax transform effects
  const bgY = useTransform(scrollY, [0, 500], [0, 150]);
  const textY = useTransform(scrollY, [0, 500], [0, -100]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  // Generate luxury floating particles (stars/sparks)
  const [particles, setParticles] = useState<{ id: number; left: string; top: string; size: number; delay: number; duration: number }[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 80 + 10}%`,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 4,
      duration: Math.random() * 6 + 4,
    }));
    setParticles(generated);
  }, []);

  return (
    <section id="home" className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-luxury-black">
      
      {/* Cinematic Background Layer with Parallax */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 w-full h-full scale-105 pointer-events-none"
      >
        <img
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=1920&blur=1"
          alt="Luxury Salon Interior"
          className="w-full h-full object-cover object-center brightness-[0.25]"
          referrerPolicy="no-referrer"
        />
        {/* Soft elegant gold radial mask */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-luxury-black/60 to-luxury-black" />
        <div className="absolute inset-0 bg-gradient-to-b from-luxury-black/40 via-transparent to-luxury-black" />
      </motion.div>

      {/* Floating Gold Particles (Bonus Feature) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-gradient-to-r from-gold to-yellow-200 opacity-60"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              filter: 'drop-shadow(0 0 4px rgba(212,175,55,0.8))',
            }}
            animate={{
              y: [-20, -120],
              x: [-10, 10],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Hero content container */}
      <motion.div
        style={{ y: textY, opacity }}
        className="relative z-20 max-w-5xl mx-auto px-6 text-center flex flex-col items-center justify-center pt-16"
      >
        
        {/* Sub-badge above title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 1.8 }}
          className="mb-6 flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 backdrop-blur-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold animate-pulse" />
          <span className="text-[10px] md:text-xs font-mono font-semibold text-gold tracking-[0.3em] uppercase">
            A Million-Dollar Styling Experience
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 2.0 }}
          className="text-4xl sm:text-6xl md:text-8xl font-display font-medium text-white tracking-tight leading-none mb-6 text-gold-glow"
        >
          Style Beyond <br />
          <span className="font-light italic text-gold">Expectations</span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut', delay: 2.2 }}
          className="text-sm sm:text-lg md:text-xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed mb-12 tracking-wide"
        >
          Premium haircuts, beard styling, grooming, facials, hair treatments, and an unforgettable luxury salon experience crafted for the vanguard.
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut', delay: 2.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto"
        >
          <button
            onClick={onOpenBooking}
            className="w-full sm:w-auto px-8 py-4 bg-gold hover:bg-gold/90 text-luxury-black font-semibold text-xs uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_4px_30px_rgba(212,175,55,0.25)] hover:shadow-[0_8px_40px_rgba(212,175,55,0.5)] transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
          
          <button
            onClick={onExploreServices}
            className="w-full sm:w-auto px-8 py-4 bg-transparent border border-white/20 hover:border-gold hover:bg-white/5 text-white font-semibold text-xs uppercase tracking-[0.2em] transition-all duration-500 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4 text-gold/80" />
            <span>Explore Services</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Decorative vertical lines on left and right for high end look */}
      <div className="absolute left-10 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-gold/10 to-transparent hidden md:block" />
      <div className="absolute right-10 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-gold/10 to-transparent hidden md:block" />

      {/* Animated scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 3, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 cursor-pointer"
        onClick={onExploreServices}
      >
        <span className="text-[9px] uppercase tracking-[0.3em] text-gold/80 font-mono">
          Scroll Down
        </span>
        <div className="w-6 h-10 border border-gold/40 rounded-full flex justify-center p-1.5">
          <motion.div
            animate={{
              y: [0, 12, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-1 h-1.5 bg-gold rounded-full"
          />
        </div>
      </motion.div>
    </section>
  );
};
