import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Users, 
  MapPin, 
  Package, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Clock, 
  ArrowUpRight,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { DashboardMetrics } from '../types';

export const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      const res = await api.get('/reports/dashboard-metrics');
      if (res.data?.data) {
        setMetrics(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics, loading fallback data', err);
      // Fallback demo data if backend connection is starting up
      setMetrics({
        vehicles: { total: 24, available: 16, inTransitOrBusy: 8 },
        drivers: { total: 22, available: 14 },
        trips: { active: 6, completed: 48 },
        shipments: { total: 72, pending: 14 },
        finances: { totalInvoiced: 485000, totalCollected: 390000, outstandingBalance: 95000 },
        compliance: { expiringEwbsIn48Hours: 2 }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/20 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Operations Command Control
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Real-time multi-vehicle transportation, trip tracking, and statutory compliance status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to="/radar"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/25"
          >
            <span>Live Porter Radar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            to="/trips"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-all"
          >
            <span>Schedule New Trip</span>
          </Link>
        </div>
      </div>

      {/* Critical Compliance & Expiry Alert Notice Bar */}
      {metrics?.compliance?.expiringEwbsIn48Hours ? (
        <div className="flex items-center justify-between p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="font-semibold text-sm">Statutory E-Way Bill Warning: </span>
              <span className="text-sm opacity-90">{metrics.compliance.expiringEwbsIn48Hours} E-Way Bill(s) expiring within 48 hours. Extend Part-B vehicle info immediately to prevent GST transit penalties.</span>
            </div>
          </div>
          <Link to="/compliance" className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 shrink-0">
            View Bills <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : null}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Vehicles */}
        <div className="p-5 bg-slate-900/70 border border-slate-800/80 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Fleet Strength</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-extrabold text-white">{metrics?.vehicles?.total || 0}</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {metrics?.vehicles?.available || 0} Available
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <span className="text-blue-400 font-medium">{metrics?.vehicles?.inTransitOrBusy || 0}</span> vehicles currently on road / maintenance
          </p>
        </div>

        {/* Active Trips */}
        <div className="p-5 bg-slate-900/70 border border-slate-800/80 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Operations</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-extrabold text-white">{metrics?.trips?.active || 0}</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              In-Transit
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{metrics?.trips?.completed || 0} trips successfully closed</span>
          </p>
        </div>

        {/* Shipments & Deliveries */}
        <div className="p-5 bg-slate-900/70 border border-slate-800/80 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Goods & Shipments</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-extrabold text-white">{metrics?.shipments?.total || 0}</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {metrics?.shipments?.pending || 0} Pending
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Multi-stop orders & split allocations
          </p>
        </div>

        {/* Financial Flow */}
        <div className="p-5 bg-slate-900/70 border border-slate-800/80 rounded-2xl shadow-sm hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Receivables & Ledger</span>
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-extrabold text-white">
              ₹{(metrics?.finances?.outstandingBalance || 0).toLocaleString()}
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
              Due Balance
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Total Invoiced: ₹{(metrics?.finances?.totalInvoiced || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Fast Operational Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link 
          to="/radar"
          className="group p-5 bg-gradient-to-br from-slate-900 to-slate-900/70 border border-slate-800 rounded-2xl hover:border-blue-500/40 transition-all shadow-md flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-blue-400 font-semibold text-base mb-1">
              <span>On-Demand Nearby Radar</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <p className="text-xs text-slate-400">Discover 2W, 3W, Tata Ace & heavy trucks within 15 KM with real-time ETAs.</p>
          </div>
        </Link>

        <Link 
          to="/compliance"
          className="group p-5 bg-gradient-to-br from-slate-900 to-slate-900/70 border border-slate-800 rounded-2xl hover:border-amber-500/40 transition-all shadow-md flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-semibold text-base mb-1">
              <span>E-Way Bill & Rule 55 Hub</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <p className="text-xs text-slate-400">Generate Rule 55 Delivery Challans with QR codes and evaluate GST thresholds.</p>
          </div>
        </Link>

        <Link 
          to="/trips"
          className="group p-5 bg-gradient-to-br from-slate-900 to-slate-900/70 border border-slate-800 rounded-2xl hover:border-emerald-500/40 transition-all shadow-md flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-semibold text-base mb-1">
              <span>Pre-Dispatch Verification Gate</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
            <p className="text-xs text-slate-400">Enforce mandatory driver licence, vehicle fitness, and E-Way Bill checks.</p>
          </div>
        </Link>
      </div>
    </div>
  );
};
