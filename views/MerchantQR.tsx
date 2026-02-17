import React from 'react';
import { Account, User } from '../types';
import { ArrowLeft, Download, Share2, Award, Hexagon } from 'lucide-react';
import { motion } from 'framer-motion';

interface MerchantQRProps {
    user: User;
    account: Account;
    onBack: () => void;
}

export const MerchantQR: React.FC<MerchantQRProps> = ({ user, account, onBack }) => {
    // Generate QR Code URL using a reliable public API for the image
    // Data format: "PLATI|{account_id}"
    const qrData = `PLATI|${account.id}`;
    // Using a gold-ish color for the QR code itself to match the theme
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(qrData)}&bgcolor=1C1C1E&color=E5C100&margin=2`;

    return (
        <div className="h-full flex flex-col items-center relative z-10">
            {/* Nav */}
            <div className="w-full flex items-center justify-between mb-6">
                <button onClick={onBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div className="font-bold">QR для бизнеса</div>
                <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <Share2 size={24} />
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center w-full perspective-1000">
                
                {/* The Plaque / Stand */}
                <motion.div 
                    initial={{ rotateX: 20, y: 50, opacity: 0 }}
                    animate={{ rotateX: 10, y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative w-full max-w-[340px] aspect-[1/1.4] bg-gradient-to-br from-[#1C1C1E] to-black rounded-[20px] border-[6px] border-[#FFD700] shadow-[0_20px_60px_-15px_rgba(255,215,0,0.3)] flex flex-col items-center text-center overflow-hidden"
                >
                    {/* Glassy Overlay / Shine */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none z-10" />
                    
                    {/* Top Section */}
                    <div className="w-full bg-[#FFD700] h-24 flex flex-col items-center justify-center relative">
                        <div className="absolute bottom-[-1px] left-0 right-0 h-8 bg-gradient-to-t from-black/20 to-transparent" />
                        <img src="https://i.postimg.cc/SQzQFypS/plati-logo.png" alt="Plati" className="w-10 h-10 object-contain brightness-0 invert-0 opacity-80 mb-1" />
                        <div className="text-black font-extrabold tracking-widest text-xs uppercase">Plati Business</div>
                    </div>

                    {/* Middle Section (Content) */}
                    <div className="flex-1 w-full p-8 flex flex-col items-center justify-center bg-[#121212] relative">
                         {/* Golden Frame around QR */}
                         <div className="p-1 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#B8860B] shadow-lg mb-4">
                            <div className="bg-[#1C1C1E] p-3 rounded-lg">
                                <img 
                                    src={qrImageUrl} 
                                    alt="Merchant QR" 
                                    className="w-48 h-48 rounded-md mix-blend-screen"
                                />
                            </div>
                         </div>

                         <h2 className="text-xl font-bold text-white mb-1">
                            {user.full_name}
                         </h2>
                         <div className="flex items-center space-x-2 text-[#8E8E93] text-xs">
                             <Hexagon size={12} className="text-[#FFD700] fill-[#FFD700]" />
                             <span>Официальный партнёр</span>
                         </div>
                    </div>

                    {/* Bottom Section */}
                    <div className="w-full py-4 bg-[#1C1C1E] border-t border-white/5 flex items-center justify-center">
                         <span className="text-[10px] text-[#8E8E93] uppercase tracking-[0.2em]">Scan to Pay</span>
                    </div>

                </motion.div>

                {/* Stand Legs Simulation (Visual trick) */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="w-[80%] h-4 bg-black/50 blur-xl rounded-[100%] mt-[-10px] z-0"
                />

                <div className="mt-10 flex flex-col items-center space-y-4">
                    <button className="flex items-center space-x-2 bg-[#FFD700] text-black px-8 py-3 rounded-2xl font-bold hover:bg-[#E5C100] transition-colors shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                        <Download size={18} />
                        <span>Скачать для печати (PDF)</span>
                    </button>
                    <p className="text-xs text-[#636366] max-w-xs text-center">
                        Распечатайте и разместите этот код на видном месте.
                    </p>
                </div>
            </div>
        </div>
    );
};