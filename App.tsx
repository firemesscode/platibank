import React, { useEffect, useState, useRef } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { Auth } from './views/Auth';
import { PinCode } from './views/PinCode';
import { CreateCard } from './views/CreateCard';
import { MerchantQR } from './views/MerchantQR';
import { QRPayment } from './views/QRPayment';
import { SendMoney } from './views/SendMoney';
import { RequestMoney } from './views/RequestMoney';
import { CreditCardComponent } from './components/CreditCard';
import { AppView, Account, Card, Transaction, User } from './types';
import { supabaseService } from './services/supabaseService';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Briefcase, Award, Loader2 } from 'lucide-react';

const LoadingScreen = () => (
  <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
    <div className="flex flex-col items-center">
      <div className="text-5xl font-extrabold tracking-tighter text-white mb-6">PLATI</div>
      <div className="w-12 h-12 border-4 border-plati-green border-t-transparent rounded-full animate-spin"></div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Auth/Security State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPinVerified, setIsPinVerified] = useState(false);
  
  // UI State
  const [isUploading, setIsUploading] = useState(false);

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Function to load all data
  const loadData = async () => {
    try {
      const [userData, accountData, cardData, txData] = await Promise.all([
        supabaseService.getUser(),
        supabaseService.getAccounts(),
        supabaseService.getCards(),
        supabaseService.getTransactions()
      ]);

      setUser(userData);
      setAccounts(accountData);
      setCards(cardData);
      setTransactions(txData);
      
      return !!userData;
    } catch (e) {
      console.error("Error loading data", e);
      return false;
    }
  };

  useEffect(() => {
    const init = async () => {
      const startTime = Date.now();
      const hasUser = await loadData();
      
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, 1000 - elapsedTime);
      
      setTimeout(() => {
        setLoading(false);
        if (hasUser) {
           setIsAuthenticated(true);
        }
      }, remainingTime);
    };

    init();
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setIsAuthenticated(true);
    loadData();
  };

  const handleLogout = async () => {
    await supabaseService.signOut();
    setUser(null);
    setIsAuthenticated(false);
    setIsPinVerified(false);
  };

  const handlePinSuccess = () => {
    setIsPinVerified(true);
    loadData();
  };

  const handleCardCreated = (newCard: Card) => {
      setCards([...cards, newCard]);
      setCurrentView(AppView.CARDS);
  };

  const handleAvatarClick = () => {
      if (!isUploading) {
        fileInputRef.current?.click();
      }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && user) {
          setIsUploading(true);
          try {
              const publicUrl = await supabaseService.updateUserAvatar(file);
              if (publicUrl) {
                  setUser({ ...user, avatar_url: publicUrl });
              } else {
                  alert('Ошибка загрузки изображения');
              }
          } catch (e) {
              console.error(e);
              alert('Ошибка загрузки');
          } finally {
              setIsUploading(false);
          }
      }
  };

  if (loading) return <LoadingScreen />;

  // 1. Authentication Check
  if (!isAuthenticated || !user) {
      return <Auth onLogin={handleLogin} />;
  }

  // 2. PIN Code Check
  if (!isPinVerified) {
      const hasPin = !!user.app_pin;
      return (
          <PinCode 
            mode={hasPin ? 'verify' : 'setup'} 
            existingPin={user.app_pin}
            onSuccess={handlePinSuccess} 
          />
      );
  }

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
      
      case AppView.MERCHANT_QR:
         if (!user.is_business || accounts.length === 0) return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
         return <MerchantQR user={user} account={accounts[0]} onBack={() => setCurrentView(AppView.DASHBOARD)} />;

      case AppView.SCAN_QR:
         if (accounts.length === 0) return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
         return <QRPayment userAccount={accounts[0]} onBack={() => {
             loadData(); // Refresh balance after payment
             setCurrentView(AppView.DASHBOARD);
         }} />;
      
      case AppView.SEND_MONEY:
          if (accounts.length === 0) return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
          return <SendMoney userAccount={accounts[0]} onBack={() => {
              loadData(); // Refresh balance
              setCurrentView(AppView.DASHBOARD);
          }} />;

      case AppView.REQUEST_MONEY:
          if (accounts.length === 0) return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
          return <RequestMoney userAccount={accounts[0]} onBack={() => setCurrentView(AppView.DASHBOARD)} />;

      case AppView.CREATE_CARD:
          return <CreateCard onBack={() => setCurrentView(AppView.CARDS)} onSuccess={handleCardCreated} />;

      case AppView.CARDS:
        return (
          <div className="space-y-8">
             <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">{user.is_business ? 'Карты компании' : 'Карты'}</h2>
                <button 
                    onClick={() => setCurrentView(AppView.CREATE_CARD)}
                    className={`w-10 h-10 rounded-full bg-[#1C1C1E] flex items-center justify-center text-xl font-bold hover:bg-[#2C2C2E] transition-colors ${user.is_business ? 'text-[#FFD700]' : 'text-plati-green'}`}
                >
                    +
                </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {cards.map(card => (
                   <CreditCardComponent key={card.id} card={card} />
                ))}
                
                {/* Add new card placeholder */}
                <button 
                    onClick={() => setCurrentView(AppView.CREATE_CARD)}
                    className={`aspect-[1.586/1] w-full rounded-[24px] border border-dashed border-white/20 flex flex-col items-center justify-center text-plati-gray hover:text-white hover:bg-white/5 transition-all cursor-pointer group ${user.is_business ? 'hover:border-[#FFD700]' : 'hover:border-plati-green'}`}
                >
                    <span className="font-medium text-sm">Оформить новую карту</span>
                </button>
             </div>
          </div>
        );
      case AppView.PROFILE:
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-8">
                {/* Avatar Section */}
                <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    
                    <div className={`w-32 h-32 rounded-full overflow-hidden border-4 shadow-2xl transition-all duration-300 group-hover:opacity-90 ${user.is_business ? 'border-[#FFD700]' : 'border-[#1C1C1E]'} relative`}>
                        {isUploading ? (
                            <div className="w-full h-full bg-black/50 flex items-center justify-center">
                                <Loader2 className="animate-spin text-white" size={32} />
                            </div>
                        ) : user.avatar_url ? (
                            <img src={user.avatar_url} alt="User" className="w-full h-full object-cover" />
                        ) : (
                            <div className={`w-full h-full flex items-center justify-center text-4xl font-bold ${user.is_business ? 'bg-[#FFD700] text-black' : 'bg-plati-green text-black'}`}>
                                {user.full_name.charAt(0)}
                            </div>
                        )}
                    </div>
                    
                    {/* Hover Overlay */}
                    {!isUploading && (
                        <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Camera size={24} className="text-white" />
                        </div>
                    )}

                    {/* Business Badge */}
                    {user.is_business && (
                        <div className="absolute -bottom-2 -right-2 bg-[#FFD700] text-black w-10 h-10 rounded-full flex items-center justify-center border-4 border-black z-10">
                            <Briefcase size={16} strokeWidth={2.5} />
                        </div>
                    )}
                </div>

                <div>
                    <div className="flex items-center justify-center space-x-2">
                        <h2 className="text-2xl font-bold">{user.full_name}</h2>
                    </div>
                    <p className="text-plati-gray mt-1">{user.email}</p>
                    {user.is_business && (
                        <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-[#FFD700]/10 border border-[#FFD700]/30 text-[#FFD700] text-xs font-bold tracking-wide">
                            <Award size={12} className="mr-1.5" />
                            PREMIUM BUSINESS
                        </div>
                    )}
                </div>

                <div className="space-y-3 w-full max-w-xs">
                    <button className="w-full bg-[#1C1C1E] hover:bg-[#2C2C2E] py-4 rounded-[16px] font-medium transition-all text-sm text-white">
                        Настройки
                    </button>
                    {user.is_business && (
                         <button 
                            onClick={() => setCurrentView(AppView.MERCHANT_QR)}
                            className="w-full bg-[#FFD700]/10 border border-[#FFD700]/20 hover:bg-[#FFD700]/20 text-[#FFD700] py-4 rounded-[16px] font-medium transition-all text-sm"
                        >
                            Мой бизнес QR-код
                        </button>
                    )}
                    <button onClick={async () => {
                        if(confirm('Сбросить PIN-код?')) {
                            await supabaseService.setUserPin('');
                            setIsPinVerified(false);
                            loadData();
                        }
                    }} className="w-full bg-[#1C1C1E] hover:bg-[#2C2C2E] py-4 rounded-[16px] font-medium transition-all text-sm text-white">
                        Сбросить код доступа
                    </button>
                    <button onClick={handleLogout} className="w-full bg-[#1C1C1E] hover:bg-[#2C2C2E] py-4 rounded-[16px] font-medium transition-all text-sm text-red-500">
                        Выйти
                    </button>
                </div>
            </div>
        )
      default:
        return <Dashboard user={user} accounts={accounts} cards={cards} transactions={transactions} onNavigate={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      <motion.div
        key={currentView}
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="h-full"
      >
        {renderContent()}
      </motion.div>
    </Layout>
  );
};

export default App;