import React, { useState } from 'react';
import { 
  Package, 
  MapPin, 
  Truck, 
  Calculator, 
  CheckCircle2, 
  ArrowRight, 
  FileText, 
  ShieldCheck,
  Building2,
  Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CustomerBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [pickupCity, setPickupCity] = useState('Mumbai (Vashi CFS)');
  const [dropCity, setDropCity] = useState('Pune (Chakan MIDC)');
  const [goodsType, setGoodsType] = useState('Steel Tubes & Coils');
  const [weightKg, setWeightKg] = useState(14000);
  const [selectedVehicleType, setSelectedVehicleType] = useState('TRUCK_OPEN_16T');
  const [declaredValue, setDeclaredValue] = useState(450000);
  const [notes, setNotes] = useState('Requires tarpaulin cover and heavy-duty lashing belts.');
  
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fare estimation logic
  const estDistanceKm = 128;
  const ratePerKm = selectedVehicleType === 'TWO_WHEELER' ? 12 : selectedVehicleType === 'TATA_ACE' ? 22 : selectedVehicleType === 'PICKUP' ? 28 : selectedVehicleType === 'CONTAINER_14FT' ? 45 : 75;
  const baseFreight = estDistanceKm * ratePerKm;
  const loadingCharges = 1500;
  const gst = Math.round((baseFreight + loadingCharges) * 0.18);
  const totalQuote = baseFreight + loadingCharges + gst;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setBookingSuccess({
        bookingId: `BK-202611-${Math.floor(1000 + Math.random() * 9000)}`,
        pickupCity,
        dropCity,
        goodsType,
        weightKg,
        totalQuote,
        vehicleType: selectedVehicleType,
        date: new Date().toLocaleDateString('en-IN')
      });
      setIsSubmitting(false);
    }, 700);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <Truck className="w-6 h-6 text-emerald-400" />
          <span>Book Goods Transportation / Freight Indent</span>
        </h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Submit freight requirement, calculate instant distance-based tariff quotes, and dispatch dedicated vehicles.
        </p>
      </div>

      {bookingSuccess ? (
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-xl space-y-5 text-center animate-fade-in">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Freight Indent Confirmed!</h3>
            <p className="text-xs text-slate-400 mt-1">Booking Reference: <span className="font-mono text-emerald-400 font-bold">{bookingSuccess.bookingId}</span></p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-left text-xs space-y-2 max-w-lg mx-auto">
            <div className="flex justify-between">
              <span className="text-slate-400">Route:</span>
              <span className="text-white font-semibold">{bookingSuccess.pickupCity} → {bookingSuccess.dropCity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Consignment:</span>
              <span className="text-white font-semibold">{bookingSuccess.goodsType} ({bookingSuccess.weightKg.toLocaleString()} KG)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Estimated Freight (GST 18% incl):</span>
              <span className="text-emerald-400 font-bold font-mono">₹{bookingSuccess.totalQuote.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-2">
              <span className="text-slate-400">Status:</span>
              <span className="text-amber-400 font-semibold">Allocating Nearest Radar Fleet Unit</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setBookingSuccess(null)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
            >
              Book Another Shipment
            </button>
            <button
              onClick={() => navigate('/portal')}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20"
            >
              Track in Consignment Hub
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {/* Pickup & Destination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pickup Origin Address *</span>
              </label>
              <input
                type="text"
                required
                value={pickupCity}
                onChange={(e) => setPickupCity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Delivery Consignee Destination *</span>
              </label>
              <input
                type="text"
                required
                value={dropCity}
                onChange={(e) => setDropCity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          {/* Commodity and Payload */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Goods Commodity *</label>
              <input
                type="text"
                required
                value={goodsType}
                onChange={(e) => setGoodsType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Total Weight (KG) *</label>
              <input
                type="number"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Invoice Declared Value (₹) *</label>
              <input
                type="number"
                required
                value={declaredValue}
                onChange={(e) => setDeclaredValue(Number(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
              />
            </div>
          </div>

          {/* Vehicle Type Selection */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-2">Select Required Commercial Vehicle Class</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'TATA_ACE', label: 'Tata Ace (Chhota Hathi)', capacity: '750 KG', rate: '₹22/KM' },
                { id: 'PICKUP', label: '8ft Pickup / Bolero', capacity: '1,250 KG', rate: '₹28/KM' },
                { id: 'CONTAINER_14FT', label: 'Container Truck 14ft', capacity: '3,500 KG', rate: '₹45/KM' },
                { id: 'TRUCK_OPEN_16T', label: 'Heavy Open Truck (16T)', capacity: '16,000 KG', rate: '₹75/KM' },
              ].map((veh) => {
                const isSelected = selectedVehicleType === veh.id;
                return (
                  <div
                    key={veh.id}
                    onClick={() => setSelectedVehicleType(veh.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/50 shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-xs text-white">{veh.label}</div>
                    <div className="text-[11px] text-slate-400 mt-1">Cap: {veh.capacity}</div>
                    <div className="text-[11px] font-mono text-emerald-400 font-semibold mt-0.5">{veh.rate}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Fare Estimation Engine */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-emerald-400" />
                <span>Instant Freight Quotation Breakdown</span>
              </span>
              <span className="text-slate-400 font-mono">Distance: ~{estDistanceKm} KM</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-800 text-slate-400">
              <div>Base Rate: <span className="font-mono text-white">₹{baseFreight.toLocaleString()}</span></div>
              <div>Loading & Gate: <span className="font-mono text-white">₹{loadingCharges.toLocaleString()}</span></div>
              <div>GST (18%): <span className="font-mono text-white">₹{gst.toLocaleString()}</span></div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-sm font-bold">
              <span className="text-white">Estimated Payable Freight:</span>
              <span className="text-emerald-400 font-mono text-base">₹{totalQuote.toLocaleString()}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Special Dispatch / Handling Instructions</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/portal')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting Indent...' : 'Confirm Freight Booking'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
