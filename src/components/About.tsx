import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Shield, Award, Sparkle, Trophy } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-24 bg-luxury-gray relative overflow-hidden border-t border-b border-gold/10">
      
      {/* Decorative vertical lines */}
      <div className="absolute top-0 bottom-0 left-12 w-[1px] bg-gold/5 hidden xl:block" />
      <div className="absolute top-0 bottom-0 right-12 w-[1px] bg-gold/5 hidden xl:block" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Image with Luxury Framing */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* The main gold decorative back-glow */}
            <div className="absolute -inset-2 bg-gradient-to-r from-gold/20 via-transparent to-gold/5 blur-xl rounded-none pointer-events-none" />
            
            {/* Elegant double border frame */}
            <div className="absolute inset-2 border border-gold/30 translate-x-4 translate-y-4 pointer-events-none z-0" />
            
            {/* Main Luxury Image */}
            <div className="relative z-10 overflow-hidden border border-gold/20 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=1200"
                alt="Alex Saloon Master Barber Sculpting"
                className="w-full h-[350px] sm:h-[480px] object-cover hover:scale-105 transition-transform duration-700 brightness-90"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Floating Stats / Quality Overlays */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute -bottom-6 -left-6 md:left-6 z-20 bg-luxury-black border border-gold/30 p-5 md:p-6 shadow-[0_15px_40px_rgba(0,0,0,0.5)]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gold/10 border border-gold/30 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-gold" />
                </div>
                <div>
                  <h4 className="text-xl font-display font-semibold text-white">#1 Rated</h4>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-gold mt-0.5">Luxury Salon of the Year</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="absolute -top-6 -right-6 z-20 bg-luxury-black border border-gold/30 p-4 shadow-[0_15px_40px_rgba(0,0,0,0.5)] hidden sm:block"
            >
              <div className="text-center">
                <span className="text-2xl font-display font-medium text-gold text-gold-glow block">Est. 2016</span>
                <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400">A Decade of Excellence</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Premium Storytelling Text */}
          <div className="flex flex-col justify-center">
            
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 mb-3"
            >
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="text-[11px] font-mono tracking-[0.4em] text-gold uppercase">
                The Heritage & Creed
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight mb-6"
            >
              A Masterclass in <br />
              <span className="italic font-light text-gold">Elite Male Grooming</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-sm text-gray-300 font-light leading-relaxed mb-6 tracking-wide"
            >
              Founded in 2016, Alex Saloon has grown to become the defining destination for men who demand uncompromising precision. We do not believe in mass-market speed. Every cut is an architectural project, sculpted with meticulous dedication to match your face structure and hair texture.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-sm text-gray-400 font-light leading-relaxed mb-8"
            >
              Our styling lounge marries dark matte textures with warm custom golden illumination, providing an acoustic sanctuary. Sip single-origin espresso or private label scotch while our certified master stylists craft your signature aesthetic with autoclave-sterilized gold-plated cutlery.
            </motion.p>

            {/* Checklist of value propositions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Award className="w-3.5 h-3.5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-white font-medium">Certified Barbers</h4>
                  <p className="text-[11px] text-gray-400 font-light mt-0.5">Master artisans continuous in global styling methods.</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Shield className="w-3.5 h-3.5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-white font-medium">100% Autoclave Hygiene</h4>
                  <p className="text-[11px] text-gray-400 font-light mt-0.5">All instruments are sterilized via medical-grade steam.</p>
                </div>
              </motion.div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
