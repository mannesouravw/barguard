import React, { useState } from 'react';
import { AppView } from './types';
import Dashboard from './components/Dashboard';
import AuditScreen from './components/AuditScreen';
import KitchenExpense from './components/KitchenExpense';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.AUDIT:
        return <AuditScreen />;
      case AppView.KITCHEN:
        return <KitchenExpense />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="h-screen w-full bg-bg flex flex-col font-sans">
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {renderView()}
      </main>

      {/* Bottom Navigation */}
      <nav className="h-20 bg-surface border-t border-zinc-800 flex justify-around items-center px-2 pb-2 z-50 fixed bottom-0 w-full max-w-md left-0 right-0 mx-auto md:relative md:max-w-none md:w-full">
        <NavButton 
          active={currentView === AppView.DASHBOARD}
          onClick={() => setCurrentView(AppView.DASHBOARD)}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          label="Owner"
        />
        <NavButton 
          active={currentView === AppView.KITCHEN}
          onClick={() => setCurrentView(AppView.KITCHEN)}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>}
          label="Kitchen"
        />
        <NavButton 
          active={currentView === AppView.AUDIT}
          onClick={() => setCurrentView(AppView.AUDIT)}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>}
          label="Audit"
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-2 w-20 transition-all rounded-xl ${active ? 'bg-zinc-800' : 'opacity-50'}`}
  >
    <div className={`${active ? 'text-primary' : 'text-gray-400'}`}>
      {icon}
    </div>
    <span className={`text-xs mt-1 ${active ? 'text-white font-bold' : 'text-gray-500'}`}>
      {label}
    </span>
  </button>
);

export default App;