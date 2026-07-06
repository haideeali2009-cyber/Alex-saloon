import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TESTIMONIALS_DATA } from '../data';
import { Sparkles, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setDirection('right');
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
    }, 5000);
  };

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handlePrev = () => {
    setDirection('left');
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS_DATA.length) % TESTIMONIALS_DATA.length);
    resetTimer();
  };

  const handleNext = () => {
    setDirection('right');
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
    resetTimer();
  };

  const handleDotClick = (index: number) => {
    setDirection(index > activeIndex ? 'right' : 'left');
    setActiveIndex(index);
    resetTimer();
  };

  const currentTestimonial = TESTIMONIALS_DATA[activeIndex];

  const slideVariants = {
    initial: (dir: 'left' | 'right') => ({
      opacity: 0,
      x: dir === 'right' ? 60 : -60,
    }),
    animate: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
    exit: (dir: 'left' | 'right') => ({
      opacity: 0,
      x: dir === 'right' ? -60 : 60,
      transition: { duration: 0.4, ease: 'easeIn' },
    }),
  };

  return (
    <section id="testimonials" className="py-24 bg-luxury-black relative overflow-hidden">
      
      {/* Absolute decorative glow circles */}
      <div className="absolute top-1/2 right-10 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-gold/3 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        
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
              Patron Testimonials
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight"
          >
            Whispers of <span className="italic font-light text-gold">The Vanguard</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 font-light max-w-lg mx-auto mt-4 text-sm"
          >
            Stories of ultimate confidence and style, told by our loyal elite clientele.
          </motion.p>
        </div>

        {/* Carousel Container */}
        <div className="relative min-h-[380px] md:min-h-[320px] flex flex-col justify-center">
          
          {/* Big Quote Decorative Icon */}
          <div className="absolute -top-6 -left-4 text-gold/10 pointer-events-none">
            <Quote className="w-24 h-24 rotate-180" />
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentTestimonial.id}
              custom={direction}
              variants={slideVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="glass-panel p-8 md:p-12 relative flex flex-col items-center text-center shadow-2xl border border-gold/10"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-6">
                {Array.from({ length: currentTestimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-4.5 h-4.5 text-gold fill-gold" />
                ))}
              </div>

              {/* Review Text */}
              <p className="text-sm md:text-lg text-gray-200 font-light italic leading-relaxed max-w-2xl tracking-wide">
                "{currentTestimonial.text}"
              </p>

              {/* Client Info details row */}
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 justify-center">
                <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-gold to-yellow-600 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                  <img
                    src={currentTestimonial.image}
                    alt={currentTestimonial.name}
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-center sm:text-left">
                  <h4 className="text-sm font-display font-medium text-white tracking-widest uppercase">
                    {currentTestimonial.name}
                  </h4>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold/80 block mt-0.5">
                    {currentTestimonial.role}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Left/Right Action Arrows */}
          <div className="absolute top-1/2 -translate-y-1/2 left-[-15px] md:left-[-60px] z-20">
            <button
              onClick={handlePrev}
              className="w-11 h-11 rounded-full bg-luxury-gray hover:bg-gold border border-gold/20 hover:border-gold text-white hover:text-luxury-black flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 right-[-15px] md:right-[-60px] z-20">
            <button
              onClick={handleNext}
              className="w-11 h-11 rounded-full bg-luxury-gray hover:bg-gold border border-gold/20 hover:border-gold text-white hover:text-luxury-black flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="flex justify-center gap-2.5 mt-8">
          {TESTIMONIALS_DATA.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`h-1.5 transition-all duration-300 rounded-none cursor-pointer ${
                activeIndex === index
                  ? 'w-8 bg-gold shadow-[0_0_8px_#D4AF37]'
                  : 'w-2.5 bg-white/20 hover:bg-white/40'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

      </div>
    </section>
  );
};
