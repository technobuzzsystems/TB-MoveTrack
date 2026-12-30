export type VehicleType = 
  | 'TWO_WHEELER'
  | 'THREE_WHEELER'
  | 'TATA_ACE_HELPER'
  | 'PICKUP_8FT'
  | 'TRUCK_OPEN'
  | 'TRUCK_CONTAINER'
  | 'TRAILER'
  | 'TANKER'
  | 'MINI_TRUCK'
  | 'BUS'
  | 'TEMPO_TRAVELLER'
  | 'SEDAN'
  | 'SUV';

export type VehicleStatus = 'AVAILABLE' | 'ASSIGNED' | 'IN_TRANSIT' | 'IN_MAINTENANCE' | 'INACTIVE';

export interface Vehicle {
  id: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  make?: string;
  model?: string;
  year?: number;
  maxWeightKg: number;
  maxVolumeCbm?: number;
  fuelType?: string;
  currentOdometerKm: number;
  currentLatitude?: number;
  currentLongitude?: number;
  lastLocationUpdate?: string;
  status: VehicleStatus;
  assignedDriverId?: string;
  assignedDriver?: {
    id: string;
    licenceNumber: string;
    user?: {
      fullName: string;
      phoneNumber?: string;
    };
  };
  distanceKm?: number;
  etaMinutes?: number;
  activeScheduleCount?: number;
  upcomingSchedules?: any[];
}

export type TripStatus = 
  | 'DRAFT'
  | 'SCHEDULED'
  | 'ASSIGNED'
  | 'READY_FOR_DISPATCH'
  | 'IN_PROGRESS'
  | 'DESTINATION_REACHED'
  | 'SUBMITTED_BY_DRIVER'
  | 'VERIFIED_BY_ADMIN'
  | 'INVOICED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Trip {
  id: string;
  tripNumber: string;
  tripType: 'GOODS_TRANSPORT' | 'PASSENGER_TOUR';
  partyId: string;
  party?: {
    id: string;
    name: string;
    phoneNumber?: string;
  };
  vehicleId: string;
  vehicle?: Vehicle;
  driverId: string;
  driver?: {
    id: string;
    licenceNumber: string;
    user?: {
      fullName: string;
      phoneNumber?: string;
    };
  };
  startOdometerKm?: number;
  endOdometerKm?: number;
  startLocation?: string;
  endLocation?: string;
  scheduledStartDate: string;
  actualStartTime?: string;
  actualEndTime?: string;
  status: TripStatus;
  preDispatchVerified: boolean;
  adminOverrideReason?: string;
}

export interface Shipment {
  id: string;
  shipmentNumber: string;
  partyId: string;
  party?: {
    name: string;
    gstin?: string;
  };
  primaryDocumentType: 'TAX_INVOICE' | 'BILL_OF_SUPPLY' | 'DELIVERY_CHALLAN';
  consignorName: string;
  pickupCity: string;
  pickupState: string;
  consigneeName: string;
  deliveryCity: string;
  deliveryState: string;
  totalPackages: number;
  totalWeightKg: number;
  declaredValue: number;
  status: string;
  items?: any[];
  allocations?: any[];
}

export interface EWayBill {
  id: string;
  ewbNumber: string;
  shipmentId: string;
  generatedDate: string;
  validUpto: string;
  supplyType: string;
  totalValue: number;
  currentVehicleNumber: string;
  status: 'APPLICABLE_REQUIRED' | 'NOT_APPLICABLE_EXEMPT' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'API_GENERATED' | 'CANCELLED' | 'EXPIRED';
}

export interface DashboardMetrics {
  vehicles: {
    total: number;
    available: number;
    inTransitOrBusy: number;
  };
  drivers: {
    total: number;
    available: number;
  };
  trips: {
    active: number;
    completed: number;
  };
  shipments: {
    total: number;
    pending: number;
  };
  finances: {
    totalInvoiced: number;
    totalCollected: number;
    outstandingBalance: number;
  };
  compliance: {
    expiringEwbsIn48Hours: number;
  };
}
