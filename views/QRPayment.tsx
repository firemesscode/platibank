import React, { useState, useEffect, useRef } from 'react';
import { Account, User } from '../types';
import { supabaseService } from '../services/supabaseService';
import { ArrowLeft, Loader2, Check, X, Camera, ScanLine } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QRPaymentProps {
    userAccount: Account;
    onBack: () => void;
}

export const QRPayment: React.FC<QRPaymentProps> = ({ userAccount, onBack }) => {
    const [step, setStep] = useState<'scan' | 'amount' | 'processing' | 'success'>('scan');
    const [scannedId, setScannedId] = useState<string | null>(null);
    const [merchantName, setMerchantName] = useState<string>('');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState<string | null>(null);
    
    // Simulate camera feed
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (step === 'scan') {
            // In a real app, this would be navigator.mediaDevices.getUserMedia
            // Here we just simulate the "Looking for code" UI
        }
    }, [step]);

    // Mock Scanning Function
    const simulateScan = async () => {
        // In reality, this would be triggered by a QR library decoding a frame
        // Assuming scanned data is "PLATI|{uuid}"
        const demoMerchantId = "acc-1"; // Using the mock account ID or whatever exists
        // Try to fetch real account if possible, or fail gracefully
        
        // Let's assume we scanned a valid ID. We need to fetch the merchant name to confirm.
        // For simulation, we'll prompt the user or just use a timeout.
        
        // To make it testable without a second device, we'll add a manual input for testing, 
        // but visually it looks like a scanner.
        const mockScan = async () => {
             // Try to find a business account. In our mock data, acc-1 is checking. 
             // Let's pretend we found the ID from the MerchantQR view. 
             // NOTE: For this to work fully in demo, the user must have created a business account.
             
             // Let's parse a "test" ID for now or user can input.
             const accounts = await supabaseService.getAccounts();
             // Find an account that is NOT the current user's account if possible, else just use a dummy
             const targetId = accounts.find(a => a.id !== userAccount.id)?.id || 'acc-1'; 
             
             const name = await supabaseService.getAccountOwnerName(targetId);
             
             setScannedId(targetId);
             setMerchantName(name || "Неизвестный магазин");
             setStep('amount');
        };

        mockScan();
    };

    const handlePay = async () => {
        if (!scannedId || !amount) return;
        setStep('processing');
        
        try {
            const { success, error } = await supabaseService.transferFunds(
                userAccount.id,
                scannedId,
                parseFloat(amount),
                'Оплата по QR'
            );

            if (success) {
                setStep('success');
            } else {
                setError(error || 'Ошибка перевода');
                setStep('amount');
            }
        } catch (e) {
            setError('Ошибка сети');
            setStep('amount');
        }
    };

    if (step === 'success') {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 bg-plati-green rounded-full flex items-center justify-center text-black mb-6">
                    <Check size={48} strokeWidth={3} />
                </div>
                <h2 className="text-2xl font-bold mb-2">Оплачено!</h2>
                <p className="text-plati-gray mb-8">
                    {amount} K переведено {merchantName}
                </p>
                <button onClick={onBack} className="bg-[#1C1C1E] px-8 py-3 rounded-2xl font-medium">
                    Вернуться
                </button>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col relative">
            {step === 'scan' && (
                <>
                    {/* Header Overlay */}
                    <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-center">
                        <button onClick={onBack} className="w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center">
                            <ArrowLeft size={20} />
                        </button>
                        <div className="text-sm font-medium bg-black/40 backdrop-blur-md px-3 py-1 rounded-full">
                            Сканирование
                        </div>
                        <div className="w-10" />
                    </div>

                    {/* Camera Simulation Area */}
                    <div className="flex-1 bg-black relative flex flex-col items-center justify-center overflow-hidden">
                        {/* Background simulating camera feed (just noise/gradient here) */}
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black opacity-50" />
                        
                        {/* Viewfinder */}
                        <div className="relative w-64 h-64 border-2 border-plati-green/50 rounded-3xl z-10 flex items-center justify-center">
                            {/* Scanning line animation */}
                            <motion.div 
                                animate={{ top: ['10%', '90%', '10%'] }}
                                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                className="absolute left-4 right-4 h-0.5 bg-plati-green shadow-[0_0_10px_rgba(5,209,91,0.8)]"
                            />
                            {/* Corners */}
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-plati-green rounded-tl-xl -mt-1 -ml-1" />
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-plati-green rounded-tr-xl -mt-1 -mr-1" />
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-plati-green rounded-bl-xl -mb-1 -ml-1" />
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-plati-green rounded-br-xl -mb-1 -mr-1" />
                        </div>

                        <p className="mt-8 text-white/70 text-sm relative z-10">
                            Наведите камеру на QR-код
                        </p>
                        
                        {/* Simulation Button (Since we can't use real camera easily in this env) */}
                        <button 
                            onClick={simulateScan}
                            className="absolute bottom-10 bg-white/10 hover:bg-white/20 backdrop-blur text-white px-6 py-3 rounded-full text-sm font-medium transition-colors z-20"
                        >
                            [Симуляция сканирования]
                        </button>
                    </div>
                </>
            )}

            {step === 'amount' && (
                <div className="h-full flex flex-col bg-black p-4">
                    <button onClick={() => setStep('scan')} className="w-10 h-10 mb-4 flex items-center justify-center">
                        <X size={24} />
                    </button>
                    
                    <div className="flex-1 flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-[#1C1C1E] rounded-full flex items-center justify-center mb-4">
                            <span className="text-2xl font-bold">{merchantName.charAt(0)}</span>
                        </div>
                        <h2 className="text-lg text-[#8E8E93] mb-1">Получатель</h2>
                        <div className="text-xl font-bold mb-10">{merchantName}</div>

                        <div className="flex items-baseline space-x-2 mb-12">
                            <input 
                                autoFocus
                                type="number" 
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0"
                                className="bg-transparent text-6xl font-bold text-center w-full max-w-[200px] outline-none placeholder:text-[#2C2C2E]"
                            />
                            <span className="text-4xl text-[#8E8E93]">K</span>
                        </div>

                        {error && <div className="text-red-500 mb-4">{error}</div>}
                    </div>

                    <button 
                        onClick={handlePay}
                        disabled={!amount}
                        className={`w-full h-16 rounded-2xl font-bold text-lg mb-safe transition-colors ${amount ? 'bg-plati-green text-black' : 'bg-[#1C1C1E] text-white/20'}`}
                    >
                        Оплатить
                    </button>
                </div>
            )}

            {step === 'processing' && (
                <div className="h-full flex items-center justify-center bg-black">
                    <Loader2 className="animate-spin text-plati-green" size={48} />
                </div>
            )}
        </div>
    );
};