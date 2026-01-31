import React, { useState } from 'react';
import { Expense } from '../types';
import { saveExpenseLocally } from '../services/storageService';

const INGREDIENTS = [
  { id: 'i1', name: 'Chicken Breast', unit: 'kg' },
  { id: 'i2', name: 'Cooking Oil', unit: 'liters' },
  { id: 'i3', name: 'Potatoes', unit: 'kg' },
  { id: 'i4', name: 'Milk', unit: 'liters' },
  { id: 'i5', name: 'Lemons', unit: 'kg' },
];

const KitchenExpense: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState(INGREDIENTS[0].id);
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ingredient = INGREDIENTS.find(i => i.id === selectedItem);
    if (!ingredient || !amount || !quantity) return;

    const expense: Expense = {
      id: Date.now().toString(),
      itemName: ingredient.name,
      amount: parseFloat(amount),
      quantity: parseFloat(quantity),
      unit: ingredient.unit,
      timestamp: Date.now(),
    };

    saveExpenseLocally(expense);

    // Reset and show feedback
    setAmount('');
    setQuantity('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const currentIngredient = INGREDIENTS.find(i => i.id === selectedItem);

  return (
    <div className="h-full bg-bg p-6 flex flex-col pb-24 overflow-y-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Kitchen Police</h1>
      
      <div className="bg-surface p-6 rounded-xl border border-zinc-800 shadow-lg">
        <h2 className="text-lg font-bold text-white mb-4">Quick Expense Entry</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Item Dropdown */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Item Name</label>
            <select 
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full bg-zinc-900 text-white p-4 rounded border border-zinc-700 focus:border-primary outline-none appearance-none"
            >
              {INGREDIENTS.map(i => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>

          {/* Amount (Cost) */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Cost (₹)</label>
            <input 
              type="number" 
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1000"
              className="w-full bg-zinc-900 text-white p-4 rounded border border-zinc-700 focus:border-primary outline-none text-xl"
            />
            <p className="text-xs text-red-400 mt-1">Deducted from Daily Cash</p>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Quantity Added ({currentIngredient?.unit})</label>
            <input 
              type="number" 
              inputMode="decimal"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="5.0"
              className="w-full bg-zinc-900 text-white p-4 rounded border border-zinc-700 focus:border-primary outline-none text-xl"
            />
             <p className="text-xs text-green-400 mt-1">Added to Kitchen Stock</p>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary text-white font-bold text-lg py-4 rounded-lg shadow-lg active:scale-95 transition-transform"
          >
            ADD ENTRY
          </button>
        </form>
      </div>

      {showSuccess && (
        <div className="fixed top-6 left-6 right-6 bg-green-600 text-white p-4 rounded shadow-2xl flex items-center justify-center animate-bounce">
          <span className="font-bold">Entry Saved Successfully!</span>
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-gray-500 font-bold mb-4 uppercase text-sm tracking-wider">Recent Logs</h3>
        <div className="space-y-2">
           {/* Mock recent logs for visual fullness */}
           <div className="flex justify-between items-center p-3 bg-zinc-900 rounded border-l-4 border-red-500">
             <div>
               <p className="text-white font-bold">Chicken Breast</p>
               <p className="text-xs text-gray-400">Added 5kg</p>
             </div>
             <div className="text-right">
               <p className="text-red-400 font-mono">-₹1200</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default KitchenExpense;