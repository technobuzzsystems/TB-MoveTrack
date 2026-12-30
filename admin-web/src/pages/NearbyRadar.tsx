import React, { useState, useEffect } from 'react';
import { io as socketIO } from 'socket.io-client';
import { 
  Radio, 
  MapPin, 
  Truck, 
  Clock, 
  Navigation, 
  CheckCircle2, 
  Calendar, 
  Phone,
  ArrowRight,
  ShieldCheck,
  X,
  Compass,
  AlertCircle,
  Package,
  IndianRupee,
  Receipt
} from 'lucide-react';
import api from '../services/api';
import { Vehicle } from '../types';

export const NearbyRadar: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  // Search parameters
  const [latitude, setLatitude] = useState(19.0760);
  const [longitude, setLongitude] = useState(72.8777);
  const [radiusKm, setRadiusKm] = useState(15);
  const [selectedType, setSelectedType] = useState<string>('ALL');

  // Location detection state
  const [locationName, setLocationName] = useState('Mumbai Center (Default)');
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Dispatch & Pricing Modal State
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [pickupAddress, setPickupAddress] = useState('Bandra Kurla Complex, Gate 3, Mumbai');
  const [dropAddress, setDropAddress] = useState('Andheri East MIDC, Cross Road 12, Mumbai');
  const [estimatedDistanceKm, setEstimatedDistanceKm] = useState('14');
  const [cargoWeightKg, setCargoWeightKg] = useState('25');
  const [notes, setNotes] = useState('Urgent delivery - handle with care');

  // Pricing & Charge Calculation State
  const [pricingMode, setPricingMode] = useState<'AUTO_CALCULATED' | 'FIXED_CUSTOM'>('AUTO_CALCULATED');
  const [ratePerKm, setRatePerKm] = useState('25'); // default per-KM rate
  const [baseFare, setBaseFare] = useState('350');
  const [waitingCharges, setWaitingCharges] = useState('0');
  const [loadingCharges, setLoadingCharges] = useState('0');
  const [customTotalFare, setCustomTotalFare] = useState('700');
  
  const [dispatchStatus, setDispatchStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Map View Mode (Radar Blips vs Satellite/OpenStreetMap)
  const [mapMode, setMapMode] = useState<'RADAR' | 'STREET_MAP'>('RADAR');

  const vehicleCategories = [
    { label: 'All Fleet', value: 'ALL' },
    { label: '2-Wheeler (Courier)', value: 'TWO_WHEELER' },
    { label: '3-Wheeler (Urban)', value: 'THREE_WHEELER' },
    { label: 'Tata Ace (Chhota Hathi)', value: 'TATA_ACE_HELPER' },
    { label: '8ft Pickup / Bolero', value: 'PICKUP_8FT' },
    { label: 'Container Truck', value: 'TRUCK_CONTAINER' },
    { label: 'Heavy Open Truck', value: 'TRUCK_OPEN' },
    { label: 'Trailer & Tanker', value: 'TRAILER' },
  ];

  // Auto-calculated fare formula
  const calculatedFreight = pricingMode === 'AUTO_CALCULATED'
    ? Math.max(parseFloat(baseFare) || 0, (parseFloat(estimatedDistanceKm) || 0) * (parseFloat(ratePerKm) || 0)) +
      (parseFloat(waitingCharges) || 0) +
      (parseFloat(loadingCharges) || 0)
    : parseFloat(customTotalFare) || 0;

  const calculatedGst = Math.round(calculatedFreight * 0.18);
  const totalBilledAmount = calculatedFreight + calculatedGst;

  useEffect(() => {
    fetchNearbyVehicles();
  }, [selectedType, radiusKm, latitude, longitude]);

  // Real-time WebSocket connection to backend
  useEffect(() => {
    const socket = socketIO('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    socket.emit('join_radar');

    socket.on('vehicle_location_updated', (data: any) => {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === data.id || v.registrationNumber === data.registrationNumber
            ? { ...v, currentLatitude: data.currentLatitude, currentLongitude: data.currentLongitude }
            : v
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleUseMyLocation = () => {
    setDetectingGps(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      setDetectingGps(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = parseFloat(position.coords.latitude.toFixed(4));
        const userLng = parseFloat(position.coords.longitude.toFixed(4));
        setLatitude(userLat);
        setLongitude(userLng);
        
        let detectedAddress = `My Live Location (${userLat}°, ${userLng}°)`;
        try {
          // Free Nominatim reverse geocode to get actual street/area
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLat}&lon=${userLng}`);
          const geoData = await geoRes.json();
          if (geoData?.display_name) {
            detectedAddress = geoData.display_name.split(',').slice(0, 3).join(', ');
          }
        } catch {}

        setLocationName(detectedAddress);
        setPickupAddress(detectedAddress);
        setDropAddress(`Destination Hub, near ${detectedAddress.split(',')[0]}`);
        setDetectingGps(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setGpsError('Could not access live GPS. Please allow location permissions in your browser or select a city below.');
        setDetectingGps(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCitySelect = (cityName: string, lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
    setLocationName(cityName);
    setPickupAddress(`${cityName} Industrial Area`);
    setDropAddress(`${cityName} Logistics Distribution Hub`);
    setGpsError(null);
  };

  const fetchNearbyVehicles = async () => {
    setLoading(true);
    try {
      const params: any = {
        latitude,
        longitude,
        radiusKm,
      };
      if (selectedType !== 'ALL') {
        params.vehicleType = selectedType;
      }
      const res = await api.get('/vehicles/nearby', { params });
      if (res.data?.data?.vehicles) {
        setVehicles(res.data.data.vehicles);
        if (res.data.data.vehicles.length > 0 && !selectedVehicle) {
          setSelectedVehicle(res.data.data.vehicles[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching nearby vehicles', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDispatch = () => {
    if (!selectedVehicle) return;
    setDispatchStatus(null);

    // Sync pickup address with current active location name if not customized
    if (locationName && !locationName.includes('Mumbai Center (Default)')) {
      setPickupAddress(locationName);
      setDropAddress(`Destination Site, ${locationName.split(',')[0]} Area`);
    }

    // Adjust default rates by vehicle type
    if (selectedVehicle.vehicleType === 'TWO_WHEELER') {
      setBaseFare('120');
      setRatePerKm('12');
    } else if (selectedVehicle.vehicleType === 'THREE_WHEELER') {
      setBaseFare('250');
      setRatePerKm('18');
    } else if (selectedVehicle.vehicleType === 'TATA_ACE_HELPER') {
      setBaseFare('400');
      setRatePerKm('25');
    } else if (selectedVehicle.vehicleType === 'PICKUP_8FT') {
      setBaseFare('600');
      setRatePerKm('35');
    } else {
      setBaseFare('1200');
      setRatePerKm('65');
    }

    setShowDispatchModal(true);
  };

  const handleConfirmDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    setSubmitting(true);

    try {
      // 1. Create trip with assigned fare
      const tripRes = await api.post('/trips', {
        partyId: 'sample-party-1',
        vehicleId: selectedVehicle.id,
        driverId: selectedVehicle.assignedDriverId || 'd1',
        scheduledStartDate: new Date().toISOString(),
        startLocation: pickupAddress,
        endLocation: dropAddress,
        notes: `${notes} [Agreed Fare: ₹${totalBilledAmount} (Base: ₹${calculatedFreight} + 18% GST)]`,
      });

      // 2. Automatically generate the invoice directly so driver & admin see exact charged amount
      if (tripRes.data?.data?.id) {
        try {
          await api.post('/invoices/generate-from-trip', {
            tripId: tripRes.data.data.id,
            fixedTripRate: calculatedFreight,
            waitingCharges: parseFloat(waitingCharges) || 0,
            loadingCharges: parseFloat(loadingCharges) || 0,
            taxRatePercent: 18,
          });
        } catch (invErr) {
          console.warn('Trip created, invoice will be finalized on delivery', invErr);
        }
      }

      setDispatchStatus({
        success: true,
        message: `Order assigned to ${selectedVehicle.registrationNumber}! Fare of ₹${totalBilledAmount.toLocaleString()} (GST incl.) registered.`
      });

      setTimeout(() => {
        setShowDispatchModal(false);
        fetchNearbyVehicles();
      }, 1800);
    } catch (err: any) {
      setDispatchStatus({
        success: false,
        message: err.response?.data?.message || 'Dispatch failed: Check vehicle capacity or driver assignment.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-blue-400 animate-pulse" />
            <span>Porter On-Demand Fleet Radar</span>
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Discover real-time service vehicles near pickup point, evaluate distance, ETAs & dispatch with custom or calculated fares.
          </p>
        </div>

        {/* Quick Radius Selector & Live Location Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleUseMyLocation}
            disabled={detectingGps}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
          >
            <Navigation className={`w-3.5 h-3.5 ${detectingGps ? 'animate-spin' : ''}`} />
            <span>{detectingGps ? 'Detecting My GPS...' : 'Use My Live Location'}</span>
          </button>

          <button
            onClick={async () => {
              setLoading(true);
              try {
                // Update 4 demo vehicles in DB to cluster near user's current GPS location
                await Promise.all([
                  api.patch('/vehicles/location-sync', {
                    registrationNumber: 'MH01-DX-3399',
                    latitude: latitude + 0.005,
                    longitude: longitude + 0.003
                  }).catch(() => {}),
                  api.patch('/vehicles/location-sync', {
                    registrationNumber: 'MH04-AZ-9921',
                    latitude: latitude - 0.008,
                    longitude: longitude - 0.006
                  }).catch(() => {}),
                  api.patch('/vehicles/location-sync', {
                    registrationNumber: 'MH43-CV-1088',
                    latitude: latitude + 0.012,
                    longitude: longitude - 0.010
                  }).catch(() => {}),
                  api.patch('/vehicles/location-sync', {
                    registrationNumber: 'MH02-BW-4412',
                    latitude: latitude - 0.015,
                    longitude: longitude + 0.014
                  }).catch(() => {})
                ]);
                await fetchNearbyVehicles();
              } finally {
                setLoading(false);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white rounded-xl text-xs font-semibold border border-amber-500/30 transition-all"
            title="Teleport 4 fleet units around your current GPS coordinates for instant live dispatch testing"
          >
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            <span>Spawn Fleet Around Me</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Search Radius:</span>
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
              {[5, 10, 15, 25, 50].map((r) => (
                <button
                  key={r}
                  onClick={() => setRadiusKm(r)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    radiusKm === r ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {r} KM
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Location Picker Bar & Presets */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="text-slate-400">Current Pickup Point:</span>
          <span className="font-bold text-white font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
            {locationName}
          </span>
          <span className="text-slate-500 text-[11px] font-mono">
            ({latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E)
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-slate-500 text-[11px] font-medium mr-1">Quick Presets:</span>
          {[
            { name: 'Mumbai BKC', lat: 19.0680, lng: 72.8650 },
            { name: 'Navi Mumbai Vashi', lat: 19.0760, lng: 72.8777 },
            { name: 'Thane MIDC', lat: 19.2183, lng: 72.9781 },
            { name: 'Pune Chakan', lat: 18.7606, lng: 73.8567 },
            { name: 'Delhi NCR', lat: 28.6139, lng: 77.2090 },
            { name: 'Bengaluru Hub', lat: 12.9716, lng: 77.5946 },
          ].map((city) => (
            <button
              key={city.name}
              onClick={() => handleCitySelect(city.name, city.lat, city.lng)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                locationName === city.name
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {gpsError && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Vehicle Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {vehicleCategories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedType(cat.value)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedType === cat.value
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Visual Live Radar / Map View */}
      <div className="relative rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/40 border border-slate-800 overflow-hidden shadow-md">
        {/* Top Control Bar inside Map */}
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="font-bold text-white tracking-wide">Live Geospatial Radar • Active Radius: {radiusKm} KM</span>
            <span className="text-slate-400">({vehicles.length} fleet units transmitting GPS coordinates)</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-xl p-0.5">
              <button
                onClick={() => setMapMode('RADAR')}
                className={`px-3 py-1 rounded-lg font-semibold text-xs transition-all ${
                  mapMode === 'RADAR'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Radar View
              </button>
              <button
                onClick={() => setMapMode('STREET_MAP')}
                className={`px-3 py-1 rounded-lg font-semibold text-xs transition-all ${
                  mapMode === 'STREET_MAP'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Street Map
              </button>
            </div>
          </div>
        </div>

        {mapMode === 'RADAR' ? (
          <div className="relative h-64 overflow-hidden p-4 flex flex-col justify-between">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Concentric Radar Distance Rings */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-blue-500/10 pointer-events-none animate-ping" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-blue-500/15 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full border border-blue-500/25 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-blue-500/40 pointer-events-none" />

            {/* Center Pickup Point Pin */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20">
              <div className="p-2 bg-blue-600 rounded-full shadow-lg shadow-blue-500/50 text-white">
                <Compass className="w-4 h-4 animate-spin" />
              </div>
              <span className="text-[10px] font-bold text-blue-300 mt-1 bg-slate-950/95 px-2 py-0.5 rounded-full border border-blue-500/40 shadow-sm">
                Pickup Origin (19.0760° N, 72.8777° E)
              </span>
            </div>

            {/* Real Vehicle GPS Blips mapped relative to pickup center */}
            {vehicles.map((v) => {
              const vLat = parseFloat(v.currentLatitude as any) || 19.0760;
              const vLng = parseFloat(v.currentLongitude as any) || 72.8777;
              
              // Scale delta latitude & longitude to percentage offset from center (50%)
              const latDelta = (vLat - latitude);
              const lngDelta = (vLng - longitude);
              const leftPercent = Math.min(90, Math.max(10, 50 + lngDelta * 450));
              const topPercent = Math.min(85, Math.max(15, 50 - latDelta * 450));
              const isSelected = selectedVehicle?.id === v.id;

              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedVehicle(v)}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer group flex flex-col items-center transition-all duration-300"
                >
                  <div className={`p-1.5 rounded-full shadow-lg flex items-center justify-center transition-transform group-hover:scale-125 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 ring-4 ring-amber-400/30'
                      : v.status === 'AVAILABLE'
                      ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-500/40'
                      : 'bg-amber-500 text-slate-950 ring-2 ring-amber-500/40'
                  }`}>
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <div className={`text-[10px] font-mono font-bold mt-1 px-1.5 py-0.5 rounded shadow-md whitespace-nowrap border transition-all ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105'
                      : 'bg-slate-950/90 text-white border-slate-700 group-hover:border-slate-500'
                  }`}>
                    {v.registrationNumber} ({v.distanceKm || 0} km)
                  </div>
                </div>
              );
            })}

            {/* Bottom Legend */}
            <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 mt-auto">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Free / Available (Instant Dispatch)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Busy (On Trip)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Pickup Origin
                </span>
              </div>
              <span className="text-[11px] text-slate-500">Click any vehicle marker to inspect specs & set tariff</span>
            </div>
          </div>
        ) : (
          <div className="relative h-72 w-full overflow-hidden">
            {/* Embedded OpenStreetMap live iframe centered on current pickup coordinates */}
            <iframe
              title="OpenStreetMap Live GPS Track"
              width="100%"
              height="100%"
              frameBorder="0"
              scrolling="no"
              marginHeight={0}
              marginWidth={0}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${(longitude - 0.08).toFixed(4)}%2C${(latitude - 0.06).toFixed(4)}%2C${(longitude + 0.08).toFixed(4)}%2C${(latitude + 0.06).toFixed(4)}&layer=mapnik&marker=${latitude}%2C${longitude}`}
              className="w-full h-full filter invert hue-rotate-180 contrast-90 brightness-90"
            />
            <div className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md p-2 rounded-xl border border-slate-800 text-xs text-slate-200 z-10 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-500" />
              <span>Center: {locationName} ({latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E)</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Live Vehicles List & Interactive Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicles Column (2 Columns) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Showing nearest available vehicles within {radiusKm} KM</span>
            <span>{vehicles.length} Vehicle(s) online</span>
          </div>

          {vehicles.length === 0 ? (
            <div className="p-10 bg-slate-900/60 border border-slate-800 rounded-2xl text-center space-y-3">
              <Truck className="w-10 h-10 text-slate-600 mx-auto" />
              <h4 className="text-sm font-bold text-white">No Vehicles Within {radiusKm} KM Radius</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try expanding the search radius or select another city hub above to detect available fleet units.
              </p>
              <button
                onClick={() => setRadiusKm(50)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-500/20"
              >
                Expand Search to 50 KM
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicles.map((v) => {
                const isSelected = selectedVehicle?.id === v.id;
                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVehicle(v)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                      isSelected 
                        ? 'bg-blue-950/30 border-blue-500 shadow-lg shadow-blue-500/10' 
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                >
                  {/* Top Bar: Vehicle Plate & Status */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-sm font-bold text-white bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                      {v.registrationNumber}
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                      v.status === 'AVAILABLE'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}>
                      {v.status === 'AVAILABLE' ? 'Free (Available)' : 'On Active Trip'}
                    </span>
                  </div>

                  {/* Vehicle Type & Specs */}
                  <div className="space-y-1 mb-4">
                    <h4 className="text-sm font-semibold text-slate-200">{v.vehicleType.replace(/_/g, ' ')}</h4>
                    <p className="text-xs text-slate-400">{v.make} {v.model} • Payload: {v.maxWeightKg} KG</p>
                  </div>

                  {/* Distance & ETA Badges */}
                  <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs">
                    <div className="flex items-center gap-1.5 text-blue-400 font-semibold">
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{v.distanceKm || 0} KM away</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>ETA ~{v.etaMinutes || 0} mins</span>
                    </div>
                  </div>

                  {/* Driver Name Preview */}
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/60">
                    <span className="truncate">Driver: {v.assignedDriver?.user?.fullName || 'Assigned'}</span>
                    <span className="text-blue-400 font-medium">Inspect & Set Fare →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

        {/* Vehicle Detail & Schedule Sidebar */}
        <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl h-fit sticky top-6 space-y-6">
          {selectedVehicle ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-blue-400 tracking-wider uppercase">Selected Service Vehicle</span>
                  <h3 className="text-xl font-bold text-white mt-1">{selectedVehicle.registrationNumber}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedVehicle.vehicleType.replace(/_/g, ' ')}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-emerald-400">~{selectedVehicle.etaMinutes || 0} min</span>
                  <p className="text-[10px] text-slate-400">Pickup Arrival ETA</p>
                </div>
              </div>

              {/* Driver Contact Box */}
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Assigned Driver:</span>
                  <span className="font-semibold text-white">{selectedVehicle.assignedDriver?.user?.fullName || 'Assigned Fleet Driver'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Driver Contact:</span>
                  <span className="font-semibold text-blue-400 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {selectedVehicle.assignedDriver?.user?.phoneNumber || '+91 98200 12345'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Driving Licence:</span>
                  <span className="font-mono text-slate-300">{selectedVehicle.assignedDriver?.licenceNumber || 'MH0420200012345'}</span>
                </div>
              </div>

              {/* Operational Schedules for the Day */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    Today's Dispatch Schedule
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {selectedVehicle.upcomingSchedules?.length || 0} active trip(s)
                  </span>
                </div>

                {selectedVehicle.upcomingSchedules && selectedVehicle.upcomingSchedules.length > 0 ? (
                  <div className="space-y-2">
                    {selectedVehicle.upcomingSchedules.map((trip: any, idx: number) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-blue-400">{trip.tripNumber}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            {trip.status}
                          </span>
                        </div>
                        <p className="text-slate-300 truncate">Route: {trip.startLocation} → {trip.endLocation}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                    <p className="text-xs font-semibold text-emerald-300">Vehicle is Available (Free)</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Ready for immediate dispatch assignment</p>
                  </div>
                )}
              </div>

              {/* Direct Action Button */}
              <button 
                onClick={handleOpenDispatch}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
              >
                <span>Dispatch & Set Trip Fare</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <Truck className="w-10 h-10 text-slate-600 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-300">No Vehicle Selected</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Click on any vehicle from the nearby list to view real-time specifications, driver details, and schedules.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Real Interactive Dispatch & Fare Calculation Modal */}
      {showDispatchModal && selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Instant Dispatch & Fare Engine</span>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  Assign to {selectedVehicle.registrationNumber} ({selectedVehicle.vehicleType.replace(/_/g, ' ')})
                </h3>
              </div>
              <button 
                onClick={() => setShowDispatchModal(false)}
                className="text-slate-500 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {dispatchStatus && (
              <div className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 ${
                dispatchStatus.success 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                {dispatchStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                )}
                <span>{dispatchStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleConfirmDispatch} className="space-y-4">
              {/* Route Addresses */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Pickup Address (Origin) *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Drop Address (Destination) *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-rose-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={dropAddress}
                      onChange={(e) => setDropAddress(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Weight & Trip Distance */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Estimated Distance (KM) *</label>
                  <input
                    type="number"
                    required
                    value={estimatedDistanceKm}
                    onChange={(e) => setEstimatedDistanceKm(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Cargo Weight (KG)</label>
                  <input
                    type="number"
                    value={cargoWeightKg}
                    onChange={(e) => setCargoWeightKg(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Pricing & Billing Mode Controls */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-blue-400" />
                    Trip Fare & Pricing Calculation
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPricingMode('AUTO_CALCULATED')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                        pricingMode === 'AUTO_CALCULATED'
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Per-KM Auto
                    </button>
                    <button
                      type="button"
                      onClick={() => setPricingMode('FIXED_CUSTOM')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                        pricingMode === 'FIXED_CUSTOM'
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Fixed Quote
                    </button>
                  </div>
                </div>

                {pricingMode === 'AUTO_CALCULATED' ? (
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Base Minimum (₹)</label>
                      <input
                        type="number"
                        value={baseFare}
                        onChange={(e) => setBaseFare(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Rate / KM (₹)</label>
                      <input
                        type="number"
                        value={ratePerKm}
                        onChange={(e) => setRatePerKm(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Loading/Labor (₹)</label>
                      <input
                        type="number"
                        value={loadingCharges}
                        onChange={(e) => setLoadingCharges(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Fixed Trip Total Quote (₹)</label>
                    <input
                      type="number"
                      value={customTotalFare}
                      onChange={(e) => setCustomTotalFare(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm font-bold text-white"
                    />
                  </div>
                )}

                {/* Live Fare Summary Box */}
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400">Total Client Invoice Quote:</span>
                    <div className="text-[11px] text-slate-500">Freight: ₹{calculatedFreight.toLocaleString()} + 18% GST (₹{calculatedGst})</div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-emerald-400">₹{totalBilledAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Driver Instructions / Delivery Note</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowDispatchModal(false)}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2"
                >
                  {submitting ? 'Dispatching...' : `Confirm & Charge ₹${totalBilledAmount.toLocaleString()}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
