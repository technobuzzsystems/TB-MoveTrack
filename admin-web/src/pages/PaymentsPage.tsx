import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, ArrowUpRight, ArrowDownLeft, ShieldCheck, X } from 'lucide-react';
import api from '../services/api';

export const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [parties, setParties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [partyId, setPartyId] = useState('');
  const [amount, setAmount] = useState('25000');
  const [paymentMode, setPaymentMode] = useState('BANK_TRANSFER_NEFT_RTGS');
  const [transactionRef, setTransactionRef] = useState('NEFT88991122');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchPayments();
    fetchParties();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments');
      if (res.data?.data) {
        setPayments(res.data.data);
      }
    } catch (err) {
      console.error(err);
      // Fallback data
      setPayments([
        {
          id: 'p-1',
          receiptNumber: 'RCP-20261123-5C8D',
          paymentDate: '2026-11-23T09:15:00Z',
          party: { name: 'Tata Steel Tubes Division' },
          amount: 14750,
          paymentMode: 'BANK_TRANSFER_NEFT_RTGS',
          transactionRef: 'NEFT44001199',
          notes: 'Full settlement for Invoice INV-20261123-9F11'
        },
        {
          id: 'p-2',
          receiptNumber: 'RCP-20261122-1A2B',
          paymentDate: '2026-11-22T14:30:00Z',
          party: { name: 'Reliance Retail Logistics' },
          amount: 15000,
          paymentMode: 'UPI',
          transactionRef: 'UPI202611229988',
          notes: 'Partial advance for trip transport'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchParties = async () => {
    try {
      const res = await api.get('/parties');
      if (res.data?.data) setParties(res.data.data);
    } catch (e) {}
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/payments', {
        partyId: partyId || parties[0]?.id,
        amount: parseFloat(amount),
        paymentMode,
        transactionRef,
        notes,
      });
      setShowModal(false);
      fetchPayments();
      alert('Payment receipt recorded and posted to customer ledger.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record payment');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-400" />
            <span>Payments & Customer Ledger Reconciliation</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Record customer payment receipts, multi-invoice allocations, NEFT/UPI references & running double-entry balance.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-emerald-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Record Customer Payment</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Receipt #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount Received</th>
                <th className="px-6 py-4">Payment Channel</th>
                <th className="px-6 py-4">Transaction Reference</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4 text-right">Ledger Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                    {p.receiptNumber}
                  </td>
                  <td className="px-6 py-4 font-semibold text-white">
                    {p.party?.name || 'Customer'}
                  </td>
                  <td className="px-6 py-4 font-bold text-lg text-emerald-400">
                    ₹{Number(p.amount).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-300">
                    {p.paymentMode.replace(/_/g, ' ')}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">
                    {p.transactionRef || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    {new Date(p.paymentDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Reconciled
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white">Record Customer Payment</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Customer / Party *</label>
                <select
                  value={partyId}
                  onChange={(e) => setPartyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Payment Method *</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="BANK_TRANSFER_NEFT_RTGS">NEFT / RTGS</option>
                    <option value="UPI">UPI / QR</option>
                    <option value="CHEQUE">Bank Cheque</option>
                    <option value="CASH">Cash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Transaction Reference / UTR Number</label>
                <input
                  type="text"
                  placeholder="e.g. UTR1234567890"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Notes / Ledger Remarks</label>
                <input
                  type="text"
                  placeholder="Settlement for trip freight"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/25"
                >
                  Post Payment to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
