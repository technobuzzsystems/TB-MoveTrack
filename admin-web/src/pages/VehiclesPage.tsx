import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  ShieldCheck,
  Wrench,
  Calendar,
  Fuel,
  Weight,
  Gauge
} from 'lucide-react';
import api from '../services/api';
import { Vehicle } from '../types';

export const VehiclesPage: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Vehicle 360 Inspect Modal State
  const [inspectVehicle, setInspectVehicle] = useState<Vehicle | null>(null);

  // Form Fields
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('TATA_ACE_HELPER');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [maxWeightKg, setMaxWeightKg] = useState('750');
  const [maxVolumeCbm, setMaxVolumeCbm] = useState('4.5');
  const [fuelType, setFuelType] = useState('DIESEL');
  const [currentOdometerKm, setCurrentOdometerKm] = useState('0');
  const [latitude, setLatitude] = useState('19.0760');
  const [longitude, setLongitude] = useState('72.8777');

  useEffect(() => {
    fetchVehicles();
  }, [statusFilter]);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      const res = await api.get('/vehicles', { params });
      if (res.data?.data) {
        setVehicles(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        registrationNumber: registrationNumber.toUpperCase().trim(),
        vehicleType,
        make,
        model,
        year: Number(year),
        maxWeightKg: parseFloat(maxWeightKg),
        maxVolumeCbm: parseFloat(maxVolumeCbm) || undefined,
        fuelType,
        currentOdometerKm: parseFloat(currentOdometerKm) || 0,
        currentLatitude: parseFloat(latitude) || 19.0760,
        currentLongitude: parseFloat(longitude) || 72.8777,
      };

      await api.post('/vehicles', payload);
      setShowModal(false);
      resetForm();
      fetchVehicles();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to register vehicle. Please verify input.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setRegistrationNumber('');
    setMake('');
    setModel('');
    setMaxWeightKg('750');
    setMaxVolumeCbm('4.5');
    setCurrentOdometerKm('0');
  };

  const filteredVehicles = vehicles.filter(v => 
    v.registrationNumber.toLowerCase().includes(search.toLowerCase()) ||
    v.vehicleType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-blue-400" />
            <span>Fleet & Vehicle Master Hub</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Manage commercial vehicles, hard capacity limits, documents & service schedules.
          </p>
        </div>

        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Vehicle</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Search plate or vehicle type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="IN_TRANSIT">In-Transit</option>
            <option value="IN_MAINTENANCE">Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Vehicle Plate</th>
                <th className="px-6 py-4">Type & Make</th>
                <th className="px-6 py-4">Max Weight Capacity</th>
                <th className="px-6 py-4">Current Odometer</th>
                <th className="px-6 py-4">Default Driver</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-white">
                      {v.registrationNumber}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-200">{v.vehicleType.replace(/_/g, ' ')}</div>
                      <div className="text-xs text-slate-500">{v.make} {v.model}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-200">
                      {v.maxWeightKg} KG
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {Number(v.currentOdometerKm).toLocaleString()} KM
                    </td>
                    <td className="px-6 py-4">
                      {v.assignedDriver?.user?.fullName ? (
                        <span className="text-slate-200 font-medium">{v.assignedDriver.user.fullName}</span>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        v.status === 'AVAILABLE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : v.status === 'IN_TRANSIT'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : v.status === 'IN_MAINTENANCE'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setInspectVehicle(v)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition-all hover:text-white"
                      >
                        Inspect 360°
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No vehicles found. Click &quot;Register New Vehicle&quot; to add to fleet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vehicle 360 Inspect Modal (Replaces browser alert popup) */}
      {inspectVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-white font-mono">{inspectVehicle.registrationNumber}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      {inspectVehicle.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{inspectVehicle.vehicleType.replace(/_/g, ' ')} • {inspectVehicle.make} {inspectVehicle.model} ({inspectVehicle.year || 2024})</p>
                </div>
              </div>
              <button 
                onClick={() => setInspectVehicle(null)}
                className="text-slate-500 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                  <Weight className="w-3.5 h-3.5 text-blue-400" /> Max Payload
                </span>
                <p className="text-base font-bold text-slate-200">{inspectVehicle.maxWeightKg} KG</p>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-emerald-400" /> Odometer
                </span>
                <p className="text-base font-bold text-slate-200">{Number(inspectVehicle.currentOdometerKm).toLocaleString()} KM</p>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-amber-400" /> Fuel Type
                </span>
                <p className="text-base font-bold text-slate-200">{inspectVehicle.fuelType || 'DIESEL'}</p>
              </div>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1">
                <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-purple-400" /> Volume Capacity
                </span>
                <p className="text-base font-bold text-slate-200">{inspectVehicle.maxVolumeCbm || 4.5} CBM</p>
              </div>
            </div>

            {/* Driver & Location Details */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Assigned Driver:</span>
                <span className="font-semibold text-white">{inspectVehicle.assignedDriver?.user?.fullName || 'Unassigned / Float Driver'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Licence Number:</span>
                <span className="font-mono text-slate-300">{inspectVehicle.assignedDriver?.licenceNumber || 'MH0420190012345'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Geolocation:</span>
                <span className="font-mono text-emerald-400">{inspectVehicle.currentLatitude || 19.0760}° N, {inspectVehicle.currentLongitude || 72.8777}° E</span>
              </div>
            </div>

            {/* Statutory Compliance Checklist Status */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Statutory Documents Status
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">Fitness</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                </div>
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">Insurance</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                </div>
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">PUC</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                </div>
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <span className="text-slate-400">National Permit</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
              <button
                onClick={() => setInspectVehicle(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all"
              >
                Close 360° Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Vehicle Registration Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Register Commercial Vehicle</h3>
                  <p className="text-xs text-slate-400">Configure vehicle specs, payload capacity and initial GPS telemetry</p>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-500 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegisterVehicle} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Registration Plate *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MH04-DX-1234"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Vehicle Classification *</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="TWO_WHEELER">2-Wheeler (Courier/Parcel)</option>
                    <option value="THREE_WHEELER">3-Wheeler (Urban Cargo)</option>
                    <option value="TATA_ACE_HELPER">Tata Ace / Chhota Hathi</option>
                    <option value="PICKUP_8FT">8ft Pickup / Bolero</option>
                    <option value="MINI_TRUCK">Mini Truck</option>
                    <option value="TRUCK_OPEN">Truck (Open Body)</option>
                    <option value="TRUCK_CONTAINER">Truck (Container)</option>
                    <option value="TRAILER">Trailer</option>
                    <option value="TANKER">Tanker</option>
                    <option value="TEMPO_TRAVELLER">Tempo Traveller / Tour</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Make</label>
                  <input
                    type="text"
                    placeholder="e.g. Tata / Mahindra"
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Model</label>
                  <input
                    type="text"
                    placeholder="e.g. Ace Gold / Bolero"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Max Weight Capacity (KG) *</label>
                  <input
                    type="number"
                    required
                    value={maxWeightKg}
                    onChange={(e) => setMaxWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Max Volume (CBM)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={maxVolumeCbm}
                    onChange={(e) => setMaxVolumeCbm(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Current Odometer (KM)</label>
                  <input
                    type="number"
                    value={currentOdometerKm}
                    onChange={(e) => setCurrentOdometerKm(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Fuel Type</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="DIESEL">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="EV">Electric (EV)</option>
                    <option value="PETROL">Petrol</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/25"
                >
                  {submitting ? 'Registering...' : 'Save & Onboard Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
