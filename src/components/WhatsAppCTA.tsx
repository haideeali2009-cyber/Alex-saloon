import React from 'react';
import { motion } from 'motion/react';
import { MessageSquare } from 'lucide-react';

export const WhatsAppCTA: React.FC = () => {
  const phoneNumber = '1234567890'; // Mock/Standard support number
  const message = encodeURIComponent("Hello Alex Saloon! I'd like to inquire about booking a VIP signature grooming session.");
  const url = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 3, duration: 0.5 }}
      className="fixed bottom-6 left-6 z-40 w-11 h-11 bg-gold hover:bg-gold/90 text-luxury-black flex items-center justify-center shadow-2xl focus:outline-none cursor-pointer group"
      aria-label="Book via WhatsApp"
      style={{ borderRadius: '0px' }}
    >
      {/* Absolute pulsing gold aura glow to look extremely luxurious */}
      <span className="absolute inset-0 rounded-none border border-gold/50 animate-ping opacity-40 pointer-events-none" />
      <span className="absolute inset-[-4px] rounded-none border border-gold/20 animate-pulse pointer-events-none" />

      {/* Message Square Icon */}
      <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
    </motion.a>
  );
};
