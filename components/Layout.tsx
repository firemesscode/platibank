import React from 'react';
import { Home, CreditCard, User, LogOut } from 'lucide-react';
import { AppView } from '../types';
import { supabaseService } from '../services/supabaseService';

interface LayoutProps {
  children: React.ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const NavItem: React.FC<{ 
  active: boolean; 
  icon: React.ElementType; 
  label: string; 
  onClick: () => void 
}> = ({ active, icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center space-y-1.5 w-full transition-all duration-200 group ${
      active ? 'text-white' : 'text-[#636366]'
    }`}
  >
    <div className={`p-1 transition-all duration-300 ${active ? 'transform translate-y-[-2px]' : ''}`}>
      <Icon size={24} strokeWidth={active ? 2.5 : 2} className={active ? 'text-plati-green' : 'group-hover:text-white transition-colors'} />
    </div>
    <span className={`text-[10px] font-medium tracking-wide transition-colors ${active ? 'text-white' : 'group-hover:text-white'}`}>{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const handleLogout = async () => {
    await supabaseService.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row overflow-hidden relative selection:bg-plati-green selection:text-black font-sans">
      
      {/* Clean Background - Removed ambient blobs */}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-28 md:pb-0 md:pl-28 relative z-10">
        <div className="max-w-4xl mx-auto p-5 md:p-10 min-h-screen">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation (iOS Style) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[84px] bg-[#1C1C1E]/90 backdrop-blur-xl border-t border-white/5 flex items-start pt-3 justify-around px-2 z-50 pb-safe">
        <NavItem 
          active={currentView === AppView.DASHBOARD} 
          icon={Home} 
          label="Главная" 
          onClick={() => onNavigate(AppView.DASHBOARD)} 
        />
        <NavItem 
          active={currentView === AppView.CARDS} 
          icon={CreditCard} 
          label="Карты" 
          onClick={() => onNavigate(AppView.CARDS)} 
        />
        <NavItem 
          active={currentView === AppView.PROFILE} 
          icon={User} 
          label="Профиль" 
          onClick={() => onNavigate(AppView.PROFILE)} 
        />
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-24 flex-col items-center py-8 bg-[#121212] border-r border-[#1C1C1E] z-50">
        <div className="mb-12">
            <img src="https://i.postimg.cc/SQzQFypS/plati-logo.png" alt="Plati" className="w-10 h-10 object-contain" />
        </div>
        
        <div className="flex flex-col space-y-10 flex-1 w-full px-2">
          <NavItem 
            active={currentView === AppView.DASHBOARD} 
            icon={Home} 
            label="Главная" 
            onClick={() => onNavigate(AppView.DASHBOARD)} 
          />
          <NavItem 
            active={currentView === AppView.CARDS} 
            icon={CreditCard} 
            label="Карты" 
            onClick={() => onNavigate(AppView.CARDS)} 
          />
          <NavItem 
            active={currentView === AppView.PROFILE} 
            icon={User} 
            label="Профиль" 
            onClick={() => onNavigate(AppView.PROFILE)} 
          />
        </div>

        <button onClick={handleLogout} className="text-[#636366] hover:text-white transition-colors p-4 mb-4">
          <LogOut size={22} />
        </button>
      </nav>
    </div>
  );
};