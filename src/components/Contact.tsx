import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Phone, Mail, MapPin, Clock, Send, Check } from 'lucide-react';

export const Contact: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const socialLinks = [
    { name: 'Instagram', url: '#', handle: '@alexsaloon_official' },
    { name: 'Facebook', url: '#', handle: 'facebook.com/alexsaloon' },
    { name: 'WhatsApp', url: 'https://wa.me/1234567890', handle: '+1 (555) 019-2834' }
  ];

  return (
    <section id="contact" className="py-24 bg-luxury-gray relative overflow-hidden border-t border-b border-gold/10">
      
      {/* Decorative lines & background sparkles */}
      <div className="absolute top-0 bottom-0 left-12 w-[1px] bg-gold/5 hidden xl:block" />
      <div className="absolute top-0 bottom-0 right-12 w-[1px] bg-gold/5 hidden xl:block" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          
          {/* Left Column: Contact info & Socials */}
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
                Location & Hours
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-3xl md:text-5xl font-display font-medium text-white tracking-tight mb-8"
            >
              Connect with <span className="italic font-light text-gold">The Lounge</span>
            </motion.h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
              
              {/* Telephone card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="p-5 bg-luxury-black border border-gold/10 flex gap-4"
              >
                <div className="w-10 h-10 bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                  <Phone className="w-4.5 h-4.5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-gold">Reservations</h4>
                  <p className="text-sm font-semibold text-white mt-1">+1 (555) 019-2834</p>
                  <span className="text-[10px] text-gray-500 block mt-0.5">Concierge Desk</span>
                </div>
              </motion.div>

              {/* Email card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="p-5 bg-luxury-black border border-gold/10 flex gap-4"
              >
                <div className="w-10 h-10 bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                  <Mail className="w-4.5 h-4.5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-gold">Inquiries</h4>
                  <p className="text-sm font-semibold text-white mt-1">lounge@alexsaloon.com</p>
                  <span className="text-[10px] text-gray-500 block mt-0.5">Corporate & General</span>
                </div>
              </motion.div>

              {/* Address card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="p-5 bg-luxury-black border border-gold/10 flex gap-4 sm:col-span-2"
              >
                <div className="w-10 h-10 bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-4.5 h-4.5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-gold">The Sanctuary</h4>
                  <p className="text-sm font-semibold text-white mt-1">745 Fifth Avenue, Penthouse B, New York, NY 10151</p>
                  <span className="text-[10px] text-gray-500 block mt-0.5">Valet Parking Available</span>
                </div>
              </motion.div>

              {/* Operating Hours card */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="p-5 bg-luxury-black border border-gold/10 flex gap-4 sm:col-span-2"
              >
                <div className="w-10 h-10 bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                  <Clock className="w-4.5 h-4.5 text-gold" />
                </div>
                <div className="w-full">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-gold mb-2">Operational Hours</h4>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-xs text-gray-300">
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span>Mon - Fri</span>
                      <span className="font-semibold text-white">9:00 AM - 9:00 PM</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span>Saturday</span>
                      <span className="font-semibold text-white">10:00 AM - 8:00 PM</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span>Sunday</span>
                      <span className="font-semibold text-white">11:00 AM - 6:00 PM</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span>Holidays</span>
                      <span className="text-gold font-medium font-mono uppercase">Lounge Closed</span>
                    </div>
                  </div>
                </div>
              </motion.div>

            </div>

            {/* Newsletter Sign up inside Contact as custom elite micro interaction */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="p-6 bg-gradient-to-r from-gold/10 to-transparent border border-gold/25"
            >
              <h4 className="text-sm font-display font-semibold text-white tracking-widest uppercase mb-2">Join The Private Ledger</h4>
              <p className="text-xs text-gray-400 font-light mb-4 leading-relaxed">Subscribe to receive exclusive invitations to private styling evenings, priority booking slots, and elite grooming literature.</p>
              
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Imperial Email"
                  className="bg-luxury-black/80 border border-white/10 px-4 py-3 text-xs font-light text-white placeholder-gray-500 focus:outline-none focus:border-gold w-full transition-colors rounded-none"
                  required
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-gold hover:bg-gold/90 text-luxury-black font-semibold text-xs uppercase tracking-widest transition-all duration-300 shrink-0 cursor-pointer flex justify-center items-center gap-2"
                >
                  {subscribed ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Inquire</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>

          </div>

          {/* Right Column: High-End Custom Dark Styled Maps Placeholder */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-[400px] sm:h-[520px] relative border border-gold/25 shadow-2xl overflow-hidden bg-luxury-black group"
          >
            {/* Custom high-fidelity styled dark vector layout map to avoid flat grey design */}
            <div className="absolute inset-0 bg-[#121212] select-none pointer-events-none opacity-90 transition-opacity duration-500 group-hover:opacity-100 flex flex-col justify-center items-center">
              
              {/* Fake abstract visual grid lines */}
              <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
              
              {/* Fake Water bodies */}
              <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-[#1b222c] border-l border-white/5 opacity-50 rounded-bl-full" />
              <div className="absolute bottom-0 left-0 w-1/4 h-1/3 bg-[#1b222c] opacity-50 rounded-tr-full" />
              
              {/* Fake Roads (Abstract vectors in gold/gray) */}
              <div className="absolute top-[20%] left-0 right-0 h-[2px] bg-white/5" />
              <div className="absolute top-[40%] left-0 right-0 h-[4px] bg-gold/5" />
              <div className="absolute top-[75%] left-0 right-0 h-[2px] bg-white/5" />
              <div className="absolute left-[30%] top-0 bottom-0 w-[2px] bg-white/5" />
              <div className="absolute left-[55%] top-0 bottom-0 w-[4px] bg-gold/5" />
              <div className="absolute left-[80%] top-0 bottom-0 w-[2px] bg-white/5" />
              <div className="absolute left-[15%] top-0 bottom-0 w-[1px] bg-white/5" />
              
              {/* Fake diagonal Avenue */}
              <div className="absolute top-0 left-0 w-[600px] h-[3px] bg-gold/10 rotate-[22deg] origin-top-left" />
              <div className="absolute bottom-0 right-0 w-[400px] h-[1.5px] bg-white/5 rotate-[-45deg]" />

              {/* Central Map Locator Point (The active Pin) */}
              <div className="relative z-10 flex flex-col items-center">
                
                {/* Multi ring pulse effect */}
                <span className="relative flex h-14 w-14 items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold/30 opacity-75"></span>
                  <span className="animate-pulse absolute inline-flex h-10 w-10 rounded-full bg-gold/20"></span>
                  <div className="relative inline-flex rounded-full h-8 w-8 bg-luxury-black border border-gold flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-gold" />
                  </div>
                </span>

                {/* Pin hover bubble */}
                <div className="mt-4 p-4 bg-luxury-black/95 border border-gold/30 shadow-[0_10px_35px_rgba(0,0,0,0.8)] max-w-xs text-center backdrop-blur-sm">
                  <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-gold font-bold">The Penthouse</span>
                  <h4 className="text-sm font-display font-semibold text-white tracking-widest mt-1">ALEX SALOON</h4>
                  <p className="text-[10px] text-gray-400 font-light mt-1">745 Fifth Avenue, New York</p>
                  <a
                    href="https://maps.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[9px] font-mono text-gold uppercase tracking-widest hover:underline mt-2 inline-block"
                  >
                    Get Directions →
                  </a>
                </div>

              </div>

            </div>

            {/* Custom gold corner decors on the map frame */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-gold pointer-events-none" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-gold pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-gold pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-gold pointer-events-none" />
          </motion.div>

        </div>
      </div>
    </section>
  );
};
