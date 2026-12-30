import React, { useState } from 'react';
import { 
  FileCheck2, 
  Camera, 
  CheckCircle2, 
  PenTool, 
  Upload, 
  ShieldCheck, 
  Clock, 
  UserCheck 
} from 'lucide-react';
import api from '../services/api';

export const DriverPodPage: React.FC = () => {
  const [recipientName, setRecipientName] = useState('Sanjay Shinde (Store Manager)');
  const [recipientPhone, setRecipientPhone] = useState('+91 98230 45678');
  const [remarks, setRemarks] = useState('All 18 tons unloaded in sound condition without dent or loss.');
  const [packagesDelivered, setPackagesDelivered] = useState(12);
  const [sealIntact, setSealIntact] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPod, setSubmittedPod] = useState<any | null>(null);

  const handleSubmitPod = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmittedPod({
        id: `pod-${Date.now()}`,
        podNumber: `POD-202611-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toLocaleString('en-IN'),
        recipientName,
        recipientPhone,
        packagesDelivered,
        sealIntact,
        remarks,
        verificationHash: 'SHA256:7f9a8b21c4e65d'
      });
      setSubmitting(false);
    }, 700);
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-1">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-emerald-400" />
          <span>Proof of Delivery (POD) & Handover</span>
        </h2>
        <p className="text-xs text-slate-400">
          Capture consignee signature, package verification, and seal integrity for delivery confirmation.
        </p>
      </div>

      {submittedPod ? (
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-sm space-y-4 text-center animate-fade-in">
          <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="text-base font-bold text-white block">Consignment Handed Over</span>
            <span className="text-xs font-mono text-emerald-400 font-bold">{submittedPod.podNumber}</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Recipient:</span>
              <span className="text-white font-semibold">{submittedPod.recipientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Delivery Time:</span>
              <span className="text-slate-300 font-mono">{submittedPod.timestamp}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Container Seal:</span>
              <span className="text-emerald-400 font-bold">Verified Intact ✓</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-1.5">
              <span className="text-slate-400">Digital Audit Key:</span>
              <span className="font-mono text-slate-400 text-[10px]">{submittedPod.verificationHash}</span>
            </div>
          </div>

          <button
            onClick={() => setSubmittedPod(null)}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold"
          >
            Create Another Handover Entry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitPod} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Consignee Receiver Name *
            </label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Receiver Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Packages Unloaded
              </label>
              <input
                type="number"
                value={packagesDelivered}
                onChange={(e) => setPackagesDelivered(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono"
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sealIntact}
                  onChange={(e) => setSealIntact(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-0"
                />
                <span className="text-[11px]">Vehicle Seal Intact</span>
              </label>
            </div>
          </div>

          {/* Receiver Signature Pad Mock */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Customer Signature on Screen</span>
              <span className="text-amber-400 text-[10px] flex items-center gap-1">
                <PenTool className="w-3 h-3" />
                Sign with finger
              </span>
            </label>
            <div className="h-28 bg-slate-950 border border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 text-xs font-mono relative overflow-hidden group">
              <span className="italic opacity-60">✍ Sanjay Shinde (Signed at Chakan Site)</span>
              <div className="absolute right-2 bottom-2 text-[10px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Captured</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Delivery Remarks / Exceptions
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submitting ? 'Recording Handover...' : 'CONFIRM POD & CLOSE TRIP'}</span>
          </button>
        </form>
      )}
    </div>
  );
};
