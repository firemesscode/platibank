import React, { useState } from 'react';
import { Account, Card, Transaction, User, AppView } from '../types';
import { CreditCardComponent } from '../components/CreditCard';
import { TransactionList } from '../components/TransactionList';
import { CurrencySymbol } from '../components/CurrencySymbol';
import { Plus, Send, MoreHorizontal, ArrowDownLeft, QrCode, TrendingUp, Building2, Briefcase, Copy, X, CreditCard, ScanLine } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardProps {
  user: User;
  accounts: Account[];
  cards: Card[];
  transactions: Transaction[];
  onNavigate: (view: AppView) => void;
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  if (hour >= 18 && hour < 23) return 'Добрый вечер';
  return 'Доброй ночи';
};

const ActionButton: React.FC<{ icon: React.ElementType; label: string; color?: string; textColor?: string; onClick?: () => void }> = ({ icon: Icon, label, color = "bg-[#2C2C2E]", textColor="text-white", onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center space-y-2 group min-w-[72px]">
    <div className={`w-[60px] h-[60px] ${color} rounded-[22px] flex items-center justify-center ${textColor} transition-transform duration-200 group-hover:scale-105 group-active:scale-95 shadow-lg`}>
      <Icon size={24} strokeWidth={2.5} />
    </div>
    <span className="text-[11px] font-medium text-plati-gray group-hover:text-white transition-colors">{label}</span>
  </button>
);

const AccountRow: React.FC<{ account: Account; onClick: () => void }> = ({ account, onClick }) => (
    <div onClick={onClick} className="bg-[#1C1C1E] p-5 rounded-[24px] flex justify-between items-center group hover:bg-[#2C2C2E] transition-colors cursor-pointer active:scale-[0.99] duration-200">
        <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-full bg-[#2C2C2E] group-hover:bg-[#3A3A3C] flex items-center justify-center text-white transition-colors">
                <Building2 size={20} />
            </div>
            <div>
                <div className="text-white font-medium text-sm">
                    {account.type === 'business' ? 'Расчетный счет' : 'Текущий счет'}
                </div>
                <div className="text-plati-gray text-xs font-mono mt-0.5">
                    •• {account.account_number.slice(-4)}
                </div>
            </div>
        </div>
        <div className="text-right">
             <div className="font-semibold text-white flex items-center justify-end">
                <span>{account.balance.toLocaleString('ru-RU')}</span>
                <span className="ml-1"><CurrencySymbol size={12} strokeWidth={2.5} /></span>
             </div>
        </div>
    </div>
);

const DetailRow: React.FC<{ label: string; value?: string; copyable?: boolean }> = ({ label, value, copyable }) => {
    if (!value) return null;
    return (
        <div className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
            <span className="text-[#8E8E93] text-sm">{label}</span>
            <div className="flex items-center text-white text-[15px] font-medium">
                <span className="truncate max-w-[200px] text-right mr-2">{value}</span>
                {copyable && (
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(value);
                        }}
                        className="text-[#636366] hover:text-white transition-colors"
                    >
                        <Copy size={16} />
                    </button>
                )}
            </div>
        </div>
    );
};

