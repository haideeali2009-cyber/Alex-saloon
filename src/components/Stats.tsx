import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { STATS_DATA } from '../data';
import { Users, ShieldAlert, Award, Star } from 'lucide-react';

interface StatCounterProps {
  value: number;
  suffix: string;
  trigger: boolean;
}

const StatCounter: React.FC<StatCounterProps> = ({ value, suffix, trigger }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;

    let start = 0;
    const end = value;
    const duration = 2000; // 2 seconds animation
    const increment = end / (duration / 16); // ~60fps

    const counter = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(counter);
      } else {
        setCount(start);
      }
    }, 16);

    return () => clearInterval(counter);
  }, [value, trigger]);

  // Format decimal if it is rating (4.9)
  const displayValue = value % 1 !== 0 
    ? count.toFixed(1) 
    : Math.floor(count).toLocaleString();

  return (
    <span className="text-3xl sm:text-4xl md:text-5xl font-display font-medium text-white tracking-tight">
      {displayValue}{suffix}
    </span>
  );
};

export const Stats: React.FC = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  // Map icon decorations
  const getIcon = (id: string) => {
    switch (id) {
      case 'stat-clients': return <Users className="w-5 h-5 text-gold" />;
      case 'stat-stylists': return <Award className="w-5 h-5 text-gold" />;
      case 'stat-experience': return <Award className="w-5 h-5 text-gold" />;
      default: return <Star className="w-5 h-5 text-gold fill-gold" />;
    }
  };

  return (
    <section ref={ref} className="py-16 bg-luxury-gray relative border-t border-b border-gold/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 text-center">
          {STATS_DATA.map((stat, index) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="flex flex-col items-center justify-center p-4"
            >
              {/* Little Floating Badge icon */}
              <div className="w-10 h-10 rounded-full bg-gold/5 border border-gold/20 flex items-center justify-center mb-4">
                {getIcon(stat.id)}
              </div>

              {/* Counter */}
              <div className="text-gold-glow">
                <StatCounter value={stat.value} suffix={stat.suffix} trigger={isInView} />
              </div>

              {/* Label */}
              <span className="text-xs uppercase tracking-[0.25em] text-gray-400 font-mono mt-2.5">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
