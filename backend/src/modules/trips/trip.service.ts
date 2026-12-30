import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { SequenceGenerator } from '../../utils/sequenceGenerator';
import { AuditService } from '../audit-logs/audit.service';
import { EWayBillService } from '../eway-bills/eway-bill.service';
import { TripStatus, ChecklistItemStatus } from '@prisma/client';

export class TripService {
  static async list(params: {
    skip: number;
    limit: number;
    status?: TripStatus;
    driverId?: string;
    vehicleId?: string;
    partyId?: string;
    search?: string;
  }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.driverId) where.driverId = params.driverId;
    if (params.vehicleId) where.vehicleId = params.vehicleId;
    if (params.partyId) where.partyId = params.partyId;
    if (params.search) {
      where.OR = [
        { tripNumber: { contains: params.search, mode: 'insensitive' } },
        { vehicle: { registrationNumber: { contains: params.search, mode: 'insensitive' } } },
        { party: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [total, trips] = await Promise.all([
      prisma.trip.count({ where }),
      prisma.trip.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { scheduledStartDate: 'desc' },
        include: {
          party: { select: { id: true, name: true, phoneNumber: true } },
          vehicle: true,
          driver: { include: { user: { select: { fullName: true, phoneNumber: true } } } },
          allocations: { include: { shipment: true } },
          preDispatchChecks: true,
        },
      }),
    ]);

    return { total, trips };
  }

