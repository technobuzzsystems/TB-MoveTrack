import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import { VehicleStatus } from '@prisma/client';

export class VehicleService {
  static async list(params: {
    skip: number;
    limit: number;
    status?: VehicleStatus;
    vehicleType?: any;
    search?: string;
  }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.vehicleType) where.vehicleType = params.vehicleType;
    if (params.search) {
      where.OR = [
        { registrationNumber: { contains: params.search, mode: 'insensitive' } },
        { make: { contains: params.search, mode: 'insensitive' } },
        { model: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, vehicles] = await Promise.all([
      prisma.vehicle.count({ where }),
      prisma.vehicle.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          assignedDriver: { include: { user: true } },
          documents: true,
          maintenanceRecords: { take: 5, orderBy: { serviceDate: 'desc' } },
        },
      }),
    ]);

    return { total, vehicles };
  }

  static async getById(id: string) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        assignedDriver: { include: { user: true } },
        documents: true,
        maintenanceRecords: { orderBy: { serviceDate: 'desc' } },
        trips: { take: 10, orderBy: { scheduledStartDate: 'desc' }, include: { driver: { include: { user: true } } } },
      },
    });
    if (!vehicle) throw ApiError.notFound('Vehicle not found');
    return vehicle;
  }

  static async create(data: any, userId?: string) {
    const existing = await prisma.vehicle.findUnique({
      where: { registrationNumber: data.registrationNumber.toUpperCase().trim() },
    });
    if (existing) throw ApiError.conflict('Vehicle registration number already exists');

    const vehicle = await prisma.vehicle.create({
      data: {
        registrationNumber: data.registrationNumber.toUpperCase().trim(),
        vehicleType: data.vehicleType,
        make: data.make,
        model: data.model,
        year: data.year,
        maxWeightKg: data.maxWeightKg,
        maxVolumeCbm: data.maxVolumeCbm,
        fuelType: data.fuelType || 'DIESEL',
        currentOdometerKm: data.currentOdometerKm || 0,
        assignedDriverId: data.assignedDriverId || null,
      },
    });

    await AuditService.log({
      userId,
      action: 'CREATE',
      entity: 'VEHICLE',
      entityId: vehicle.id,
      diffJson: vehicle,
    });

    return vehicle;
  }

  static async update(id: string, data: any, userId?: string) {
    if (data.registrationNumber) {
      data.registrationNumber = data.registrationNumber.toUpperCase().trim();
    }

    const updated = await prisma.vehicle.update({
      where: { id },
      data,
    });

    await AuditService.log({
      userId,
      action: 'UPDATE',
      entity: 'VEHICLE',
      entityId: id,
      diffJson: data,
    });

    return updated;
  }

  static async addDocument(vehicleId: string, data: any, userId?: string) {
    const doc = await prisma.vehicleDocument.create({
      data: {
        vehicleId,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        documentUrl: data.documentUrl,
        issueDate: data.issueDate ? new Date(data.issueDate) : null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        notes: data.notes,
        verificationStatus: data.verificationStatus || 'PENDING',
      },
    });

    await AuditService.log({
      userId,
      action: 'ADD_DOCUMENT',
      entity: 'VEHICLE',
      entityId: vehicleId,
      diffJson: { documentId: doc.id, documentType: doc.documentType },
    });

    return doc;
  }

  static async addMaintenance(vehicleId: string, data: any, userId?: string) {
    const record = await prisma.vehicleMaintenance.create({
      data: {
        vehicleId,
        serviceType: data.serviceType,
        odometerKm: data.odometerKm,
        cost: data.cost,
        serviceCenter: data.serviceCenter,
        serviceDate: new Date(data.serviceDate),
        nextServiceDueKm: data.nextServiceDueKm,
        notes: data.notes,
      },
    });

    // Optionally update vehicle current odometer
    await prisma.vehicle.update({
      where: { id: vehicleId },
      data: { currentOdometerKm: data.odometerKm },
    });

    await AuditService.log({
      userId,
      action: 'ADD_MAINTENANCE',
      entity: 'VEHICLE',
      entityId: vehicleId,
      diffJson: { recordId: record.id, cost: record.cost },
    });

    return record;
  }

  /**
   * Capacity & Availability Guard:
   * Verifies if vehicle can take a shipment allocation of requested weight/volume
   */
  static async validateCapacityAndAvailability(vehicleId: string, requiredWeightKg: number, requiredVolumeCbm?: number) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        documents: true,
      },
    });

    if (!vehicle) throw ApiError.notFound('Vehicle not found');

    if (vehicle.status === 'IN_MAINTENANCE' || vehicle.status === 'INACTIVE') {
      throw ApiError.badRequest(`Vehicle is currently ${vehicle.status} and cannot be assigned`);
    }

    if (Number(vehicle.maxWeightKg) < requiredWeightKg) {
      throw ApiError.badRequest(
        `Vehicle capacity exceeded! Max Weight: ${vehicle.maxWeightKg} KG, Requested: ${requiredWeightKg} KG`
      );
    }

    if (requiredVolumeCbm && vehicle.maxVolumeCbm && Number(vehicle.maxVolumeCbm) < requiredVolumeCbm) {
      throw ApiError.badRequest(
        `Vehicle volume capacity exceeded! Max: ${vehicle.maxVolumeCbm} CBM, Requested: ${requiredVolumeCbm} CBM`
      );
    }

    return true;
  }

  /**
   * Updates real-time GPS location of vehicle
   */
  static async updateLocation(vehicleId: string, latitude: number, longitude: number) {
    const updated = await prisma.vehicle.update({
      where: { id: vehicleId },
      data: {
        currentLatitude: latitude,
        currentLongitude: longitude,
        lastLocationUpdate: new Date(),
      },
      include: { assignedDriver: { include: { user: true } } },
    });

    try {
      const { io } = await import('../../server');
      io.to('radar_room').emit('vehicle_location_updated', {
        id: updated.id,
        registrationNumber: updated.registrationNumber,
        currentLatitude: updated.currentLatitude,
        currentLongitude: updated.currentLongitude,
        status: updated.status,
      });
    } catch {}

    return updated;
  }

  static async updateLocationByPlate(registrationNumber: string, latitude: number, longitude: number) {
    const updated = await prisma.vehicle.update({
      where: { registrationNumber },
      data: {
        currentLatitude: latitude,
        currentLongitude: longitude,
        lastLocationUpdate: new Date(),
      },
      include: { assignedDriver: { include: { user: true } } },
    });

    try {
      const { io } = await import('../../server');
      io.to('radar_room').emit('vehicle_location_updated', {
        id: updated.id,
        registrationNumber: updated.registrationNumber,
        currentLatitude: updated.currentLatitude,
        currentLongitude: updated.currentLongitude,
        status: updated.status,
      });
    } catch {}

    return updated;
  }

  /**
   * Porter-style Nearby Vehicles Engine:
   * Finds available/active service vehicles within a radius (KM) around coordinates,
   * filtered by Vehicle Type (2W, 3W, Tata Ace, Pickup, Trucks, etc.), availability status,
   * and populates their current schedule/trips.
   */
  static async getNearbyVehicles(params: {
    latitude: number;
    longitude: number;
    radiusKm?: number;
    vehicleType?: any;
    status?: VehicleStatus;
    maxWeightNeededKg?: number;
  }) {
    const radius = params.radiusKm || 15; // default 15 KM radius
    const where: any = {};

    if (params.status) {
      where.status = params.status;
    } else {
      where.status = { in: ['AVAILABLE', 'ASSIGNED', 'IN_TRANSIT'] };
    }

    if (params.vehicleType) {
      where.vehicleType = params.vehicleType;
    }

    if (params.maxWeightNeededKg) {
      where.maxWeightKg = { gte: params.maxWeightNeededKg };
    }

    // Only inspect vehicles with reported coordinates
    where.currentLatitude = { not: null };
    where.currentLongitude = { not: null };

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: {
        assignedDriver: {
          include: {
            user: { select: { fullName: true, phoneNumber: true } },
          },
        },
        trips: {
          where: {
            status: { in: ['SCHEDULED', 'ASSIGNED', 'READY_FOR_DISPATCH', 'IN_PROGRESS'] },
          },
          orderBy: { scheduledStartDate: 'asc' },
          select: {
            id: true,
            tripNumber: true,
            status: true,
            scheduledStartDate: true,
            startLocation: true,
            endLocation: true,
          },
        },
      },
    });

    // Haversine Distance Formula in Kilometers
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371; // Earth's mean radius in km

    const nearby = vehicles
      .map((v) => {
        const vLat = Number(v.currentLatitude);
        const vLng = Number(v.currentLongitude);

        const dLat = toRad(vLat - params.latitude);
        const dLon = toRad(vLng - params.longitude);

        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(toRad(params.latitude)) * Math.cos(toRad(vLat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distanceKm = Math.round(R * c * 100) / 100;

        // Estimated Time of Arrival (ETA) assuming 30 km/h urban speed
        const etaMinutes = Math.round((distanceKm / 30) * 60);

        return {
          ...v,
          distanceKm,
          etaMinutes,
          activeScheduleCount: v.trips.length,
          upcomingSchedules: v.trips,
        };
      })
      .filter((v) => v.distanceKm <= radius)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return {
      searchedLocation: { latitude: params.latitude, longitude: params.longitude, radiusKm: radius },
      totalFound: nearby.length,
      vehicles: nearby,
    };
  }
}
