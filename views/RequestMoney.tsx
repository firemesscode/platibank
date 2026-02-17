import React, { useState } from 'react';
import { Account } from '../types';
import { ArrowLeft, Share2, Copy } from 'lucide-react';
import { motion } from 'framer-motion';

interface RequestMoneyProps {
    userAccount: Account;
    onBack: () => void;
}

export const RequestMoney: React.FC<RequestMoneyProps> = ({ userAccount, onBack }) => {
    const [amount, setAmount] = useState('');
    
    // Generate data for QR: "PLATI_REQ|{accountId}|{amount}"
    const qrData = amount 
        ? `PLATI_REQ|${userAccount.id}|${amount}` 
        : `PLATI_REQ|${userAccount.id}`;
        
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}&bgcolor=1C1C1E&color=ffffff&margin=10`;

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold ml-2">Запросить</h1>
            </div>

            <div className="flex-1 flex flex-col items-center">
                <div className="mb-8 w-full max-w-[300px]">
                    <div className="flex items-baseline justify-center space-x-2 mb-2">
                        <input 
                            autoFocus
                            type="number" 
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0"
                            className="bg-transparent text-5xl font-bold text-center w-full outline-none placeholder:text-[#2C2C2E] caret-plati-green"
                        />
                        <span className="text-3xl text-[#8E8E93]">K</span>
                    </div>
                    <div className="text-center text-sm text-[#636366]">
                        {amount ? 'Фиксированная сумма' : 'Любая сумма'}
                    </div>
                </div>

                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-[#1C1C1E] p-6 rounded-[32px] border border-white/5 shadow-2xl flex flex-col items-center"
                >
                    <div className="bg-white rounded-2xl p-2 mb-4">
                         <img src={qrImageUrl} alt="QR" className="w-56 h-56 rounded-xl mix-blend-screen bg-black" />
                    </div>
                    <p className="text-center text-sm text-[#8E8E93] max-w-[220px]">
                        Покажите этот код плательщику или отправьте ссылку
                    </p>
                </motion.div>

                <div className="flex space-x-4 mt-8 w-full max-w-[320px]">
                    <button className="flex-1 bg-[#1C1C1E] h-14 rounded-2xl flex items-center justify-center text-white font-medium hover:bg-[#2C2C2E] transition-colors">
                        <Share2 size={20} className="mr-2" />
                        Поделиться
                    </button>
                    <button className="flex-1 bg-[#1C1C1E] h-14 rounded-2xl flex items-center justify-center text-white font-medium hover:bg-[#2C2C2E] transition-colors">
                        <Copy size={20} className="mr-2" />
                        Копировать
                    </button>
                </div>
            </div>
        </div>
    );
};