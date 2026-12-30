import React, { useState, useEffect } from 'react';
import { Package, Plus, MapPin, Truck, Calendar, X, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { Shipment } from '../types';

export const ShipmentsPage: React.FC = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [parties, setParties] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  // Creation Form State
  const [partyId, setPartyId] = useState('');
  const [consignorName, setConsignorName] = useState('');
  const [pickupCity, setPickupCity] = useState('Mumbai');
  const [pickupState, setPickupState] = useState('Maharashtra');
  const [consigneeName, setConsigneeName] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('Pune');
  const [deliveryState, setDeliveryState] = useState('Maharashtra');
  const [goodsName, setGoodsName] = useState('');
  const [packageCount, setPackageCount] = useState('20');
  const [weightKg, setWeightKg] = useState('500');
  const [unitPrice, setUnitPrice] = useState('100');

  // Allocation Form State
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [allocatedPackages, setAllocatedPackages] = useState('20');
  const [allocatedWeightKg, setAllocatedWeightKg] = useState('500');

  useEffect(() => {
    fetchShipments();
    fetchPartiesAndVehicles();
  }, []);

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shipments');
      if (res.data?.data) {
        setShipments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPartiesAndVehicles = async () => {
    try {
      const [partyRes, vehRes] = await Promise.all([
        api.get('/parties'),
        api.get('/vehicles'),
      ]);
      if (partyRes.data?.data) setParties(partyRes.data.data);
      if (vehRes.data?.data) setVehicles(vehRes.data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/shipments', {
        partyId: partyId || (parties[0]?.id || 'sample-party-1'),
        consignorName,
        pickupAddressLine: 'Plot 4, Industrial Area',
        pickupCity,
        pickupState,
        pickupPincode: '400001',
        consigneeName,
        deliveryAddressLine: 'Sector 18, Logistic Park',
        deliveryCity,
        deliveryState,
        deliveryPincode: '411001',
        items: [
          {
            goodsName,
            packageCount: Number(packageCount),
            weightKg: parseFloat(weightKg),
            unit: 'BOXES',
            quantity: Number(packageCount),
            unitPrice: parseFloat(unitPrice),
          }
        ]
      });
      setShowCreateModal(false);
      fetchShipments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create shipment');
    }
  };

  const handleAllocateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment || !selectedVehicleId) return;

    try {
      await api.post(`/shipments/${selectedShipment.id}/allocations`, {
        vehicleId: selectedVehicleId,
        allocatedPackages: Number(allocatedPackages),
        allocatedWeightKg: parseFloat(allocatedWeightKg),
      });
      setShowAllocateModal(false);
      alert('Vehicle successfully allocated to shipment with capacity check passed!');
      fetchShipments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Vehicle allocation failed due to capacity limit or maintenance status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-400" />
            <span>Goods & Shipment Logistics Hub</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Consignment bookings, itemized cargo manifests, multi-vehicle split allocation and proof-of-delivery status.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Book New Shipment</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Shipment #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Route (Origin → Dest)</th>
                <th className="px-6 py-4">Cargo Weight & Pkgs</th>
                <th className="px-6 py-4">Declared Value</th>
                <th className="px-6 py-4">Allocated Vehicles</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {shipments.length > 0 ? (
                shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-blue-400">
                      {s.shipmentNumber}
                    </td>
                    <td className="px-6 py-4 font-medium text-white">
                      {s.party?.name || 'Customer'}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="text-slate-200 font-medium">{s.consignorName} ({s.pickupCity})</div>
                      <div className="text-slate-500">↓ {s.consigneeName} ({s.deliveryCity})</div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold text-slate-200">{s.totalWeightKg} KG</div>
                      <div className="text-slate-400">{s.totalPackages} Packages</div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-emerald-400">
                      ₹{Number(s.declaredValue).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {s.allocations && s.allocations.length > 0 ? (
                        <div className="space-y-1">
                          {s.allocations.map((a: any, idx: number) => (
                            <span key={idx} className="block text-slate-300">
                              {a.vehicle?.registrationNumber || 'Vehicle'} ({a.allocatedWeightKg} KG)
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-amber-400 text-xs italic">Unallocated</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => {
                          setSelectedShipment(s);
                          setAllocatedPackages(String(s.totalPackages));
                          setAllocatedWeightKg(String(s.totalWeightKg));
                          setShowAllocateModal(true);
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                      >
                        Allocate Vehicle
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No shipments found. Click &quot;Book New Shipment&quot; to create a consignment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Book Shipment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white">Book New Consignment Shipment</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateShipment} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Billing Customer *</label>
                <select
                  value={partyId}
                  onChange={(e) => setPartyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Consignor Name (Sender) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Industries"
                    value={consignorName}
                    onChange={(e) => setConsignorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Pickup City & State</label>
                  <input
                    type="text"
                    value={`${pickupCity}, ${pickupState}`}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Consignee Name (Receiver) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Prime Logistics Hub"
                    value={consigneeName}
                    onChange={(e) => setConsigneeName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Delivery City & State</label>
                  <input
                    type="text"
                    value={`${deliveryCity}, ${deliveryState}`}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Goods Description *</label>
                  <input
                    type="text"
                    required
                    placeholder="Steel Pipes / Auto Parts"
                    value={goodsName}
                    onChange={(e) => setGoodsName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Weight (KG) *</label>
                  <input
                    type="number"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Packages</label>
                  <input
                    type="number"
                    value={packageCount}
                    onChange={(e) => setPackageCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25"
                >
                  Create Shipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Multi-Vehicle Split Allocation Modal */}
      {showAllocateModal && selectedShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Allocate Vehicle Capacity</h3>
                <p className="text-xs text-slate-400">Shipment: {selectedShipment.shipmentNumber} • Total {selectedShipment.totalWeightKg} KG</p>
              </div>
              <button onClick={() => setShowAllocateModal(false)} className="text-slate-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAllocateVehicle} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Select Service Vehicle *</label>
                <select
                  required
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber} ({v.vehicleType}) - Max Capacity: {v.maxWeightKg} KG [{v.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Allocated Weight (KG) *</label>
                  <input
                    type="number"
                    required
                    value={allocatedWeightKg}
                    onChange={(e) => setAllocatedWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Allocated Packages *</label>
                  <input
                    type="number"
                    required
                    value={allocatedPackages}
                    onChange={(e) => setAllocatedPackages(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-xs text-blue-300">
                Vehicle capacity guard will automatically prevent assignment if the vehicle is overloaded or in maintenance.
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAllocateModal(false)}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25"
                >
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
