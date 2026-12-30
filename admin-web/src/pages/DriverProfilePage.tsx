import React from 'react';
import { 
  User, 
  ShieldCheck, 
  Phone, 
  Mail, 
  CreditCard, 
  Calendar, 
  Award, 
  CheckCircle2, 
  FileBadge,
  Truck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DriverProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="bg-gradient-to-tr from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 shadow-sm text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white text-2xl font-black mx-auto shadow-lg shadow-amber-500/25 border-2 border-slate-800">
          {user?.fullName?.charAt(0) || 'D'}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">{user?.fullName || 'Vikram Shinde'}</h2>
          <p className="text-xs text-amber-400 font-medium">Commercial Heavy Transport Driver</p>
          <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 mt-1.5">
            <CheckCircle2 className="w-3 h-3" />
            Verified & KYC Compliant
          </span>
        </div>
      </div>

      {/* Driver License & Statutory Badges */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Statutory RTO Credentials
        </span>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400">Driving Licence:</span>
            <span className="font-mono font-bold text-blue-400">MH0120200055443</span>
          </div>

          <div className="flex justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400">Licence Class:</span>
            <span className="font-semibold text-white">TRANS / HGMV (Heavy)</span>
          </div>

          <div className="flex justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400">Validity Expiry:</span>
            <span className="text-emerald-400 font-semibold">22/07/2029 (Valid)</span>
          </div>

          <div className="flex justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400">Driving Experience:</span>
            <span className="text-white font-semibold">5+ Years Highway FTL</span>
          </div>
        </div>
      </div>

      {/* Assigned Vehicle */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Assigned Fleet Unit
        </span>

        <div className="flex items-center gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="font-mono font-bold text-white text-sm">MH04-HY-6622</div>
            <p className="text-[11px] text-slate-400">Tata Signa 2823.K • 16,000 KG Open Bed</p>
          </div>
        </div>
      </div>

      {/* Mobile App Privileges Granted by Admin */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-2.5">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
          Admin App Capabilities
        </span>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span>Add En-route Expenses:</span>
            <span className="text-emerald-400 font-bold">Enabled ✓</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Direct Consignee Calling:</span>
            <span className="text-emerald-400 font-bold">Enabled ✓</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Digital Proof of Delivery (POD):</span>
            <span className="text-emerald-400 font-bold">Enabled ✓</span>
          </div>
        </div>
      </div>
    </div>
  );
};
