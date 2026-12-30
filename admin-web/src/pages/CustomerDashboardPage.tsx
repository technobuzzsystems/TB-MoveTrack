import React, { useState } from 'react';
import { 
  Package, 
  Truck, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Search, 
  ChevronRight, 
  FileText, 
  ShieldCheck, 
  CreditCard,
  Navigation,
  ArrowUpRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CustomerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchCode, setSearchCode] = useState('');

  const [activeShipments] = useState([
    {
      id: 'shp-1',
      trackingCode: 'TRK-20261123-A1F9',
      orderDate: '23 Nov 2026, 08:30 AM',
      origin: 'Vashi CFS Yard, Navi Mumbai',
      destination: 'Chakan MIDC Phase 2, Pune',
      goods: 'Industrial Steel Pipes (12m bundle)',
      weight: '14,500 KG',
      status: 'IN_TRANSIT',
      estimatedArrival: 'Today, 03:45 PM',
      vehicle: 'MH04-HY-6622 (Tata Signa Heavy)',
      driver: 'Vikram Shinde (+91 98770 11223)',
      ewayBill: '271099881123',
      currentLocation: 'Khalapur Expressway Toll (KM 42)'
    },
    {
      id: 'shp-2',
      trackingCode: 'TRK-20261122-C8D2',
      orderDate: '22 Nov 2026',
      origin: 'BKC Industrial Zone, Mumbai',
      destination: 'Bhiwandi Logistics Hub',
      goods: 'Corrugated Steel Sheets',
      weight: '8,200 KG',
      status: 'DELIVERED',
      estimatedArrival: 'Delivered on 22 Nov, 04:30 PM',
      vehicle: 'MH04-ET-7711 (Eicher 14ft)',
      driver: 'Gurmeet Singh (+91 98221 44556)',
      ewayBill: '271099774412',
      currentLocation: 'Signed by Store Manager'
    }
  ]);

  const [selectedShipment, setSelectedShipment] = useState<any>(activeShipments[0]);

  return (
    <div className="space-y-6">
      {/* Top Welcome & KPI Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Total Active Consignments</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-white font-mono">1</span>
            <span className="text-xs text-amber-400 font-medium">In Transit on Road</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Delivered This Month</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-white font-mono">14</span>
            <span className="text-xs text-emerald-400 font-medium">100% On-Time</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block">Outstanding Ledger Due</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-rose-400 font-mono">₹18,040</span>
            <span className="text-xs text-slate-400">Within Credit Days</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 block">Approved Credit Limit</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-bold text-white font-mono">₹5,00,000</span>
            <span className="text-[11px] text-emerald-400 font-semibold">96% Available</span>
          </div>
        </div>
      </div>

      {/* Main Track & Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Shipment List */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-400" />
              <span>Consignments & Dispatches</span>
            </h3>
            <button
              onClick={() => navigate('/portal/book')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              <span>+ New Booking</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by LR or tracking code..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-3">
            {activeShipments.map((shp) => {
              const isSelected = selectedShipment?.id === shp.id;
              return (
                <div
                  key={shp.id}
                  onClick={() => setSelectedShipment(shp)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/40 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-bold text-emerald-400">{shp.trackingCode}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      shp.status === 'IN_TRANSIT'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {shp.status === 'IN_TRANSIT' ? '● ON ROAD' : '✓ DELIVERED'}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-white truncate">{shp.goods}</div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{shp.origin} → {shp.destination}</div>
                  
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 pt-2 border-t border-slate-800/60">
                    <span>{shp.weight}</span>
                    <span className="text-slate-300 font-medium">{shp.vehicle.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Live Visual Consignment Journey */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {selectedShipment ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white font-mono">{selectedShipment.trackingCode}</h3>
                    <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-full">
                      {selectedShipment.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Booked on {selectedShipment.orderDate} • E-Way Bill #{selectedShipment.ewayBill}</p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Estimated Arrival</span>
                  <span className="text-sm font-bold text-emerald-400">{selectedShipment.estimatedArrival}</span>
                </div>
              </div>

              {/* Waypoint Step Timeline */}
              <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
                  <span>LIVE GEOSPATIAL TRANSIT TIMELINE</span>
                  <span className="text-emerald-400 flex items-center gap-1 font-mono">
                    <Navigation className="w-3.5 h-3.5 animate-pulse" />
                    GPS Telematics Connected
                  </span>
                </div>

                <div className="space-y-5 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-500/30">
                  <div className="relative">
                    <div className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-[10px] absolute -left-6 top-0">
                      ✓
                    </div>
                    <div className="text-xs font-semibold text-slate-400">DISPATCHED FROM ORIGIN</div>
                    <div className="text-sm font-bold text-white">{selectedShipment.origin}</div>
                    <div className="text-xs text-slate-400">Security Gate pass verified & weighbridge cleared</div>
                  </div>

                  <div className="relative">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-[10px] absolute -left-6 top-0 animate-ping" />
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-[10px] absolute -left-6 top-0">
                      ●
                    </div>
                    <div className="text-xs font-semibold text-amber-400">CURRENT VEHICLE POSITION</div>
                    <div className="text-sm font-bold text-white">{selectedShipment.currentLocation}</div>
                    <div className="text-xs text-slate-400">Cruising Speed: 52 km/h • On-Time Schedule</div>
                  </div>

                  <div className="relative">
                    <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 flex items-center justify-center font-bold text-[10px] absolute -left-6 top-0">
                      3
                    </div>
                    <div className="text-xs font-semibold text-slate-400">FINAL DESTINATION YARD</div>
                    <div className="text-sm font-bold text-slate-300">{selectedShipment.destination}</div>
                    <div className="text-xs text-slate-500">Scheduled for unloading with verified digital POD</div>
                  </div>
                </div>
              </div>

              {/* Vehicle & Driver Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Assigned Vehicle</span>
                  <div className="text-sm font-bold text-white font-mono">{selectedShipment.vehicle}</div>
                  <p className="text-xs text-slate-400">Max Payload 16 MT • GPS Integrated</p>
                </div>

                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Assigned Driver Contact</span>
                  <div className="text-sm font-bold text-white">{selectedShipment.driver}</div>
                  <p className="text-xs text-emerald-400">Available for transit coordination</p>
                </div>
              </div>
            </>
          ) : (
            <div className="py-20 text-center text-slate-400 text-sm">
              Select a consignment to view its live tracking radar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