export const Dashboard: React.FC<DashboardProps> = ({ user, accounts, cards, transactions, onNavigate }) => {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  // Use the checking account balance, or sum all
  const mainBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);
  
  // Mock Revenue for Business
  const avgRevenue = 450000; 

  const isBusiness = user.is_business;

  const handleQRAction = () => {
    if (isBusiness) {
        onNavigate(AppView.MERCHANT_QR);
    } else {
        onNavigate(AppView.SCAN_QR);
    }
  };

  return (
    <>
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center pt-2">
        <div className="flex items-center space-x-3">
            <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-black font-bold text-lg relative ${isBusiness ? 'border-2 border-[#FFD700]' : ''}`}
            >
             {user.avatar_url ? (
                 <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
             ) : (
                 <div className={`w-full h-full flex items-center justify-center ${isBusiness ? 'bg-[#FFD700] text-black' : 'bg-plati-green text-black'}`}>
                    {user.full_name.charAt(0)}
                 </div>
             )}
            </motion.div>
            <div>
                 <div className="flex items-center space-x-2">
                     <div className="text-xs text-plati-gray font-medium">{getGreeting()},</div>
                     {isBusiness && <span className="text-[9px] bg-[#FFD700] text-black px-1.5 py-0.5 rounded-full font-bold tracking-wide">BUSINESS</span>}
                 </div>
                 <div className="text-sm font-bold text-white">{user.full_name}</div>
            </div>
        </div>
        
        <button 
            onClick={handleQRAction}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isBusiness ? 'bg-[#FFD700] text-black hover:bg-[#E5C100]' : 'bg-[#1C1C1E] text-white hover:bg-[#2C2C2E]'}`}
        >
            <QrCode size={20} />
        </button>
      </div>

      {/* Main Balance Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col space-y-6"
      >
        <div className="flex justify-between items-end">
            <div className="space-y-1 px-1">
                <div className="text-plati-gray text-sm font-medium">
                    {isBusiness ? 'Общий остаток' : 'Общий баланс'}
                </div>
                <div className="flex items-baseline font-bold tracking-tight text-white font-sans">
                <span className="text-4xl md:text-5xl">{mainBalance.toLocaleString('ru-RU')}</span>
                <span className="ml-1.5 text-plati-gray translate-y-[2px]">
                    <CurrencySymbol size={30} />
                </span>
                </div>
            </div>

            {/* Average Revenue Widget for Business */}
            {isBusiness && (
                <div className="hidden md:block bg-[#1C1C1E] px-4 py-3 rounded-2xl">
                    <div className="text-xs text-plati-gray mb-1">Средняя выручка</div>
                    <div className="flex items-center text-plati-green font-semibold">
                        <TrendingUp size={16} className="mr-1.5" />
                        <span>+ {avgRevenue.toLocaleString('ru-RU')}</span>
                        <CurrencySymbol size={12} className="ml-1" />
                    </div>
                </div>
            )}
        </div>

        {/* Action Grid */}
        <div className="flex space-x-4 overflow-x-auto no-scrollbar pb-2">
            <ActionButton 
                icon={Plus} 
                label="Пополнить" 
                color={isBusiness ? "bg-[#FFD700]" : "bg-plati-green"} 
                textColor="text-black"
                onClick={() => {}} 
            />
            <ActionButton 
                icon={Send} 
                label="Перевести" 
                onClick={() => onNavigate(AppView.SEND_MONEY)}
            />
            <ActionButton 
                icon={isBusiness ? ArrowDownLeft : ScanLine} 
                label={isBusiness ? "Принять" : "Запросить"} 
                onClick={() => {
                    if (isBusiness) handleQRAction();
                    else onNavigate(AppView.REQUEST_MONEY);
                }}
            />
            <ActionButton icon={MoreHorizontal} label="Ещё" />
        </div>
      </motion.div>

      {/* Accounts List (Business Only) */}
      {isBusiness && (
         <div className="space-y-4">
            <h3 className="text-xl font-bold tracking-tight px-1">Счета</h3>
            <div className="space-y-3">
                 {accounts.length > 0 ? (
                    accounts.map(acc => (
                        <AccountRow key={acc.id} account={acc} onClick={() => setSelectedAccount(acc)} />
                    ))
                 ) : (
                    <div className="w-full h-20 bg-[#1C1C1E] rounded-[24px] flex items-center justify-center text-plati-gray text-sm">
                        Счета не найдены
                    </div>
                 )}
            </div>
         </div>
      )}

      {/* Cards Scroll (Visible for Everyone now) */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight px-1">
            {isBusiness ? 'Корпоративные карты' : 'Мои карты'}
        </h3>
        
        <div className="overflow-visible">
            {cards.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {cards.map(card => (
                        <div key={card.id} onClick={() => setSelectedCard(card)} className="cursor-pointer transition-transform active:scale-[0.98]">
                             <CreditCardComponent card={card} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="w-full h-48 bg-[#1C1C1E] rounded-[24px] flex items-center justify-center text-plati-gray">
                    {isBusiness ? 'Нет корпоративных карт' : 'Нет активных карт'}
                </div>
            )}
        </div>
      </div>

      {/* Transactions */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-black md:bg-[#121212] md:p-6 md:rounded-[32px]"
      >
        <TransactionList transactions={transactions} />
      </motion.div>
    </div>

    {/* Account Detail Modal */}
    <AnimatePresence>
        {selectedAccount && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setSelectedAccount(null)}
            >
                <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-[#1C1C1E] w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative"
                >
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold text-white mb-1">Реквизиты счета</h3>
                                <p className="text-plati-gray text-sm">
                                    {selectedAccount.type === 'business' ? 'Расчетный счет' : 'Текущий счет'}
                                </p>
                            </div>
                            <button onClick={() => setSelectedAccount(null)} className="bg-[#2C2C2E] p-2 rounded-full hover:bg-[#3A3A3C] transition-colors">
                                <X size={20} className="text-white" />
                            </button>
                        </div>

                        <div className="bg-black/20 rounded-[24px] p-5 mb-6 flex flex-col items-center">
                             <div className="text-3xl font-bold text-white mb-1 flex items-baseline">
                                {selectedAccount.balance.toLocaleString('ru-RU')} 
                                <span className="ml-1"><CurrencySymbol size={20} /></span>
                             </div>
                             <div className="text-plati-gray text-sm">Доступный остаток</div>
                        </div>

                        <div className="space-y-1">
                            <DetailRow label="Номер счета" value={selectedAccount.account_number} copyable />
                            <DetailRow label="Валюта" value={selectedAccount.currency === 'K' ? 'PLATI K' : selectedAccount.currency} />
                            
                            <div className="h-px bg-white/5 my-4" />
                            <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wide opacity-70">Банковские реквизиты</h4>
                            
                            <DetailRow label="Банк получателя" value={selectedAccount.bank_name || 'PLATI BANK (JSC)'} copyable />
                            <DetailRow label="БИК" value={selectedAccount.bik || '044525974'} copyable />
                            <DetailRow label="Корр. счет" value={selectedAccount.correspondent_account} copyable />
                            
                            {selectedAccount.type === 'business' && (
                                <>
                                    <DetailRow label="ИНН Получателя" value={selectedAccount.inn} copyable />
                                    <DetailRow label="КПП" value={selectedAccount.kpp} copyable />
                                </>
                            )}
                        </div>
                        
                        {isBusiness && (
                             <button 
                                onClick={() => {
                                    setSelectedAccount(null);
                                    onNavigate(AppView.MERCHANT_QR);
                                }}
                                className="w-full mt-6 bg-[#FFD700] text-black h-12 rounded-xl font-bold text-sm flex items-center justify-center"
                             >
                                <QrCode size={18} className="mr-2" />
                                Показать QR для оплаты
                             </button>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>

    {/* Card Detail Modal */}
    <AnimatePresence>
        {selectedCard && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setSelectedCard(null)}
            >
                 <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-[#1C1C1E] w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative"
                >
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-white">Карта</h3>
                             <button onClick={() => setSelectedCard(null)} className="bg-[#2C2C2E] p-2 rounded-full hover:bg-[#3A3A3C] transition-colors">
                                <X size={20} className="text-white" />
                            </button>
                        </div>
                        
                        <div className="mb-8 flex justify-center transform scale-90 sm:scale-100">
                             <CreditCardComponent card={selectedCard} />
                        </div>

                        <div className="space-y-1">
                            <DetailRow label="Номер карты" value={selectedCard.card_number} copyable />
                            <DetailRow label="Владелец" value={selectedCard.cardholder_name} copyable />
                            <DetailRow label="Срок действия" value={selectedCard.expiry_date} />
                            <DetailRow label="CVV/CVC" value={selectedCard.cvv} copyable />
                            <DetailRow label="Платежная система" value={selectedCard.payment_system || 'MIR'} />
                            <div className="h-px bg-white/5 my-4" />
                            <div className="flex justify-between items-center py-3">
                                <span className="text-[#8E8E93] text-sm">Привязанный счет</span>
                                <div className="text-white text-[15px] font-medium">
                                    •• {accounts.find(a => a.id === selectedCard.account_id)?.account_number.slice(-4) || '....'}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
    </>
  );
};