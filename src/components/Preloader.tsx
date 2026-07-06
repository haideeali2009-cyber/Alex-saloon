import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const duration = 1600; // 1.6s progress loading
    const intervalTime = 20;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const nextProgress = Math.min((currentStep / steps) * 100, 100);
      setProgress(nextProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setTimeout(() => {
          setIsDone(true);
          setTimeout(() => {
            onComplete();
          }, 600); // Wait for slide up transition
        }, 200);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-150 bg-luxury-black flex flex-col items-center justify-center select-none"
        >
          {/* Outer glowing border frame to elevate luxury */}
          <div className="absolute inset-4 border border-gold/10 pointer-events-none" />
          
          <div className="text-center px-4 max-w-md w-full relative">
            {/* Elegant Brand Logo Animation */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="flex flex-col items-center"
            >
              <span className="text-xs uppercase tracking-[0.4em] text-gold/60 font-mono mb-2">
                Est. 2016 • High Grooming
              </span>
              <h1 className="text-4xl md:text-5xl font-display font-medium tracking-[0.25em] text-white text-gold-glow">
                ALEX
              </h1>
              <h2 className="text-xl md:text-2xl font-display font-light tracking-[0.35em] text-gold mt-1">
                SALOON
              </h2>
            </motion.div>

            {/* Custom progress percentage */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              className="mt-12 text-[10px] font-mono tracking-widest text-gold/80"
            >
              {Math.round(progress)}%
            </motion.div>

            {/* Premium sleek progress line */}
            <div className="mt-2 w-48 h-[1px] bg-white/10 mx-auto relative overflow-hidden">
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-gold/50 via-gold to-gold/90 shadow-[0_0_8px_rgba(212,175,55,0.6)]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeInOut' }}
              />
            </div>

            {/* Silent tag */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.4 }}
              className="mt-8 text-[9px] uppercase tracking-[0.25em] text-gray-400"
            >
              Crafting Pure Perfection
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
