import React, { useState } from 'react';
import { 
  Receipt, 
  Download, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Printer, 
  X,
  CreditCard
} from 'lucide-react';

export const CustomerInvoicesPage: React.FC = () => {
  const [invoices] = useState([
    {
      id: 'inv-1',
      invoiceNumber: 'INV-20261123-9F11',
      date: '23 Nov 2026',
      dueDate: '23 Dec 2026',
      tripNumber: 'TRP-20261123-A1F9',
      subTotal: 12500,
      tax: 2250,
      total: 14750,
      paid: 14750,
      balance: 0,
      status: 'PAID'
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-20261122-3A4B',
      date: '22 Nov 2026',
      dueDate: '22 Dec 2026',
      tripNumber: 'TRP-20261122-C8D2',
      subTotal: 28000,
      tax: 5040,
      total: 33040,
      paid: 15000,
      balance: 18040,
      status: 'PARTIALLY_PAID'
    }
  ]);

  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Receipt className="w-6 h-6 text-emerald-400" />
            <span>Tax Invoices & Freight Bills</span>
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Download statutory GST compliant tax invoices with point-to-point trip breakdown.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 border-b border-slate-800 font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Invoice #</th>
                <th className="px-6 py-4">Linked Trip</th>
                <th className="px-6 py-4">Date & Due</th>
                <th className="px-6 py-4">Total Amount (GST Incl.)</th>
                <th className="px-6 py-4">Outstanding Due</th>
                <th className="px-6 py-4">Payment Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-400">
                    {inv.tripNumber}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-200">{inv.date}</div>
                    <div className="text-slate-500 text-[11px]">Due: {inv.dueDate}</div>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-200">
                    ₹{inv.total.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-bold">
                    {inv.balance > 0 ? (
                      <span className="text-rose-400">₹{inv.balance.toLocaleString()}</span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Settled
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      inv.status === 'PAID'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-white rounded-lg text-xs font-semibold border border-slate-700 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View & Print</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Tax Invoice #{selectedInvoice.invoiceNumber}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button onClick={() => setSelectedInvoice(null)} className="text-slate-400 p-1 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs font-mono text-slate-300">
              <div className="flex justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="font-bold text-white text-sm">TB-MoveTrack Logistics Ltd.</div>
                  <div className="text-[11px] text-slate-400">GSTIN: 27AABCT9988C1ZR</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-400">{selectedInvoice.invoiceNumber}</div>
                  <div className="text-slate-400">{selectedInvoice.date}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">Billed Customer:</div>
                <div className="font-bold text-white">Tata Steel Tubes Division</div>
                <div className="text-[11px] text-slate-400">GSTIN: 27AAACT2727Q1ZB</div>
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Freight Transport (SAC 996511):</span>
                  <span className="font-bold text-white">₹{selectedInvoice.subTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GST (18%):</span>
                  <span className="text-slate-300">₹{selectedInvoice.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold">
                  <span className="text-emerald-400">Grand Total:</span>
                  <span className="text-emerald-400 font-mono">₹{selectedInvoice.total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-rose-400 pt-1">
                  <span>Balance Outstanding:</span>
                  <span className="font-bold">₹{selectedInvoice.balance.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
