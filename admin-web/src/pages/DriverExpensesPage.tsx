import React, { useState } from 'react';
import { 
  DollarSign, 
  Plus, 
  Receipt, 
  Fuel, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ArrowUpRight,
  TrendingDown
} from 'lucide-react';

export const DriverExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState([
    {
      id: 'exp-1',
      date: 'Today, 11:20 AM',
      category: 'FASTag / Toll',
      amount: 350,
      status: 'APPROVED',
      tripNumber: 'TRP-20261123-A1F9',
      location: 'Khalapur Toll Plaza, Expressway'
    },
    {
      id: 'exp-2',
      date: 'Yesterday, 04:15 PM',
      category: 'Diesel Refill (HPCL)',
      amount: 4200,
      status: 'APPROVED',
      tripNumber: 'TRP-20261122-C8D2',
      location: 'Panvel Highway Pump'
    },
    {
      id: 'exp-3',
      date: '21 Nov 2026',
      category: 'Helper Labour (Unloading)',
      amount: 800,
      status: 'PENDING_APPROVAL',
      tripNumber: 'TRP-20261121-E4F2',
      location: 'Bhiwandi Warehouse Zone'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [category, setCategory] = useState('FASTag / Toll');
  const [amount, setAmount] = useState(250);
  const [location, setLocation] = useState('Talegaon Toll Plaza');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setExpenses(prev => [
      {
        id: `exp-${Date.now()}`,
        date: 'Just now',
        category,
        amount,
        status: 'PENDING_APPROVAL',
        tripNumber: 'TRP-20261123-A1F9',
        location
      },
      ...prev
    ]);
    setShowAddModal(false);
  };

  const totalClaimed = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-4">
      {/* Overview Balance Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Driver Trip Expenses Claim</span>
          <span className="text-[10px] bg-amber-500/10 text-amber-400 font-bold px-2 py-0.5 rounded-full border border-amber-500/20">
            Reimbursement
          </span>
        </div>
        <div>
          <span className="text-2xl font-black text-white font-mono">₹{totalClaimed.toLocaleString()}</span>
          <p className="text-[11px] text-slate-400 mt-0.5">Total claims submitted for ongoing duty cycles</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New On-Duty Expense</span>
        </button>
      </div>

      {/* Expense History List */}
      <div className="space-y-2.5">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block px-1">
          Recent Expense Claims
        </span>

        {expenses.map((exp) => (
          <div key={exp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{exp.category}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  exp.status === 'APPROVED' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>
                  {exp.status === 'APPROVED' ? 'Approved' : 'Pending Admin'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">{exp.location}</p>
              <div className="text-[10px] text-slate-500 font-mono">{exp.tripNumber} • {exp.date}</div>
            </div>

            <div className="text-right">
              <span className="text-sm font-black text-slate-200 font-mono block">₹{exp.amount.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-sm font-bold text-white">Add En-Route Expense</span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 text-xs">Close</button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Expense Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="FASTag / Toll">FASTag / Toll Plaza</option>
                  <option value="Diesel Refill (HPCL/IOCL)">Diesel / Fuel Refill</option>
                  <option value="Unloading Helper">Labour / Helper Unloading</option>
                  <option value="Tyre Puncture / Repair">Vehicle Repair / Air Check</option>
                  <option value="Food & Daily Allowance">Driver Meal / Food Allowance</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Location / Toll Plaza Name</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all mt-2"
              >
                Submit Claim for Admin Reimbursement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
