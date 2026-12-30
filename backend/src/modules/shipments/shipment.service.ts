import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { SequenceGenerator } from '../../utils/sequenceGenerator';
import { AuditService } from '../audit-logs/audit.service';
import { VehicleService } from '../vehicles/vehicle.service';

export class ShipmentService {
  static async list(params: {
    skip: number;
    limit: number;
    partyId?: string;
    status?: any;
    search?: string;
  }) {
    const where: any = {};
    if (params.partyId) where.partyId = params.partyId;
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { shipmentNumber: { contains: params.search, mode: 'insensitive' } },
        { consignorName: { contains: params.search, mode: 'insensitive' } },
        { consigneeName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, shipments] = await Promise.all([
      prisma.shipment.count({ where }),
      prisma.shipment.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          party: { select: { id: true, name: true, gstin: true } },
          items: true,
          allocations: { include: { vehicle: true, trip: true } },
          deliveryChallans: true,
          ewayBills: true,
        },
      }),
    ]);

    return { total, shipments };
  }

  static async getById(id: string) {
    const shipment = await prisma.shipment.findUnique({
      where: { id },
      include: {
        party: true,
        items: true,
        stops: { orderBy: { stopOrder: 'asc' } },
        allocations: { include: { vehicle: true, trip: true } },
        deliveryChallans: true,
        ewayBills: { include: { history: true } },
        proofOfDeliveries: true,
      },
    });
    if (!shipment) throw ApiError.notFound('Shipment not found');
    return shipment;
  }

  static async create(data: {
    partyId: string;
    primaryDocumentType?: any;
    documentReferenceNo?: string;
    consignorName: string;
    consignorGstin?: string;
    pickupAddressLine: string;
    pickupCity: string;
    pickupState: string;
    pickupPincode: string;
    consigneeName: string;
    consigneeGstin?: string;
    deliveryAddressLine: string;
    deliveryCity: string;
    deliveryState: string;
    deliveryPincode: string;
    expectedDispatchDate?: string;
    expectedDeliveryDate?: string;
    items: {
      goodsName: string;
      description?: string;
      hsnCode?: string;
      quantity: number;
      unit: string;
      packageCount: number;
      weightKg: number;
      volumeCbm?: number;
      unitPrice: number;
    }[];
    stops?: {
      stopOrder: number;
      stopType: string;
      address: string;
      city: string;
      state: string;
      pincode: string;
      contactName?: string;
      contactPhone?: string;
    }[];
    currentUserId?: string;
  }) {
    if (!data.items || data.items.length === 0) {
      throw ApiError.badRequest('A shipment must contain at least one item');
    }

    const shipmentNumber = SequenceGenerator.generateCode('SHP');

    // Calculate aggregated metrics
    const totalPackages = data.items.reduce((acc, curr) => acc + curr.packageCount, 0);
    const totalWeightKg = data.items.reduce((acc, curr) => acc + Number(curr.weightKg), 0);
    const totalVolumeCbm = data.items.reduce((acc, curr) => acc + Number(curr.volumeCbm || 0), 0);
    const declaredValue = data.items.reduce((acc, curr) => acc + Number(curr.quantity) * Number(curr.unitPrice), 0);

    return prisma.$transaction(async (tx) => {
      const shipment = await tx.shipment.create({
        data: {
          shipmentNumber,
          partyId: data.partyId,
          primaryDocumentType: data.primaryDocumentType || 'DELIVERY_CHALLAN',
          documentReferenceNo: data.documentReferenceNo,
          consignorName: data.consignorName,
          consignorGstin: data.consignorGstin,
          pickupAddressLine: data.pickupAddressLine,
          pickupCity: data.pickupCity,
          pickupState: data.pickupState,
          pickupPincode: data.pickupPincode,
          consigneeName: data.consigneeName,
          consigneeGstin: data.consigneeGstin,
          deliveryAddressLine: data.deliveryAddressLine,
          deliveryCity: data.deliveryCity,
          deliveryState: data.deliveryState,
          deliveryPincode: data.deliveryPincode,
          expectedDispatchDate: data.expectedDispatchDate ? new Date(data.expectedDispatchDate) : null,
          expectedDeliveryDate: data.expectedDeliveryDate ? new Date(data.expectedDeliveryDate) : null,
          totalPackages,
          totalWeightKg,
          totalVolumeCbm,
          declaredValue,
          status: 'ORDERED',
        },
      });

      // Insert Items
      await tx.shipmentItem.createMany({
        data: data.items.map((it) => ({
          shipmentId: shipment.id,
          goodsName: it.goodsName,
          description: it.description,
          hsnCode: it.hsnCode,
          quantity: it.quantity,
          unit: it.unit,
          packageCount: it.packageCount,
          weightKg: it.weightKg,
          volumeCbm: it.volumeCbm,
          unitPrice: it.unitPrice,
          totalValue: Number(it.quantity) * Number(it.unitPrice),
        })),
      });

      // Insert Stops if provided
      if (data.stops && data.stops.length > 0) {
        await tx.shipmentStop.createMany({
          data: data.stops.map((st) => ({
            shipmentId: shipment.id,
            stopOrder: st.stopOrder,
            stopType: st.stopType,
            address: st.address,
            city: st.city,
            state: st.state,
            pincode: st.pincode,
            contactName: st.contactName,
            contactPhone: st.contactPhone,
          })),
        });
      }

      await AuditService.log({
        userId: data.currentUserId,
        action: 'CREATE',
        entity: 'SHIPMENT',
        entityId: shipment.id,
        diffJson: { shipmentNumber, totalWeightKg, declaredValue },
      });

      return tx.shipment.findUnique({
        where: { id: shipment.id },
        include: { items: true, stops: true },
      });
    });
  }

  /**
   * Allocates/splits a shipment to a specific vehicle/trip with capacity validation
   */
  static async allocateToVehicle(params: {
    shipmentId: string;
    vehicleId: string;
    tripId?: string;
    allocatedPackages: number;
    allocatedWeightKg: number;
    allocatedVolumeCbm?: number;
    loadingNotes?: string;
    currentUserId?: string;
  }) {
    // 1. Enforce Vehicle Capacity & Availability Check
    await VehicleService.validateCapacityAndAvailability(
      params.vehicleId,
      params.allocatedWeightKg,
      params.allocatedVolumeCbm
    );

    const shipment = await prisma.shipment.findUnique({
      where: { id: params.shipmentId },
      include: { allocations: true },
    });
    if (!shipment) throw ApiError.notFound('Shipment not found');

    const allocation = await prisma.shipmentAllocation.create({
      data: {
        shipmentId: params.shipmentId,
        vehicleId: params.vehicleId,
        tripId: params.tripId || null,
        allocatedPackages: params.allocatedPackages,
        allocatedWeightKg: params.allocatedWeightKg,
        allocatedVolumeCbm: params.allocatedVolumeCbm,
        loadingNotes: params.loadingNotes,
      },
    });

    // Update shipment status to ALLOCATED
    await prisma.shipment.update({
      where: { id: params.shipmentId },
      data: { status: 'ALLOCATED' },
    });

    await AuditService.log({
      userId: params.currentUserId,
      action: 'ALLOCATE_VEHICLE',
      entity: 'SHIPMENT',
      entityId: params.shipmentId,
      diffJson: { vehicleId: params.vehicleId, weight: params.allocatedWeightKg },
    });

    return allocation;
  }
}
