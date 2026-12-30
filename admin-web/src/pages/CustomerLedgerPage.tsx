import React, { useState } from 'react';
import { 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Receipt, 
  Clock, 
  CheckCircle2, 
  ShieldCheck,
  TrendingDown,
  Building2
} from 'lucide-react';

export const CustomerLedgerPage: React.FC = () => {
  const [ledgerEntries] = useState([
    {
      id: 'led-1',
      date: '23 Nov 2026, 09:00 AM',
      description: 'Invoice INV-20261123-9F11 Issued (Trip TRP-A1F9)',
      type: 'DEBIT',
      amount: 14750,
      balanceAfter: 32790,
      reference: 'INV-20261123-9F11'
    },
    {
      id: 'led-2',
      date: '23 Nov 2026, 09:30 AM',
      description: 'Payment Received via RTGS (Ref: CMS998822)',
      type: 'CREDIT',
      amount: 14750,
      balanceAfter: 18040,
      reference: 'RCP-20261123-01'
    },
    {
      id: 'led-3',
      date: '22 Nov 2026, 11:00 AM',
      description: 'Invoice INV-20261122-3A4B Issued (Trip TRP-C8D2)',
      type: 'DEBIT',
      amount: 33040,
      balanceAfter: 33040,
      reference: 'INV-20261122-3A4B'
    },
    {
      id: 'led-4',
      date: '22 Nov 2026, 03:00 PM',
      description: 'Advance Freight Remittance credited',
      type: 'CREDIT',
      amount: 15000,
      balanceAfter: 18040,
      reference: 'RCP-20261122-88'
    }
  ]);

  return (
    <div className="space-y-6">
      {/* Header & Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Current Outstanding Balance</span>
          <div className="text-2xl font-black text-rose-400 font-mono">₹18,040</div>
          <p className="text-[11px] text-slate-400">Net payable balance across all freight bills</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Approved Credit Terms</span>
          <div className="text-2xl font-black text-white font-mono">30 Days</div>
          <p className="text-[11px] text-emerald-400 font-medium">Standard Corporate Credit Cycle</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-400">Credit Limit Utilization</span>
          <div className="text-2xl font-black text-emerald-400 font-mono">3.6%</div>
          <p className="text-[11px] text-slate-400">₹18,040 utilized of ₹5,00,000 sanctioned</p>
        </div>
      </div>

      {/* Statement Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <span>Running Double-Entry Account Statement</span>
          </h3>
          <span className="text-xs text-slate-400">Period: Current Financial Quarter</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 border-b border-slate-800 font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Date & Time</th>
                <th className="px-6 py-3.5">Transaction Description</th>
                <th className="px-6 py-3.5">Reference Document</th>
                <th className="px-6 py-3.5 text-right">Debit (+)</th>
                <th className="px-6 py-3.5 text-right">Credit (-)</th>
                <th className="px-6 py-3.5 text-right">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {ledgerEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 text-slate-400 font-mono text-[11px]">
                    {entry.date}
                  </td>
                  <td className="px-6 py-4 font-medium text-white">
                    {entry.description}
                  </td>
                  <td className="px-6 py-4 font-mono text-emerald-400 font-bold">
                    {entry.reference}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-rose-400">
                    {entry.type === 'DEBIT' ? `₹${entry.amount.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-emerald-400">
                    {entry.type === 'CREDIT' ? `₹${entry.amount.toLocaleString()}` : '—'}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-slate-200">
                    ₹{entry.balanceAfter.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
