import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2, ChevronRight, Briefcase, User as UserIcon } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

type AuthView = 'LANDING' | 'LOGIN' | 'REGISTER';

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [view, setView] = useState<AuthView>('LANDING');
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isBusiness, setIsBusiness] = useState(false); // Business account toggle
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user, error } = await supabaseService.signIn(email, password);
      if (error) throw new Error(error);
      if (user) onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user, error } = await supabaseService.signUp(email, password, fullName, phone, isBusiness);
      if (error) throw new Error(error);
      if (user) onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  // Back handler
  const goBack = () => {
    setError(null);
    setView('LANDING');
  };

  // Dynamic colors based on business selection
  const accentColor = isBusiness ? 'bg-[#FFD700]' : 'bg-plati-green'; // Gold for business, Green for personal
  const accentHover = isBusiness ? 'hover:bg-[#E5C100]' : 'hover:bg-[#04b850]';
  const textColor = isBusiness ? 'text-black' : 'text-black';

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden flex flex-col font-sans selection:bg-plati-green selection:text-black">
      
      {/* Background Gradient Spot */}
      <motion.div 
        animate={{ 
            background: isBusiness 
            ? 'radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, rgba(0,0,0,0) 70%)' 
            : 'radial-gradient(circle, rgba(5, 209, 91, 0.15) 0%, rgba(0,0,0,0) 70%)'
        }}
        className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none transition-colors duration-700" 
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col p-6 md:p-8 max-w-md mx-auto w-full h-full justify-between relative z-10">
        
        {/* Header / Top Content */}
        <div className="flex flex-col items-start pt-8">
            {/* Logo */}
            <motion.div 
                layoutId="logo"
                className="mb-12"
            >
                <img 
                    src="https://i.postimg.cc/SQzQFypS/plati-logo.png" 
                    alt="Plati" 
                    className="w-12 h-12 object-contain" 
                />
            </motion.div>

            {/* Typography */}
            <AnimatePresence mode="wait">
                {view === 'LANDING' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <h1 className="text-5xl md:text-6xl font-normal leading-[1.1] tracking-tight text-white">
                            Банкинг<br />
                            <span className="text-[#636366]">нового</span><br />
                            поколения
                        </h1>
                        <p className="mt-6 text-[#8E8E93] text-lg font-light max-w-[280px]">
                            Управляйте финансами с помощью искусственного интеллекта.
                        </p>
                    </motion.div>
                )}
                
                {view !== 'LANDING' && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full"
                    >
                         <button 
                            onClick={goBack} 
                            className="flex items-center text-[#8E8E93] hover:text-white transition-colors mb-6 group"
                        >
                            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                            Назад
                        </button>
                        <h2 className="text-3xl font-bold mb-2">
                            {view === 'LOGIN' ? 'С возвращением' : (isBusiness ? 'Plati Бизнес' : 'Создать аккаунт')}
                        </h2>
                        <p className="text-[#636366] text-sm">
                            {view === 'LOGIN' ? 'Введите данные для входа' : (isBusiness ? 'Инструменты для роста вашего дела' : 'Заполните анкету для доступа')}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {/* Bottom / Form Content */}
        <div className="w-full pb-8">
            <AnimatePresence mode="wait">
                {view === 'LANDING' ? (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        transition={{ delay: 0.1, duration: 0.4 }}
                        className="space-y-3"
                    >
                        <button 
                            onClick={() => setView('LOGIN')}
                            className="w-full bg-[#1C1C1E] hover:bg-[#2C2C2E] text-white h-14 rounded-2xl font-medium text-[15px] transition-all active:scale-[0.98] flex items-center justify-center"
                        >
                            Войти
                        </button>
                        <button 
                            onClick={() => setView('REGISTER')}
                            className="w-full bg-plati-green hover:bg-[#04b850] text-black h-14 rounded-2xl font-semibold text-[15px] transition-all active:scale-[0.98] flex items-center justify-center shadow-[0_0_20px_rgba(5,209,91,0.15)]"
                        >
                            Стать клиентом
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4 pt-4"
                    >
                        <form onSubmit={view === 'LOGIN' ? handleLogin : handleRegister} className="space-y-4">
                            
                            {view === 'REGISTER' && (
                                <div className="bg-[#1C1C1E] p-1 rounded-xl flex mb-6 relative">
                                    <div 
                                        className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#2C2C2E] rounded-[8px] shadow-sm transition-all duration-300 ease-spring ${isBusiness ? 'translate-x-[calc(100%+4px)]' : 'left-1'}`}
                                    />
                                    <button 
                                        type="button"
                                        onClick={() => setIsBusiness(false)}
                                        className={`flex-1 flex items-center justify-center h-9 text-sm font-medium z-10 transition-colors ${!isBusiness ? 'text-white' : 'text-[#8E8E93]'}`}
                                    >
                                        <UserIcon size={14} className="mr-2" />
                                        Личный
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setIsBusiness(true)}
                                        className={`flex-1 flex items-center justify-center h-9 text-sm font-medium z-10 transition-colors ${isBusiness ? 'text-white' : 'text-[#8E8E93]'}`}
                                    >
                                        <Briefcase size={14} className="mr-2" />
                                        Бизнес
                                    </button>
                                </div>
                            )}

                            {view === 'REGISTER' && (
                                <>
                                    <div className="space-y-1">
                                        <input
                                            type="text"
                                            placeholder={isBusiness ? "Название организации / ИП" : "Имя Фамилия"}
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className={`w-full bg-[#1C1C1E] border border-transparent text-white rounded-xl h-14 px-4 outline-none transition-all placeholder:text-[#636366] focus:border-[1px] ${isBusiness ? 'focus:border-[#FFD700]/50' : 'focus:border-plati-green/50'}`}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <input
                                            type="tel"
                                            placeholder="Номер телефона (+7...)"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className={`w-full bg-[#1C1C1E] border border-transparent text-white rounded-xl h-14 px-4 outline-none transition-all placeholder:text-[#636366] focus:border-[1px] ${isBusiness ? 'focus:border-[#FFD700]/50' : 'focus:border-plati-green/50'}`}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            <div className="space-y-1">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={`w-full bg-[#1C1C1E] border border-transparent text-white rounded-xl h-14 px-4 outline-none transition-all placeholder:text-[#636366] focus:border-[1px] ${isBusiness ? 'focus:border-[#FFD700]/50' : 'focus:border-plati-green/50'}`}
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <input
                                    type="password"
                                    placeholder="Пароль"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={`w-full bg-[#1C1C1E] border border-transparent text-white rounded-xl h-14 px-4 outline-none transition-all placeholder:text-[#636366] focus:border-[1px] ${isBusiness ? 'focus:border-[#FFD700]/50' : 'focus:border-plati-green/50'}`}
                                    required
                                />
                            </div>

                            {view === 'REGISTER' && (
                                <div className="text-[11px] text-[#636366] px-2 leading-tight">
                                    {isBusiness 
                                        ? "Открывая бизнес-счет, вы соглашаетесь с условиями обслуживания юридических лиц."
                                        : "Нажимая кнопку, вы соглашаетесь с условиями обработки персональных данных и договором оферты."
                                    }
                                </div>
                            )}

                            {error && (
                                <div className="text-red-400 text-sm px-1 py-2">{error}</div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full ${accentColor} ${accentHover} ${textColor} h-14 rounded-2xl font-bold text-[15px] transition-all active:scale-[0.98] flex items-center justify-center mt-6 shadow-lg`}
                            >
                                {loading ? <Loader2 className="animate-spin" /> : (
                                    <span className="flex items-center">
                                        {view === 'REGISTER' ? (isBusiness ? 'Открыть счет для бизнеса' : 'Зарегистрироваться') : 'Войти'} 
                                        <ChevronRight size={18} className="ml-1 opacity-60" />
                                    </span>
                                )}
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </div>
    </div>
  );
};