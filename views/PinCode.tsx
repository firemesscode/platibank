import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, Lock, Loader2 } from 'lucide-react';
import { supabaseService } from '../services/supabaseService';

interface PinCodeProps {
  mode: 'setup' | 'verify';
  onSuccess: () => void;
  // If verifying, we can optionally pass the expected PIN if we have it locally, 
  // otherwise we verify against what we know is in the user profile context
  existingPin?: string | null; 
}

export const PinCode: React.FC<PinCodeProps> = ({ mode, onSuccess, existingPin }) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter'); // for setup mode
  const [error, setError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(false);
        setPin('');
        if (mode === 'setup' && step === 'confirm') setConfirmPin('');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [error, mode, step]);

  const handlePress = (num: string) => {
    if (error || isSaving) return;
    
    if (mode === 'verify') {
      if (pin.length < 5) {
        const newPin = pin + num;
        setPin(newPin);
        if (newPin.length === 5) {
          verifyPin(newPin);
        }
      }
    } else {
      // Setup
      if (step === 'enter') {
        if (pin.length < 5) {
          const newPin = pin + num;
          setPin(newPin);
          if (newPin.length === 5) {
            setTimeout(() => setStep('confirm'), 300);
          }
        }
      } else {
        if (confirmPin.length < 5) {
          const newConfirm = confirmPin + num;
          setConfirmPin(newConfirm);
          if (newConfirm.length === 5) {
            validateSetup(newConfirm);
          }
        }
      }
    }
  };

  const verifyPin = (inputPin: string) => {
    if (inputPin === existingPin) {
      onSuccess();
    } else {
      setError(true);
    }
  };

  const validateSetup = async (inputConfirm: string) => {
    if (pin === inputConfirm) {
      setIsSaving(true);
      try {
          const success = await supabaseService.setUserPin(pin);
          if (success) {
            onSuccess();
          } else {
             alert('Ошибка сохранения PIN-кода');
             setStep('enter');
             setPin('');
             setConfirmPin('');
          }
      } catch (e) {
          console.error(e);
      } finally {
          setIsSaving(false);
      }
    } else {
      setError(true);
      setStep('enter'); // Restart
    }
  };

  const handleDelete = () => {
    if (isSaving) return;
    if (mode === 'verify' || step === 'enter') {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  const getTitle = () => {
    if (mode === 'verify') return 'Код доступа';
    if (step === 'enter') return 'Создайте код доступа';
    return 'Повторите код доступа';
  };

  const activePin = (mode === 'verify' || step === 'enter') ? pin : confirmPin;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm flex flex-col items-center">
        
        <div className="mb-8 flex flex-col items-center">
            <div className="mb-6 w-12 h-12 bg-[#1C1C1E] rounded-2xl flex items-center justify-center text-plati-green">
                {isSaving ? <Loader2 className="animate-spin" size={24} /> : <Lock size={24} />}
            </div>
            <h2 className="text-xl font-medium mb-2">{getTitle()}</h2>
        </div>

        {/* Dots */}
        <div className="flex space-x-4 mb-16 h-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{
                scale: activePin.length > i ? 1.2 : 1,
                backgroundColor: error ? '#EF4444' : activePin.length > i ? '#05D15B' : '#2C2C2E'
              }}
              className="w-3.5 h-3.5 rounded-full"
            />
          ))}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-x-6 gap-y-4 w-full px-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handlePress(num.toString())}
              className="w-full aspect-square rounded-full text-3xl font-light hover:bg-white/10 active:bg-white/20 transition-colors flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div /> {/* Spacer */}
          <button
              onClick={() => handlePress('0')}
              className="w-full aspect-square rounded-full text-3xl font-light hover:bg-white/10 active:bg-white/20 transition-colors flex items-center justify-center"
            >
              0
            </button>
          <button
            onClick={handleDelete}
            className="w-full aspect-square rounded-full flex items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors text-white/50"
          >
            <Delete size={28} />
          </button>
        </div>
      </div>
    </div>
  );
};