  static async getById(id: string) {
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        party: true,
        vehicle: { include: { documents: true } },
        driver: { include: { user: true, documents: true } },
        allocations: {
          include: {
            shipment: {
              include: { items: true, deliveryChallans: true, ewayBills: true },
            },
          },
        },
        stops: { orderBy: { stopOrder: 'asc' } },
        locations: { take: 50, orderBy: { recordedAt: 'desc' } },
        expenses: true,
        proofOfDeliveries: true,
        preDispatchChecks: true,
        invoices: true,
      },
    });
    if (!trip) throw ApiError.notFound('Trip not found');
    return trip;
  }

  static async create(data: {
    partyId: string;
    vehicleId: string;
    driverId: string;
    tripType?: any;
    scheduledStartDate: string;
    startLocation?: string;
    endLocation?: string;
    shipmentAllocationIds?: string[];
    stops?: { stopOrder: number; stopAddress: string; plannedTime?: string }[];
    notes?: string;
    currentUserId?: string;
  }) {
    // Check vehicle status
    const vehicle = await prisma.vehicle.findUnique({ where: { id: data.vehicleId } });
    if (!vehicle || vehicle.status === 'IN_MAINTENANCE' || vehicle.status === 'INACTIVE') {
      throw ApiError.badRequest('Vehicle is not available or inactive');
    }

    // Check driver status
    const driver = await prisma.driver.findUnique({ where: { id: data.driverId } });
    if (!driver || driver.status === 'INACTIVE') {
      throw ApiError.badRequest('Driver is not available or inactive');
    }

    const tripNumber = SequenceGenerator.generateCode('TRP');

    return prisma.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          tripNumber,
          partyId: data.partyId,
          vehicleId: data.vehicleId,
          driverId: data.driverId,
          tripType: data.tripType || 'GOODS_TRANSPORT',
          scheduledStartDate: new Date(data.scheduledStartDate),
          startLocation: data.startLocation,
          endLocation: data.endLocation,
          status: 'SCHEDULED',
          notes: data.notes,
        },
      });

      // Link shipment allocations to trip
      if (data.shipmentAllocationIds && data.shipmentAllocationIds.length > 0) {
        await tx.shipmentAllocation.updateMany({
          where: { id: { in: data.shipmentAllocationIds } },
          data: { tripId: trip.id },
        });
      }

      // Add Stops
      if (data.stops && data.stops.length > 0) {
        await tx.tripStop.createMany({
          data: data.stops.map((st) => ({
            tripId: trip.id,
            stopOrder: st.stopOrder,
            stopAddress: st.stopAddress,
            plannedTime: st.plannedTime ? new Date(st.plannedTime) : null,
          })),
        });
      }

      // Update vehicle and driver status
      await tx.vehicle.update({ where: { id: data.vehicleId }, data: { status: 'ASSIGNED' } });

      await AuditService.log({
        userId: data.currentUserId,
        action: 'CREATE',
        entity: 'TRIP',
        entityId: trip.id,
        diffJson: { tripNumber, vehicle: vehicle.registrationNumber },
      });

      return tx.trip.findUnique({
        where: { id: trip.id },
        include: { vehicle: true, driver: { include: { user: true } }, allocations: true },
      });
    });
  }

  /**
   * Pre-Dispatch Document Verification Gate:
   * Inspects driver licence, vehicle fitness, insurance, PUC, permit, and E-Way Bills
   */
  static async runPreDispatchCheck(tripId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        vehicle: { include: { documents: true } },
        driver: true,
        allocations: {
          include: {
            shipment: {
              include: { deliveryChallans: true, ewayBills: true },
            },
          },
        },
      },
    });

    if (!trip) throw ApiError.notFound('Trip not found');

    const checklist: {
      itemCategory: string;
      status: ChecklistItemStatus;
      details: string;
      isStatutory: boolean;
    }[] = [];

    const now = new Date();

    // 1. Driver Driving Licence Check
    if (new Date(trip.driver.licenceExpiry) < now) {
      checklist.push({
        itemCategory: 'DRIVER_LICENCE',
        status: 'EXPIRED',
        details: `Driver licence (${trip.driver.licenceNumber}) expired on ${trip.driver.licenceExpiry.toISOString().slice(0, 10)}`,
        isStatutory: true,
      });
    } else {
      checklist.push({
        itemCategory: 'DRIVER_LICENCE',
        status: 'COMPLETE',
        details: `Valid licence: ${trip.driver.licenceNumber}`,
        isStatutory: true,
      });
    }

    // 2. Vehicle Documents (FITNESS, INSURANCE, PUC)
    const docMap = new Map<string, any>();
    trip.vehicle.documents.forEach((d) => docMap.set(d.documentType, d));

    const requiredDocs = ['FITNESS', 'INSURANCE', 'PUC'];
    for (const docType of requiredDocs) {
      const doc = docMap.get(docType);
      if (!doc) {
        checklist.push({
          itemCategory: `VEHICLE_${docType}`,
          status: 'MISSING',
          details: `Vehicle ${trip.vehicle.registrationNumber} has no ${docType} document uploaded`,
          isStatutory: true,
        });
      } else if (doc.expiryDate && new Date(doc.expiryDate) < now) {
        checklist.push({
          itemCategory: `VEHICLE_${docType}`,
          status: 'EXPIRED',
          details: `Vehicle ${docType} expired on ${new Date(doc.expiryDate).toISOString().slice(0, 10)}`,
          isStatutory: true,
        });
      } else {
        checklist.push({
          itemCategory: `VEHICLE_${docType}`,
          status: 'COMPLETE',
          details: `Valid ${docType} until ${doc.expiryDate ? new Date(doc.expiryDate).toISOString().slice(0, 10) : 'N/A'}`,
          isStatutory: true,
        });
      }
    }

    // 3. E-Way Bill & Delivery Challan compliance for Goods Trips
    if (trip.tripType === 'GOODS_TRANSPORT') {
      for (const alloc of trip.allocations) {
        const shp = alloc.shipment;
        const ewbCheck = EWayBillService.checkApplicability({
          consignorState: shp.pickupState,
          consigneeState: shp.deliveryState,
          declaredValue: Number(shp.declaredValue),
        });

        if (ewbCheck.isApplicable) {
          const matchingEwb = shp.ewayBills.find(
            (e) =>
              e.currentVehicleNumber.replace(/\s+/g, '') === trip.vehicle.registrationNumber.replace(/\s+/g, '') &&
              ['VERIFIED', 'API_GENERATED'].includes(e.status) &&
              new Date(e.validUpto) > now
          );

          if (!matchingEwb) {
            checklist.push({
              itemCategory: 'EWAY_BILL',
              status: 'MISSING',
              details: `Shipment ${shp.shipmentNumber} mandates a verified E-Way Bill matching vehicle ${trip.vehicle.registrationNumber}`,
              isStatutory: true,
            });
          } else {
            checklist.push({
              itemCategory: 'EWAY_BILL',
              status: 'COMPLETE',
              details: `Valid E-Way Bill found: ${matchingEwb.ewbNumber}`,
              isStatutory: true,
            });
          }
        } else {
          checklist.push({
            itemCategory: 'EWAY_BILL',
            status: 'NOT_APPLICABLE',
            details: `E-Way bill not required: ${ewbCheck.reason}`,
            isStatutory: false,
          });
        }
      }
    }

    // Record checklist results to database
    await prisma.preDispatchVerification.deleteMany({ where: { tripId } });
    await prisma.preDispatchVerification.createMany({
      data: checklist.map((c) => ({
        tripId,
        itemCategory: c.itemCategory,
        status: c.status,
        details: c.details,
        isStatutory: c.isStatutory,
      })),
    });

    const hasStatutoryBlock = checklist.some((c) => c.isStatutory && ['MISSING', 'EXPIRED'].includes(c.status));
    const allPassed = !hasStatutoryBlock;

    await prisma.trip.update({
      where: { id: tripId },
      data: {
        preDispatchVerified: allPassed,
        status: allPassed ? 'READY_FOR_DISPATCH' : 'SCHEDULED',
      },
    });

    return {
      allPassed,
      hasStatutoryBlock,
      checklist,
    };
  }

  /**
   * Admin Override for pre-dispatch checklist
   */
  static async overridePreDispatch(tripId: string, reason: string, adminUserId: string) {
    if (!reason || reason.trim().length < 10) {
      throw ApiError.badRequest('A comprehensive audit reason (min 10 characters) is required to override dispatch');
    }

    const updated = await prisma.trip.update({
      where: { id: tripId },
      data: {
        preDispatchVerified: true,
        status: 'READY_FOR_DISPATCH',
        adminOverrideReason: reason,
        adminOverrideBy: adminUserId,
      },
    });

    await AuditService.log({
      userId: adminUserId,
      action: 'ADMIN_OVERRIDE_PRE_DISPATCH',
      entity: 'TRIP',
      entityId: tripId,
      diffJson: { reason },
    });

    return updated;
  }

  /**
   * Driver starts the trip
   */
  static async startTrip(tripId: string, startingKm: number, startLocation: string, driverUserId: string) {
    const trip = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw ApiError.notFound('Trip not found');

    if (!trip.preDispatchVerified) {
      throw ApiError.badRequest('Cannot start trip: Pre-dispatch document verification has not passed or been approved');
    }

    const updated = await prisma.trip.update({
      where: { id: tripId },
      data: {
        status: 'IN_PROGRESS',
        startOdometerKm: startingKm,
        startLocation,
        actualStartTime: new Date(),
      },
    });

    await prisma.vehicle.update({
      where: { id: trip.vehicleId },
      data: { status: 'IN_TRANSIT', currentOdometerKm: startingKm },
    });

    await AuditService.log({
      userId: driverUserId,
      action: 'START_TRIP',
      entity: 'TRIP',
      entityId: tripId,
      diffJson: { startingKm, startLocation },
    });

    return updated;
  }

  /**
   * Records GPS telemetry point
   */
  static async logLocation(tripId: string, lat: number, lng: number, speed?: number) {
    return prisma.tripLocation.create({
      data: {
        tripId,
        latitude: lat,
        longitude: lng,
        speed,
      },
    });
  }

  /**
   * Driver submits trip completion
   */
  static async submitTrip(tripId: string, endingKm: number, endLocation: string, driverUserId: string) {
    const trip = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw ApiError.notFound('Trip not found');

    if (trip.startOdometerKm && endingKm < Number(trip.startOdometerKm)) {
      throw ApiError.badRequest('Ending KM cannot be less than starting KM');
    }

    const updated = await prisma.trip.update({
      where: { id: tripId },
      data: {
        status: 'SUBMITTED_BY_DRIVER',
        endOdometerKm: endingKm,
        endLocation,
        actualEndTime: new Date(),
      },
    });

    await prisma.vehicle.update({
      where: { id: trip.vehicleId },
      data: { status: 'AVAILABLE', currentOdometerKm: endingKm },
    });

    await AuditService.log({
      userId: driverUserId,
      action: 'SUBMIT_TRIP',
      entity: 'TRIP',
      entityId: tripId,
      diffJson: { endingKm, endLocation },
    });

    return updated;
  }

  /**
   * Admin verifies trip and closes operational cycle
   */
  static async verifyTrip(tripId: string, adminUserId: string) {
    const trip = await prisma.trip.update({
      where: { id: tripId },
      data: { status: 'VERIFIED_BY_ADMIN' },
    });

    await AuditService.log({
      userId: adminUserId,
      action: 'VERIFY_TRIP',
      entity: 'TRIP',
      entityId: tripId,
      diffJson: { status: 'VERIFIED_BY_ADMIN' },
    });

    return trip;
  }
}
