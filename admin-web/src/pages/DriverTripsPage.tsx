import React, { useState } from 'react';
import { Truck, CheckCircle2, MapPin, Calendar, ArrowRight, Clock, ShieldCheck } from 'lucide-react';

export const DriverTripsPage: React.FC = () => {
  const [trips] = useState([
    {
      id: 'trp-1',
      tripNumber: 'TRP-20261123-A1F9',
      date: 'Today, 08:30 AM',
      consignor: 'Tata Steel Tubes Division',
      route: 'Vashi CFS -> Chakan MIDC, Pune',
      distanceKm: 128,
      status: 'IN_TRANSIT',
      fare: '₹14,750',
      weight: '14.5 MT'
    },
    {
      id: 'trp-2',
      tripNumber: 'TRP-20261122-C8D2',
      date: '22 Nov 2026',
      consignor: 'Reliance Retail Logistics',
      route: 'Panvel Hub -> Bhiwandi Cluster',
      distanceKm: 64,
      status: 'DELIVERED',
      fare: '₹8,500',
      weight: '8.2 MT'
    },
    {
      id: 'trp-3',
      tripNumber: 'TRP-20261120-F1A3',
      date: '20 Nov 2026',
      consignor: 'Amazon Transportation India',
      route: 'JNPT Port -> Kurla Rail Goods Shed',
      distanceKm: 52,
      status: 'DELIVERED',
      fare: '₹7,200',
      weight: '6.0 MT'
    }
  ]);

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-1">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-400" />
          <span>Completed & Assigned Trips</span>
        </h2>
        <p className="text-xs text-slate-400">
          History of goods dispatches, verified delivery handovers and trip settlements.
        </p>
      </div>

      <div className="space-y-3">
        {trips.map((trip) => (
          <div key={trip.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-blue-400">{trip.tripNumber}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                trip.status === 'IN_TRANSIT'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                {trip.status === 'IN_TRANSIT' ? '● RUNNING' : '✓ DELIVERED'}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-white">{trip.consignor}</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{trip.route}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">Distance</span>
                <span className="font-semibold text-slate-200">{trip.distanceKm} KM</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Payload</span>
                <span className="font-semibold text-slate-200">{trip.weight}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Trip Value</span>
                <span className="font-bold text-emerald-400">{trip.fare}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
