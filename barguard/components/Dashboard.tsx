import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { getLocalAudits, getAppSettings } from '../services/storageService';
import { MOCK_BOTTLES, AppSettings } from '../types';
import SettingsModal from './SettingsModal';

const PROFIT_DATA = [
  { day: 'Mon', profit: 4000 },
  { day: 'Tue', profit: 3000 },
  { day: 'Wed', profit: 5500 },
  { day: 'Thu', profit: 4800 },
  { day: 'Fri', profit: 9000 },
  { day: 'Sat', profit: 12000 },
  { day: 'Sun', profit: 8000 },
];

const Dashboard: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Real data state
  const [theftData, setTheftData] = useState([{ name: 'Safe', value: 100 }, { name: 'Theft', value: 0 }]);
  const [lossValue, setLossValue] = useState(0);
  const [theftCount, setTheftCount] = useState(0);

  const loadData = () => {
    setSettings(getAppSettings());
    const audits = getLocalAudits();
    
    if (audits.length === 0) return;

    let calculatedLoss = 0;
    let theftItems = 0;
    let safeItems = 0;

    audits.forEach(record => {
      const bottle = MOCK_BOTTLES.find(b => b.id === record.bottleId);
      if (!bottle) return;

      if (record.variance > 0.05) {
        theftItems++;
        calculatedLoss += record.variance * bottle.price;
      } else {
        safeItems++;
      }
    });

    setTheftCount(theftItems);
    setLossValue(Math.round(calculatedLoss));
    
    if (theftItems + safeItems > 0) {
      setTheftData([
        { name: 'Safe', value: safeItems },
        { name: 'Theft', value: theftItems },
      ]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const netProfit = settings.todaySales - (settings.estimatedCogs + settings.dailyFixedCost);

  return (
    <div className="h-full bg-bg p-6 pb-24 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Owner's Dashboard</h1>
        <div className="flex items-center gap-3">
          <div className="bg-zinc-800 px-3 py-1 rounded-full">
            <span className="text-xs text-green-400 font-mono">● LIVE</span>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 text-gray-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onUpdate={loadData} 
      />

      {/* Net Profit Card */}
      <div className="bg-surface p-6 rounded-xl border border-zinc-800 shadow-lg mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-24 h-24 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"/><path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"/></svg>
        </div>
        <p className="text-gray-400 text-sm uppercase tracking-wider">Net Profit Today</p>
        <h2 className="text-4xl font-bold text-white mt-1">₹{netProfit.toLocaleString()}</h2>
        <div className="flex gap-4 mt-4 text-sm">
          <div className="text-green-400">
            <span className="font-bold">Sales:</span> ₹{settings.todaySales.toLocaleString()}
          </div>
          <div className="text-red-400">
            <span className="font-bold">Costs:</span> ₹{(settings.estimatedCogs + settings.dailyFixedCost).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Theft Meter */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className={`bg-surface p-4 rounded-xl border flex flex-col items-center justify-center relative ${theftCount > 0 ? 'border-red-900/50' : 'border-zinc-800'}`}>
          <h3 className="text-white font-bold mb-2 z-10">Theft Meter</h3>
          <div className="h-24 w-full relative z-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={theftData}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={35}
                  fill="#333"
                  paddingAngle={5}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  {theftData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Theft' ? '#FF0000' : '#333'} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center pt-2">
               <span className={`text-xs font-bold ${theftCount > 0 ? 'text-red-500' : 'text-gray-500'}`}>
                 {theftCount} Alert
               </span>
             </div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-zinc-800 flex flex-col justify-center">
          <p className="text-gray-400 text-xs uppercase">Est. Loss Value</p>
          <p className={`text-2xl font-bold ${lossValue > 0 ? 'text-red-500' : 'text-gray-500'}`}>
            ₹{lossValue}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {theftCount > 0 
              ? `${theftCount} bottles flagged > 5% variance.` 
              : "No irregularities detected yet."}
          </p>
        </div>
      </div>

      {/* Weekly Trend */}
      <div className="bg-surface p-4 rounded-xl border border-zinc-800">
        <h3 className="text-white font-bold mb-4">Weekly Profit Trend</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={PROFIT_DATA}>
              <XAxis dataKey="day" stroke="#555" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333' }}
                itemStyle={{ color: '#fff' }}
                cursor={{fill: '#2a2a2a'}}
              />
              <Bar dataKey="profit" fill="#333" radius={[4, 4, 0, 0]} activeBar={{fill: '#FF0000'}} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;