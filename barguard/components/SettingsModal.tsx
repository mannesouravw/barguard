import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { getAppSettings, saveAppSettings } from '../services/storageService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onUpdate }) => {
  const [settings, setSettings] = useState<AppSettings>({
    dailyFixedCost: 0,
    todaySales: 0,
    estimatedCogs: 0
  });

  useEffect(() => {
    if (isOpen) {
      setSettings(getAppSettings());
    }
  }, [isOpen]);

  const handleChange = (field: keyof AppSettings, value: string) => {
    setSettings(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
  };

  const handleSave = () => {
    saveAppSettings(settings);
    onUpdate();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-zinc-700 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-fade-in">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Daily Inputs</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Today's Total Sales (₹)</label>
            <input 
              type="number"
              value={settings.todaySales}
              onChange={(e) => handleChange('todaySales', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-white focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Est. Cost of Goods (COGS) (₹)</label>
            <input 
              type="number"
              value={settings.estimatedCogs}
              onChange={(e) => handleChange('estimatedCogs', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-white focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Fixed Daily Costs (Rent/Staff) (₹)</label>
            <input 
              type="number"
              value={settings.dailyFixedCost}
              onChange={(e) => handleChange('dailyFixedCost', e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-white focus:border-primary outline-none"
            />
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="w-full mt-8 bg-primary text-white font-bold py-3 rounded-lg hover:bg-red-600 transition-colors"
        >
          UPDATE DASHBOARD
        </button>
      </div>
    </div>
  );
};

export default SettingsModal;