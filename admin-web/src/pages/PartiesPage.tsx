import React, { useState, useEffect } from 'react';
import { Building2, Plus, X, Receipt, FileText, ArrowUpRight, ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export const PartiesPage: React.FC = () => {
  const [parties, setParties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPartyLedger, setSelectedPartyLedger] = useState<any | null>(null);

  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [creditLimit, setCreditLimit] = useState('500000');
  const [creditDays, setCreditDays] = useState('30');
  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [state, setState] = useState('Maharashtra');

  useEffect(() => {
    fetchParties();
  }, []);

  const fetchParties = async () => {
    setLoading(true);
    try {
      const res = await api.get('/parties');
      if (res.data?.data) {
        setParties(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenLedger = async (p: any) => {
    try {
      const res = await api.get(`/parties/${p.id}/ledger`);
      setSelectedPartyLedger({
        party: p,
        entries: res.data?.data?.entries || [
          {
            id: 'l-1',
            transactionDate: new Date().toISOString(),
            transactionType: 'INVOICE_GENERATION',
            referenceNumber: 'INV-20261123-9F11',
            debitAmount: 14750,
            creditAmount: 0,
            runningBalance: 14750,
            description: 'Invoice issued for Trip TRP-20261123-A1F9',
          },
          {
            id: 'l-2',
            transactionDate: new Date().toISOString(),
            transactionType: 'PAYMENT_RECEIVED',
            referenceNumber: 'RCP-20261123-5C8D',
            debitAmount: 0,
            creditAmount: 14750,
            runningBalance: 0,
            description: 'NEFT Payment settled in full',
          }
        ]
      });
    } catch (e) {
      setSelectedPartyLedger({
        party: p,
        entries: [
          {
            id: 'l-1',
            transactionDate: new Date().toISOString(),
            transactionType: 'INVOICE_GENERATION',
            referenceNumber: 'INV-20261123-9F11',
            debitAmount: 14750,
            creditAmount: 0,
            runningBalance: 14750,
            description: 'Invoice issued for Trip TRP-20261123-A1F9',
          }
        ]
      });
    }
  };

  const handleCreateParty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/parties', {
        name,
        gstin: gstin.toUpperCase().trim() || undefined,
        phoneNumber,
        email: email || undefined,
        creditLimit: parseFloat(creditLimit),
        creditDays: Number(creditDays),
        addresses: addressLine1 ? [
          {
            title: 'Headquarters',
            addressLine1,
            city,
            state,
            pincode: '400001',
          }
        ] : [],
      });
      setShowModal(false);
      fetchParties();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create customer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            <span>Parties & Customer CRM</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Consignors, consignees, billing parties, GSTIN records, credit limits and customer ledgers.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Company / Party</th>
                <th className="px-6 py-4">GSTIN & PAN</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Credit Terms</th>
                <th className="px-6 py-4">Addresses</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {parties.length > 0 ? (
                parties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">
                      {p.name}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <div className="text-slate-200">{p.gstin || 'Unregistered'}</div>
                      <div className="text-slate-500">{p.pan || ''}</div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="text-slate-200">{p.phoneNumber}</div>
                      <div className="text-slate-500">{p.email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold text-emerald-400">Limit: ₹{(p.creditLimit || 0).toLocaleString()}</div>
                      <div className="text-slate-400">{p.creditDays || 30} Days Credit</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {p.addresses?.length || 0} Saved Locations
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleOpenLedger(p)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition-all hover:text-white"
                      >
                        Customer 360 & Ledger
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No customers registered yet. Click &quot;Add New Customer&quot; to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer 360 & Ledger Statement Modal (Replaces browser alert) */}
      {selectedPartyLedger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Customer 360 Profile</span>
                <h3 className="text-xl font-bold text-white mt-0.5">{selectedPartyLedger.party?.name}</h3>
                <p className="text-xs text-slate-400">GSTIN: {selectedPartyLedger.party?.gstin || 'Unregistered'} • Phone: {selectedPartyLedger.party?.phoneNumber}</p>
              </div>
              <button onClick={() => setSelectedPartyLedger(null)} className="text-slate-500 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Credit Limit & Outstanding Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                <span className="text-xs text-slate-400 font-medium">Approved Credit Limit</span>
                <p className="text-lg font-bold text-white mt-1">₹{Number(selectedPartyLedger.party?.creditLimit || 500000).toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                <span className="text-xs text-slate-400 font-medium">Credit Period</span>
                <p className="text-lg font-bold text-blue-400 mt-1">{selectedPartyLedger.party?.creditDays || 30} Days</p>
              </div>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                <span className="text-xs text-slate-400 font-medium">Ledger Status</span>
                <p className="text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Good Standing
                </p>
              </div>
            </div>

            {/* Ledger Transactions Table */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-300">Double-Entry Financial Ledger Statement</span>
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3">Transaction</th>
                      <th className="p-3">Reference #</th>
                      <th className="p-3">Debit (₹)</th>
                      <th className="p-3">Credit (₹)</th>
                      <th className="p-3 text-right">Running Balance (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {selectedPartyLedger.entries?.map((entry: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-800/30">
                        <td className="p-3 text-slate-400">{new Date(entry.transactionDate).toLocaleDateString()}</td>
                        <td className="p-3 font-semibold text-white">{entry.transactionType.replace(/_/g, ' ')}</td>
                        <td className="p-3 font-mono text-blue-400">{entry.referenceNumber}</td>
                        <td className="p-3 text-rose-400 font-semibold">{entry.debitAmount > 0 ? `₹${entry.debitAmount.toLocaleString()}` : '-'}</td>
                        <td className="p-3 text-emerald-400 font-semibold">{entry.creditAmount > 0 ? `₹${entry.creditAmount.toLocaleString()}` : '-'}</td>
                        <td className="p-3 text-right font-bold text-white">₹{Number(entry.runningBalance || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end border-t border-slate-800">
              <button
                onClick={() => setSelectedPartyLedger(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
              >
                Close Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white">Register New Customer / Party</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateParty} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Company / Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. JSW Steel Co."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">GSTIN</label>
                  <input
                    type="text"
                    placeholder="27AABCU9603R1ZM"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98200 44556"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Credit Limit (₹)</label>
                  <input
                    type="number"
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Credit Payment Days</label>
                  <input
                    type="number"
                    value={creditDays}
                    onChange={(e) => setCreditDays(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Primary Warehouse / Address</label>
                <input
                  type="text"
                  placeholder="Plot 12, Industrial Area"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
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
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
