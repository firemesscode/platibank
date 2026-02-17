import React from 'react';
import { Card } from '../types';
import { Wifi } from 'lucide-react';
import { motion } from 'framer-motion';

interface CreditCardProps {
  card: Card;
  className?: string;
}

export const CreditCardComponent: React.FC<CreditCardProps> = ({ card, className }) => {
  const getGradient = () => {
    switch (card.design_variant) {
      case 'green':
        return 'bg-[#05D15B] text-black'; // Vibrant Green
      case 'glass':
        return 'bg-white/10 backdrop-blur-2xl border border-white/10 text-white';
      case 'black':
      default:
        return 'bg-[#1C1C1E] border border-white/5 text-white';
    }
  };

  const isGreen = card.design_variant === 'green';
  const textColor = isGreen ? 'text-black' : 'text-white';
  const labelColor = isGreen ? 'text-black/60' : 'text-white/40';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      whileHover={{ y: -5 }}
      className={`relative w-full aspect-[1.586/1] rounded-[24px] p-6 sm:p-7 shadow-2xl flex flex-col justify-between overflow-hidden ${getGradient()} ${className}`}
    >
      
      {/* Subtle shine for black cards */}
      {!isGreen && <div className="absolute -top-[100%] -left-[100%] w-[300%] h-[300%] bg-gradient-to-br from-white/5 via-transparent to-transparent rotate-45 pointer-events-none" />}
      
      {/* Texture for green card */}
      {isGreen && <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>}

      <div className="relative z-10 flex justify-between items-start">
        {/* Logo Image */}
        <img 
            src="https://i.postimg.cc/SQzQFypS/plati-logo.png" 
            alt="Plati" 
            className={`h-8 w-auto ${isGreen ? 'brightness-0 contrast-200' : 'brightness-0 invert'} opacity-100`} 
        />
        <Wifi size={24} className={textColor} />
      </div>

      <div className="relative z-10 flex items-center space-x-2 my-2">
         {/* Chip */}
        <div className={`w-11 h-8 rounded-[6px] ${isGreen ? 'bg-black/10 border-black/5' : 'bg-white/10 border-white/10'} border flex items-center justify-center`}>
             <div className={`w-8 h-[1px] ${isGreen ? 'bg-black/20' : 'bg-white/20'}`}></div>
        </div>
        <Wifi className="opacity-0 w-0" />
      </div>

      <div className="relative z-10 mt-auto space-y-4">
        <div className={`font-mono text-xl sm:text-2xl tracking-widest ${textColor}`}>
          {card.card_number}
        </div>
        
        <div className="flex justify-between items-end">
          <div>
            <div className={`text-[10px] font-medium tracking-wide mb-0.5 ${labelColor}`}>Владелец</div>
            <div className={`font-semibold tracking-wide uppercase text-sm ${textColor}`}>{card.cardholder_name}</div>
          </div>
          <div className="text-right">
             <div className="flex -space-x-2 opacity-90">
                 <div className={`w-8 h-8 rounded-full ${isGreen ? 'bg-black/20' : 'bg-white/20'} backdrop-blur-md`}></div>
                 <div className={`w-8 h-8 rounded-full ${isGreen ? 'bg-black/40' : 'bg-white/40'} backdrop-blur-md`}></div>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};