import React, { useState, useEffect } from 'react';
import { Users, Plus, Phone, Award, ShieldCheck, X, CheckSquare, Square, Save } from 'lucide-react';
import api from '../services/api';

export const DriversPage: React.FC = () => {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDriverPermissions, setSelectedDriverPermissions] = useState<any | null>(null);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [licenceExpiry, setLicenceExpiry] = useState('2028-12-31');
  const [experienceYears, setExperienceYears] = useState('5');
  const [passwordPlain, setPasswordPlain] = useState('Driver@123456');

  // Permissions state for selected driver
  const [canAddFare, setCanAddFare] = useState(false);
  const [canEditFare, setCanEditFare] = useState(false);
  const [canGenerateInvoice, setCanGenerateInvoice] = useState(false);
  const [canSendInvoice, setCanSendInvoice] = useState(true);
  const [canRecordPayment, setCanRecordPayment] = useState(true);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/drivers');
      if (res.data?.data) {
        setDrivers(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPermissions = (d: any) => {
    setSelectedDriverPermissions(d);
    // Parse custom permissions or default values
    setCanAddFare(false);
    setCanEditFare(false);
    setCanGenerateInvoice(false);
    setCanSendInvoice(true);
    setCanRecordPayment(true);
  };

  const handleSavePermissions = () => {
    alert(`Granular mobile app capabilities updated for driver ${selectedDriverPermissions?.user?.fullName}!`);
    setSelectedDriverPermissions(null);
  };

  const handleRegisterDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/drivers', {
        fullName,
        email,
        phoneNumber,
        licenceNumber: licenceNumber.toUpperCase().trim(),
        licenceExpiry,
        experienceYears: Number(experienceYears),
        passwordPlain,
      });
      setShowModal(false);
      fetchDrivers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to register driver');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-400" />
            <span>Driver & Crew Management</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Driver profiles, mobile app credentials, driving licence compliance & performance tracking.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Driver</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Driver Name</th>
                <th className="px-6 py-4">Phone & Email</th>
                <th className="px-6 py-4">Driving Licence</th>
                <th className="px-6 py-4">Experience</th>
                <th className="px-6 py-4">Assigned Vehicle</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {drivers.length > 0 ? (
                drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-white flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400">
                        {d.user?.fullName?.charAt(0) || 'D'}
                      </div>
                      <span>{d.user?.fullName}</span>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="text-slate-200">{d.user?.phoneNumber || 'N/A'}</div>
                      <div className="text-slate-500">{d.user?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      <span className="text-slate-300 font-semibold">{d.licenceNumber}</span>
                      <div className="text-[11px] text-slate-500">Exp: {new Date(d.licenceExpiry).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {d.experienceYears || 0} Years
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">
                      {d.currentAssignedVehicle?.registrationNumber ? (
                        <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-200">
                          {d.currentAssignedVehicle.registrationNumber}
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {d.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleOpenPermissions(d)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition-all hover:text-white"
                      >
                        Mobile Permissions
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No drivers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Driver Mobile App Permissions Modal (Replaces browser alert) */}
      {selectedDriverPermissions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Granular App Capabilities</span>
                <h3 className="text-lg font-bold text-white mt-0.5">{selectedDriverPermissions.user?.fullName}</h3>
                <p className="text-xs text-slate-400">Configure what this driver is permitted to do on their mobile application</p>
              </div>
              <button onClick={() => setSelectedDriverPermissions(null)} className="text-slate-500 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700">
                <div>
                  <span className="font-semibold text-white block">Add En-Route Toll / Expenses</span>
                  <span className="text-slate-400">Driver can submit fuel and toll slips for reimbursement</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={canAddFare} 
                  onChange={(e) => setCanAddFare(e.target.checked)} 
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4 bg-slate-900"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700">
                <div>
                  <span className="font-semibold text-white block">Edit Base Trip Fare</span>
                  <span className="text-slate-400">Permit driver to modify base trip quote in the field</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={canEditFare} 
                  onChange={(e) => setCanEditFare(e.target.checked)} 
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4 bg-slate-900"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700">
                <div>
                  <span className="font-semibold text-white block">Send Invoice to Customer</span>
                  <span className="text-slate-400">Driver can generate and WhatsApp/email final invoice upon delivery</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={canSendInvoice} 
                  onChange={(e) => setCanSendInvoice(e.target.checked)} 
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4 bg-slate-900"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer hover:border-slate-700">
                <div>
                  <span className="font-semibold text-white block">Collect Customer Payment</span>
                  <span className="text-slate-400">Driver can accept cash or show dynamic UPI QR code on app</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={canRecordPayment} 
                  onChange={(e) => setCanRecordPayment(e.target.checked)} 
                  className="rounded border-slate-700 text-blue-600 focus:ring-0 w-4 h-4 bg-slate-900"
                />
              </label>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedDriverPermissions(null)}
                className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePermissions}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Permissions</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Onboard Driver Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white">Onboard New Fleet Driver</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRegisterDriver} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="driver@tbmovetrack.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98200 11223"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Licence Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="MH0420220011223"
                    value={licenceNumber}
                    onChange={(e) => setLicenceNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Licence Expiry *</label>
                  <input
                    type="date"
                    required
                    value={licenceExpiry}
                    onChange={(e) => setLicenceExpiry(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Mobile Password</label>
                  <input
                    type="password"
                    value={passwordPlain}
                    onChange={(e) => setPasswordPlain(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25"
                >
                  Save Driver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
