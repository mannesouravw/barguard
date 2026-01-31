import React, { useState, useEffect } from 'react';
import { Bottle, MOCK_BOTTLES, AuditRecord } from '../types';
import VisualSlider from './VisualSlider';
import { saveAuditLocally, getLocalAudits, clearSyncedAudits } from '../services/storageService';

const AuditScreen: React.FC = () => {
  const [bottles] = useState<Bottle[]>(MOCK_BOTTLES);
  const [completedAudits, setCompletedAudits] = useState<Set<string>>(new Set());
  const [activeBottle, setActiveBottle] = useState<Bottle | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load previously completed audits for this session
  useEffect(() => {
    const local = getLocalAudits();
    const completedIds = new Set(local.map(r => r.bottleId));
    setCompletedAudits(completedIds);
  }, []);

  const handleBottleClick = (bottle: Bottle) => {
    setActiveBottle(bottle);
  };

  const handleSaveAudit = (level: number) => {
    if (!activeBottle) return;

    // Theft Logic: Variance Calculation
    // Variance = Expected - Actual
    // We treat > 5% variance as significant (0.05)
    const expected = activeBottle.expectedLevelPercent || 0;
    const variance = expected - level;

    const record: AuditRecord = {
      id: Date.now().toString(),
      bottleId: activeBottle.id,
      timestamp: Date.now(),
      recordedLevelPercent: level,
      variance: variance,
      isSynced: false,
    };

    saveAuditLocally(record);
    setCompletedAudits(prev => new Set(prev).add(activeBottle.id));
    
    // Auto-swipe logic
    const currentIndex = bottles.findIndex(b => b.id === activeBottle.id);
    const nextBottle = bottles.find((b, idx) => idx > currentIndex && !completedAudits.has(b.id));

    setActiveBottle(null);

    if (nextBottle) {
      setTimeout(() => setActiveBottle(nextBottle), 300);
    } else {
      const anyRemaining = bottles.find(b => !completedAudits.has(b.id) && b.id !== activeBottle.id);
      if (anyRemaining) {
        setTimeout(() => setActiveBottle(anyRemaining), 300);
      }
    }
  };

  const handleFinish = () => {
    setIsFinished(true);
  };

  const handleSync = () => {
    setIsSyncing(true);
    // Simulate API call
    setTimeout(() => {
      setIsSyncing(false);
      setIsFinished(false);
      setCompletedAudits(new Set());
      clearSyncedAudits(); // Reset for next day/session
    }, 2000);
  };

  if (activeBottle) {
    return (
      <VisualSlider 
        imageUrl={activeBottle.imageUrl}
        bottleName={activeBottle.name}
        onSave={handleSaveAudit}
        onCancel={() => setActiveBottle(null)}
      />
    );
  }

  // Summary View
  if (isFinished) {
    const records = getLocalAudits();
    const totalVarianceValue = records.reduce((acc, r) => {
      const b = bottles.find(b => b.id === r.bottleId);
      if (b && r.variance > 0) {
        return acc + (r.variance * b.price);
      }
      return acc;
    }, 0);

    return (
      <div className="h-full bg-bg flex flex-col animate-fade-in overflow-hidden">
        <div className="p-6 bg-surface border-b border-zinc-800">
          <h2 className="text-2xl font-bold text-white mb-1">Audit Summary</h2>
          <p className="text-gray-400 text-sm">Review discrepancies before syncing.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Summary Card */}
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 flex justify-between items-center">
             <div>
               <p className="text-gray-400 text-xs uppercase">Est. Loss Value</p>
               <p className={`text-2xl font-bold ${totalVarianceValue > 0 ? 'text-red-500' : 'text-green-500'}`}>
                 ₹{Math.round(totalVarianceValue)}
               </p>
             </div>
             <div className="text-right">
               <p className="text-gray-400 text-xs uppercase">Bottles Audited</p>
               <p className="text-2xl font-bold text-white">{records.length}</p>
             </div>
          </div>

          <h3 className="text-gray-500 font-bold text-sm uppercase mt-4">Detailed Report</h3>
          
          {records.map((record) => {
            const bottle = bottles.find(b => b.id === record.bottleId);
            if (!bottle) return null;
            
            const isTheft = record.variance > 0.05; // 5% threshold
            const variancePct = Math.round(record.variance * 100);
            const recordedPct = Math.round(record.recordedLevelPercent * 100);
            const expectedPct = Math.round((bottle.expectedLevelPercent || 0) * 100);

            return (
              <div 
                key={record.id}
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  isTheft 
                    ? 'bg-red-900/10 border-red-900/50' 
                    : 'bg-surface border-zinc-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img src={bottle.imageUrl} className="w-10 h-10 rounded bg-white/10 object-cover" />
                  <div>
                    <p className="font-bold text-white text-sm">{bottle.name}</p>
                    <p className="text-xs text-gray-400">
                      Scanned: <span className="text-white">{recordedPct}%</span> <span className="mx-1">/</span> Exp: {expectedPct}%
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  {isTheft ? (
                    <div className="flex flex-col items-end">
                      <span className="bg-red-500/20 text-red-500 text-xs font-bold px-2 py-1 rounded mb-1">THEFT DETECTED</span>
                      <span className="text-red-400 font-bold text-sm">-{variancePct}% Var</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-end">
                       <span className="text-green-500 font-bold text-sm">MATCH</span>
                       <span className="text-gray-500 text-xs">{variancePct > 0 ? '+' : ''}{variancePct}% Var</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-surface border-t border-zinc-800">
          <button 
            onClick={handleSync}
            disabled={isSyncing}
            className="w-full bg-primary text-white font-bold text-lg py-4 rounded-lg shadow-lg active:scale-95 transition-transform flex justify-center items-center gap-2"
          >
            {isSyncing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                UPLOADING REPORT...
              </>
            ) : (
              'SYNC TO CLOUD'
            )}
          </button>
          <button 
            onClick={() => setIsFinished(false)}
            className="w-full text-gray-500 text-sm mt-4 hover:text-white"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const progress = (completedAudits.size / bottles.length) * 100;

  return (
    <div className="flex flex-col h-full bg-bg pb-20">
      {/* Header */}
      <div className="p-4 bg-surface border-b border-zinc-800 sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-primary">Daily Audit</h1>
        <div className="mt-2 w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-primary h-full transition-all duration-500" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{completedAudits.size} Scanned</span>
          <span>{bottles.length} Total</span>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {bottles.map((bottle) => {
          const isDone = completedAudits.has(bottle.id);
          return (
            <div 
              key={bottle.id}
              onClick={() => !isDone && handleBottleClick(bottle)}
              className={`
                flex items-center p-4 rounded-xl border transition-all
                ${isDone 
                  ? 'bg-zinc-900/50 border-zinc-800 opacity-50' 
                  : 'bg-surface border-zinc-700 active:bg-zinc-800 active:scale-[0.98]'
                }
              `}
            >
              <div className="h-12 w-12 rounded bg-white/10 overflow-hidden flex-shrink-0">
                <img src={bottle.imageUrl} alt="" className="h-full w-full object-cover" />
              </div>
              
              <div className="ml-4 flex-1">
                <h3 className="font-bold text-white">{bottle.name}</h3>
                <p className="text-xs text-gray-400">{bottle.category} • {bottle.fullVolumeMl}ml</p>
              </div>

              <div>
                {isDone ? (
                   <span className="text-green-500 font-bold text-sm">✓ DONE</span>
                ) : (
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-600">
                    <span className="text-primary text-xl">➜</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Action */}
      <div className="p-4 bg-bg border-t border-zinc-800">
        <button 
          onClick={handleFinish}
          disabled={completedAudits.size === 0}
          className={`
            w-full font-bold text-lg py-4 rounded-lg shadow-lg transition-colors
            ${completedAudits.size > 0
              ? 'bg-white text-black hover:bg-gray-200' 
              : 'bg-zinc-800 text-gray-500 cursor-not-allowed'}
          `}
        >
          {completedAudits.size === bottles.length ? 'REVIEW & SYNC' : 'Review Progress'}
        </button>
      </div>
    </div>
  );
};

export default AuditScreen;