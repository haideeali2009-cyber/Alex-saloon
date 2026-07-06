import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SERVICES_DATA } from '../data';
import { LucideIcon } from './LucideIcon';
import { Sparkles, Clock, CircleDollarSign } from 'lucide-react';

interface ServicesProps {
  onBookService: (serviceId: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onBookService }) => {
  const [activeTab, setActiveTab] = useState('All');
  
  const tabs = ['All', 'Hair Styling', 'Grooming', 'Treatments', 'Skin Care', 'Therapy'];

  const filteredServices = activeTab === 'All'
    ? SERVICES_DATA
    : SERVICES_DATA.filter(s => s.category === activeTab || (activeTab === 'Treatments' && s.category === 'Color') || (activeTab === 'Grooming' && s.category === 'Ultimate'));

  return (
    <section id="services" className="py-24 bg-luxury-black relative overflow-hidden">
      
      {/* Decorative blurred gold spot in background */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-gold/3 rounded-full blur-[120px] pointer-events-none" />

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
              Elite Treatment Menu
            </span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight"
          >
            Luxury Grooming <span className="italic font-light text-gold">Services</span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gray-400 font-light max-w-xl mx-auto mt-4 text-sm leading-relaxed"
          >
            Indulge in our exquisite selection of artisanal treatments designed to redefine your style, refresh your skin, and rejuvenate your spirit.
          </motion.p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center items-center gap-2 mb-12">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs uppercase tracking-widest transition-all duration-300 font-medium cursor-pointer rounded-none border ${
                activeTab === tab
                  ? 'bg-gold border-gold text-luxury-black font-semibold shadow-[0_4px_15px_rgba(212,175,55,0.2)]'
                  : 'bg-transparent border-white/10 text-gray-400 hover:text-white hover:border-white/30'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredServices.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              className="glass-panel glass-panel-hover flex flex-col justify-between p-6 md:p-8 min-h-[320px] relative group overflow-hidden"
            >
              {/* Subtle gold line hover decoration */}
              <div className="absolute top-0 left-0 w-0 h-[2px] bg-gold group-hover:w-full transition-all duration-500" />
              
              <div>
                {/* Header of service card: icon and price */}
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-gold/5 border border-gold/20 flex items-center justify-center group-hover:bg-gold group-hover:text-luxury-black transition-all duration-500">
                    <LucideIcon name={service.iconName} className="text-gold group-hover:text-luxury-black transition-colors duration-500" size={22} />
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gold/60 block mb-0.5">
                      Starting From
                    </span>
                    <span className="text-2xl font-display font-medium text-white group-hover:text-gold transition-colors duration-300">
                      ${service.price}
                    </span>
                  </div>
                </div>

                {/* Service Name and Category */}
                <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-medium mb-1.5 block">
                  {service.category}
                </span>
                <h3 className="text-lg font-display font-medium text-white mb-3 tracking-wide leading-snug">
                  {service.name}
                </h3>
                
                {/* Description */}
                <p className="text-xs text-gray-400 font-light leading-relaxed mb-6">
                  {service.description}
                </p>
              </div>

              {/* Bottom detail row */}
              <div className="pt-4 border-t border-white/5 flex justify-between items-center mt-auto">
                <div className="flex items-center gap-1.5 text-gray-400 text-xs font-mono">
                  <Clock className="w-3.5 h-3.5 text-gold/80" />
                  <span>{service.duration}</span>
                </div>
                
                <button
                  onClick={() => onBookService(service.id)}
                  className="px-4 py-2 bg-transparent border border-gold/30 group-hover:bg-gold group-hover:border-gold group-hover:text-luxury-black text-gold text-[10px] font-mono uppercase tracking-widest transition-all duration-300 cursor-pointer"
                >
                  Book Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
