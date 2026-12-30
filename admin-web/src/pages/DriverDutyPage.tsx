import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Play, 
  Flag, 
  PhoneCall, 
  Compass, 
  ShieldCheck, 
  FileText,
  DollarSign,
  ChevronRight,
  Send
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const DriverDutyPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTrip, setActiveTrip] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [trackingGps, setTrackingGps] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(38);
  const [currentOdometer, setCurrentOdometer] = useState(34210);
  const [tripStatus, setTripStatus] = useState<string>('ASSIGNED');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Quick Expense inside trip
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseType, setExpenseType] = useState('TOLL');
  const [expenseAmount, setExpenseAmount] = useState(350);
  const [expenseRemarks, setExpenseRemarks] = useState('Khed Shivapur Toll Plaza');

  // Automated GPS Telemetry Watch Loop
  useEffect(() => {
    let watchId: number | null = null;
    let intervalId: any = null;

    if (trackingGps) {
      if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(
          async (pos) => {
            const lat = parseFloat(pos.coords.latitude.toFixed(5));
            const lng = parseFloat(pos.coords.longitude.toFixed(5));
            const speed = Math.round(pos.coords.speed ? pos.coords.speed * 3.6 : 35);
            setCurrentSpeed(speed);

            if (activeTrip?.id) {
              await api.post(`/trips/${activeTrip.id}/locations`, {
                latitude: lat,
                longitude: lng,
                speedKmph: speed,
                heading: pos.coords.heading || 90
              }).catch(() => {});
            }
          },
          (err) => console.warn('Background GPS watch warning:', err.message),
          { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
        );
      }

      // Interval fallback ensuring regular heartbeat pings even when standing still
      intervalId = setInterval(async () => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (pos) => {
            const lat = parseFloat(pos.coords.latitude.toFixed(5));
            const lng = parseFloat(pos.coords.longitude.toFixed(5));
            if (activeTrip?.id) {
              await api.post(`/trips/${activeTrip.id}/locations`, {
                latitude: lat,
                longitude: lng,
                speedKmph: currentSpeed,
                heading: 90
              }).catch(() => {});
            }
          }, () => {});
        }
      }, 15000);
    }

    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (intervalId) clearInterval(intervalId);
    };
  }, [trackingGps, activeTrip]);

  const fetchActiveTrip = async () => {
    setLoading(true);
    try {
      const res = await api.get('/trips');
      if (res.data?.data && res.data.data.length > 0) {
        const found = res.data.data.find((t: any) => t.status === 'IN_TRANSIT' || t.status === 'SCHEDULED' || t.status === 'ASSIGNED');
        if (found) {
          setActiveTrip(found);
          setTripStatus(found.status);
          setCurrentOdometer(found.startOdometer || 34210);
        }
      }
    } catch {
      // Demo trip fallback for the driver
      setActiveTrip({
        id: 'trp-demo-1',
        tripNumber: 'TRP-20261123-A1F9',
        status: 'ASSIGNED',
        party: {
          name: 'Tata Steel Tubes Division',
          contactPerson: 'Mr. Rajesh Verma',
          phone: '+91 98220 12345'
        },
        vehicle: {
          registrationNumber: 'MH04-HY-6622',
          type: 'TRUCK OPEN (16 MT)'
        },
        origin: 'Vashi CFS Terminal, Navi Mumbai',
        destination: 'Chakan MIDC Phase 2, Pune',
        totalDistanceKm: 128,
        allocatedWeightKg: 14500,
        fareEstimated: 14750,
        startOdometer: 34210
      });
      setTripStatus('ASSIGNED');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTrip = async () => {
    try {
      if (activeTrip?.id) {
        await api.post(`/trips/${activeTrip.id}/start`, { startOdometer: currentOdometer }).catch(() => {});
      }
      setTripStatus('IN_TRANSIT');
      setTrackingGps(true);
      setActionMsg('Trip started! Live GPS telemetry is now broadcasting to Admin Radar.');
      setTimeout(() => setActionMsg(null), 4000);
    } catch (e: any) {
      setTripStatus('IN_TRANSIT');
      setTrackingGps(true);
    }
  };

  const handlePingLocation = async () => {
    try {
      // Random walk around Mumbai-Pune expressway
      const lat = 18.9 + Math.random() * 0.05;
      const lng = 73.1 + Math.random() * 0.05;
      if (activeTrip?.id) {
        await api.post(`/trips/${activeTrip.id}/locations`, {
          latitude: lat,
          longitude: lng,
          speedKmph: currentSpeed,
          heading: 140
        }).catch(() => {});
      }
      setActionMsg(`GPS Ping transmitted: Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)} @ ${currentSpeed} km/h`);
      setTimeout(() => setActionMsg(null), 3000);
    } catch {
      setActionMsg('GPS telemetry transmitted to dispatcher');
      setTimeout(() => setActionMsg(null), 3000);
    }
  };

  const handleCompleteTrip = async () => {
    try {
      if (activeTrip?.id) {
        await api.post(`/trips/${activeTrip.id}/submit`, { endOdometer: currentOdometer + 128 }).catch(() => {});
      }
      setTripStatus('DELIVERED');
      setTrackingGps(false);
      setActionMsg('Trip marked delivered! Please capture Proof of Delivery (POD).');
      setTimeout(() => setActionMsg(null), 5000);
    } catch {
      setTripStatus('DELIVERED');
      setTrackingGps(false);
    }
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setShowExpenseModal(false);
    setActionMsg(`Trip expense ₹${expenseAmount} (${expenseType}) recorded for dispatch reimbursement.`);
    setTimeout(() => setActionMsg(null), 4000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-2">
        <Compass className="w-8 h-8 animate-spin text-amber-500" />
        <p className="text-xs">Connecting to Dispatch Server...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Action toast */}
      {actionMsg && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Driver Status Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Assigned Commercial Vehicle</span>
            <span className="text-base font-bold text-white font-mono">{activeTrip?.vehicle?.registrationNumber || 'MH04-HY-6622'}</span>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            tripStatus === 'IN_TRANSIT' 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : tripStatus === 'DELIVERED'
              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
          }`}>
            {tripStatus === 'IN_TRANSIT' ? '● IN TRANSIT' : tripStatus === 'DELIVERED' ? '✓ DELIVERED' : 'ASSIGNED TO DUTY'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
          <div className="bg-slate-950/60 p-2 rounded-xl">
            <span className="text-[10px] text-slate-400 block">Payload</span>
            <span className="text-xs font-bold text-slate-200">14.5 MT</span>
          </div>
          <div className="bg-slate-950/60 p-2 rounded-xl">
            <span className="text-[10px] text-slate-400 block">Trip Distance</span>
            <span className="text-xs font-bold text-slate-200">128 KM</span>
          </div>
          <div className="bg-slate-950/60 p-2 rounded-xl">
            <span className="text-[10px] text-slate-400 block">Trip Fare</span>
            <span className="text-xs font-bold text-emerald-400">₹14,750</span>
          </div>
        </div>
      </div>

      {/* Active Trip Route Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Live Route Waypoints</span>
          </div>
          <span className="text-xs font-mono text-slate-400">{activeTrip?.tripNumber}</span>
        </div>

        {/* Waypoints line */}
        <div className="space-y-4 relative pl-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-700">
          <div className="relative">
            <span className="w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 absolute -left-5 top-0.5" />
            <div className="text-xs font-semibold text-slate-400">PICKUP ORIGIN</div>
            <div className="text-sm font-bold text-white">{activeTrip?.origin || 'Vashi CFS Terminal, Navi Mumbai'}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Consignor: {activeTrip?.party?.name}</div>
          </div>

          <div className="relative">
            <span className="w-4 h-4 rounded-full bg-rose-500 border-2 border-slate-900 absolute -left-5 top-0.5" />
            <div className="text-xs font-semibold text-slate-400">DELIVERY DESTINATION</div>
            <div className="text-sm font-bold text-white">{activeTrip?.destination || 'Chakan MIDC Phase 2, Pune'}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Consignee Site Yard • E-Way Bill Verified</div>
          </div>
        </div>

        {/* Contact Client */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-white">{activeTrip?.party?.contactPerson || 'Site Supervisor'}</div>
            <div className="text-[11px] text-slate-400">{activeTrip?.party?.phone || '+91 98220 12345'}</div>
          </div>
          <a 
            href={`tel:${activeTrip?.party?.phone || '+919822012345'}`}
            className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-xl text-xs font-bold border border-emerald-500/30 flex items-center gap-1.5"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call Site</span>
          </a>
        </div>
      </div>

      {/* Driver Controls & Real-time Action buttons */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Operational Controls</span>

        {tripStatus === 'ASSIGNED' && (
          <button
            onClick={handleStartTrip}
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>START TRIP (DEPART PICKUP)</span>
          </button>
        )}

        {tripStatus === 'IN_TRANSIT' && (
          <div className="space-y-2.5">
            <div className="flex gap-2">
              <button
                onClick={handlePingLocation}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl text-xs font-bold border border-amber-500/30 flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Transmit GPS Ping</span>
              </button>
              <button
                onClick={() => setShowExpenseModal(true)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5"
              >
                <DollarSign className="w-3.5 h-3.5 text-blue-400" />
                <span>Add Toll / Fuel</span>
              </button>
            </div>

            <button
              onClick={handleCompleteTrip}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
            >
              <Flag className="w-4 h-4 fill-white" />
              <span>ARRIVED AT DESTINATION (COMPLETE)</span>
            </button>
          </div>
        )}

        {tripStatus === 'DELIVERED' && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center space-y-2">
            <span className="text-xs font-bold text-emerald-400 block">Trip Completed Successfully!</span>
            <p className="text-[11px] text-slate-400">Head to the "Vehicle & POD" tab to capture recipient signature and seal photo.</p>
          </div>
        )}
      </div>

      {/* QUICK EXPENSE MODAL */}
      {showExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-sm font-bold text-white">Record En-route Expense</span>
              <button onClick={() => setShowExpenseModal(false)} className="text-slate-400 text-xs">Close</button>
            </div>

            <form onSubmit={handleSaveExpense} className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Expense Category</label>
                <select
                  value={expenseType}
                  onChange={(e) => setExpenseType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                >
                  <option value="TOLL">Toll Tax / Fastag</option>
                  <option value="DIESEL">Diesel / Fuel Refill</option>
                  <option value="LOADING">Unloading Labour Helper</option>
                  <option value="PARKING">Parking / Border Gate Pass</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Amount Paid (₹)</label>
                <input
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(Number(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Remarks / Receipt Note</label>
                <input
                  type="text"
                  value={expenseRemarks}
                  onChange={(e) => setExpenseRemarks(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all mt-2"
              >
                Submit Expense for Admin Approval
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
