import React from 'react';
import { Transaction } from '../types';
import { ShoppingBag, Coffee, Car, Play, Briefcase, ShoppingCart, Zap } from 'lucide-react';
import { CurrencySymbol } from './CurrencySymbol';

interface TransactionListProps {
  transactions: Transaction[];
}

const getCategoryIcon = (category: string) => {
  const cat = category.toLowerCase();
  if (cat.includes('еда') || cat.includes('food')) return <Coffee size={20} />;
  if (cat.includes('шоппинг') || cat.includes('shopping') || cat.includes('супермаркет')) return <ShoppingCart size={20} />;
  if (cat.includes('такси') || cat.includes('транспорт')) return <Car size={20} />;
  if (cat.includes('подписки') || cat.includes('entertainment')) return <Play size={20} />;
  if (cat.includes('зарплата') || cat.includes('salary')) return <Briefcase size={20} />;
  return <Zap size={20} />;
};

export const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => {
  if (transactions.length === 0) {
      return (
          <div className="text-center py-10 text-plati-gray">
              <div className="mb-2">Пусто</div>
              <div className="text-sm">Операций пока нет</div>
          </div>
      )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4 px-1">
        <h3 className="text-xl font-bold tracking-tight">История операций</h3>
        <button className="text-sm font-medium text-plati-green hover:text-white transition-colors">Все</button>
      </div>

      <div className="space-y-2">
        {transactions.map((tx, idx) => (
          <div 
            key={tx.id} 
            className="group flex items-center justify-between p-4 rounded-[20px] bg-[#1C1C1E] hover:bg-[#2C2C2E] transition-all duration-200 active:scale-[0.99] cursor-pointer"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-center space-x-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                tx.type === 'income' ? 'bg-plati-green/10 text-plati-green' : 'bg-[#2C2C2E] text-white group-hover:bg-[#3A3A3C]'
              }`}>
                {getCategoryIcon(tx.category)}
              </div>
              <div>
                <div className="font-semibold text-[15px] text-white leading-tight">{tx.merchant_name}</div>
                <div className="text-[13px] text-plati-gray mt-0.5">{tx.category}</div>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`font-semibold text-[15px] ${tx.type === 'income' ? 'text-plati-green' : 'text-white'} flex items-center justify-end`}>
                <span>{tx.type === 'income' ? '+' : '−'} {Math.abs(tx.amount).toLocaleString('ru-RU')}</span>
                <span className="ml-1 inline-flex items-center"><CurrencySymbol size={13} strokeWidth={3} /></span>
              </div>
              <div className="text-[12px] text-plati-gray mt-0.5">
                {new Date(tx.created_at).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};