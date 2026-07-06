import React from 'react';
import { motion } from 'motion/react';
import { WHY_CHOOSE_US_DATA } from '../data';
import { LucideIcon } from './LucideIcon';
import { Sparkles } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  return (
    <section id="why-choose-us" className="py-24 bg-luxury-black relative overflow-hidden">
      
      {/* Visual background lines */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-gold/5 rounded-full pointer-events-none z-0" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-gold/5 rounded-full pointer-events-none z-0" />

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
              The Luxury Standard
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight"
          >
            Why Distingushed Men <span className="italic font-light text-gold">Choose Us</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 font-light max-w-xl mx-auto mt-4 text-sm leading-relaxed"
          >
            A perfect synergy of meticulous craftsmanship, state-of-the-art hygiene, and unparalleled customer service.
          </motion.p>
        </div>

        {/* Why Choose Us Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {WHY_CHOOSE_US_DATA.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="glass-panel glass-panel-hover p-8 relative flex flex-col items-center text-center group overflow-hidden"
            >
              {/* Subtle gold line hover decoration */}
              <div className="absolute top-0 left-0 w-0 h-[2px] bg-gold group-hover:w-full transition-all duration-500" />
              
              {/* Animated Gold Ring around Icon */}
              <div className="w-16 h-16 rounded-full bg-luxury-gray border border-gold/20 flex items-center justify-center mb-6 relative group-hover:border-gold group-hover:scale-110 transition-all duration-500 shadow-md">
                <div className="absolute inset-0 rounded-full border border-dashed border-gold/10 group-hover:rotate-45 transition-transform duration-1000" />
                <LucideIcon name={item.iconName} className="text-gold group-hover:scale-110 transition-transform duration-300" size={24} />
              </div>

              {/* Title */}
              <h3 className="text-lg font-display font-medium text-white mb-3 tracking-wide uppercase">
                {item.title}
              </h3>

              {/* Description */}
              <p className="text-xs text-gray-400 font-light leading-relaxed max-w-xs">
                {item.description}
              </p>

              {/* Background elegant flare */}
              <div className="absolute bottom-[-50px] right-[-50px] w-24 h-24 bg-gold/5 rounded-full blur-2xl group-hover:bg-gold/10 transition-colors duration-500" />
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
