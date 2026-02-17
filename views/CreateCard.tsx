import React, { useState } from 'react';
import { AppView, Card } from '../types';
import { CreditCardComponent } from '../components/CreditCard';
import { ArrowLeft, Check, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../services/supabaseService';

interface CreateCardProps {
  onBack: () => void;
  onSuccess: (newCard: Card) => void;
}

const DESIGNS = [
    { id: 'black', name: 'Plati Black', description: 'Классический темный' },
    { id: 'green', name: 'Neo Green', description: 'Яркий и заметный' },
    { id: 'glass', name: 'Glassmorphism', description: 'Прозрачный стиль' },
];

export const CreateCard: React.FC<CreateCardProps> = ({ onBack, onSuccess }) => {
  const [selectedDesign, setSelectedDesign] = useState<'black' | 'green' | 'glass'>('black');
  const [paymentSystem, setPaymentSystem] = useState('MIR');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    try {
        await new Promise(resolve => setTimeout(resolve, 1500)); // Mimic API
        const newCard = await supabaseService.createCard(selectedDesign, paymentSystem);
        onSuccess(newCard);
    } catch (e) {
        console.error(e);
        setLoading(false);
    }
  };

  // Dummy card data for preview
  const previewCard: Card = {
    id: 'preview',
    account_id: 'preview',
    card_number: '0000 0000 0000 0000',
    cardholder_name: 'ВАШЕ ИМЯ',
    expiry_date: '00/00',
    cvv: '000',
    status: 'active',
    design_variant: selectedDesign
  };

  return (
    <div className="h-full flex flex-col">
       <div className="flex items-center mb-6">
            <button onClick={onBack} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors">
                <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold ml-2">Новая карта</h1>
       </div>

       <div className="flex-1 overflow-y-auto no-scrollbar pb-20">
            {/* Design Carousel / Selection */}
            <div className="mb-10">
                <h3 className="text-lg font-medium mb-4 flex items-center"><Sparkles size={18} className="mr-2 text-plati-green"/> Выберите дизайн</h3>
                <div className="relative h-[220px] w-full flex items-center justify-center">
                   <AnimatePresence mode="wait">
                       <motion.div 
                            key={selectedDesign}
                            initial={{ opacity: 0, x: 50, rotateY: -20 }}
                            animate={{ opacity: 1, x: 0, rotateY: 0 }}
                            exit={{ opacity: 0, x: -50, rotateY: 20 }}
                            transition={{ duration: 0.3 }}
                            className="w-full max-w-[320px] absolute perspective-1000"
                       >
                           <CreditCardComponent card={previewCard} className="shadow-[0_20px_50px_rgba(0,0,0,0.5)]" />
                       </motion.div>
                   </AnimatePresence>
                </div>
                
                <div className="flex justify-center space-x-4 mt-6">
                    {DESIGNS.map(d => (
                        <button
                            key={d.id}
                            onClick={() => setSelectedDesign(d.id as any)}
                            className={`w-12 h-12 rounded-full border-2 transition-all ${selectedDesign === d.id ? 'border-plati-green scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                        >
                            <div className={`w-full h-full rounded-full ${
                                d.id === 'black' ? 'bg-[#1C1C1E]' : d.id === 'green' ? 'bg-[#05D15B]' : 'bg-white/20'
                            }`}></div>
                        </button>
                    ))}
                </div>
                <div className="text-center mt-3">
                    <div className="font-bold text-lg">{DESIGNS.find(d => d.id === selectedDesign)?.name}</div>
                    <div className="text-sm text-plati-gray">{DESIGNS.find(d => d.id === selectedDesign)?.description}</div>
                </div>
            </div>

            {/* Payment System */}
            <div className="mb-10 space-y-4">
                 <h3 className="text-lg font-medium">Платежная система</h3>
                 <div className="grid grid-cols-2 gap-3">
                     {['MIR', 'Plati Pay'].map(sys => (
                         <button
                            key={sys}
                            onClick={() => setPaymentSystem(sys)}
                            className={`h-16 rounded-2xl border flex items-center justify-center font-bold text-lg transition-all ${
                                paymentSystem === sys 
                                ? 'bg-plati-green text-black border-plati-green' 
                                : 'bg-[#1C1C1E] border-white/5 text-white hover:bg-[#2C2C2E]'
                            }`}
                         >
                            {sys}
                            {paymentSystem === sys && <Check size={20} className="ml-2" />}
                         </button>
                     ))}
                 </div>
            </div>
       </div>

       {/* Footer Action */}
       <div className="pt-4 border-t border-white/5">
            <button
                onClick={handleCreate}
                disabled={loading}
                className="w-full h-14 bg-white text-black font-bold rounded-2xl text-[15px] flex items-center justify-center hover:bg-gray-100 active:scale-[0.98] transition-all"
            >
                {loading ? <Loader2 className="animate-spin" /> : 'Оформить карту'}
            </button>
       </div>
    </div>
  );
};