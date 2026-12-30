import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import { EWayBillStatus } from '@prisma/client';

export interface EWayBillApplicabilityParams {
  consignorState: string;
  consigneeState: string;
  declaredValue: number;
  supplyType?: string; // e.g. SUPPLY, JOB_WORK, BRANCH_TRANSFER
  isExemptGoods?: boolean;
}

export class EWayBillService {
  /**
   * Configurable E-Way Bill Applicability Engine:
   * Considers consignment value, inter-state vs intra-state movement, and exemptions.
   */
  static checkApplicability(params: EWayBillApplicabilityParams) {
    const isInterState = params.consignorState.trim().toLowerCase() !== params.consigneeState.trim().toLowerCase();

    // Standard GST rule: Inter-state movement of goods > INR 50,000 mandates E-Way Bill
    // Delhi intra-state limit is INR 1,00,000; default general threshold is INR 50,000
    let threshold = 50000;
    if (!isInterState && params.consignorState.trim().toLowerCase() === 'delhi') {
      threshold = 100000;
    }

    if (params.isExemptGoods) {
      return {
        isApplicable: false,
        reason: 'Goods are under GST non-taxable / exempt commodity list (Annexure to Rule 138(14))',
        threshold,
        isInterState,
      };
    }

    if (Number(params.declaredValue) >= threshold) {
      return {
        isApplicable: true,
        reason: `Consignment value (INR ${params.declaredValue}) exceeds the statutory threshold of INR ${threshold} for ${
          isInterState ? 'Inter-State' : 'Intra-State'
        } movement.`,
        threshold,
        isInterState,
      };
    }

    return {
      isApplicable: false,
      reason: `Consignment value (INR ${params.declaredValue}) is below threshold of INR ${threshold}. Optional to generate.`,
      threshold,
      isInterState,
    };
  }

  static async list(params: {
    skip: number;
    limit: number;
    status?: EWayBillStatus;
    search?: string;
    expiringWithinHours?: number;
  }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { ewbNumber: { contains: params.search, mode: 'insensitive' } },
        { currentVehicleNumber: { contains: params.search, mode: 'insensitive' } },
        { docNumber: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.expiringWithinHours) {
      const targetTime = new Date();
      targetTime.setHours(targetTime.getHours() + params.expiringWithinHours);
      where.validUpto = {
        gte: new Date(),
        lte: targetTime,
      };
    }

    const [total, ewbRecords] = await Promise.all([
      prisma.eWayBill.count({ where }),
      prisma.eWayBill.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { validUpto: 'asc' },
        include: {
          shipment: true,
          history: { orderBy: { updatedAt: 'desc' } },
        },
      }),
    ]);

    return { total, ewbRecords };
  }

  static async getById(id: string) {
    const record = await prisma.eWayBill.findUnique({
      where: { id },
      include: {
        shipment: true,
        history: { orderBy: { updatedAt: 'desc' }, include: { vehicle: true } },
      },
    });
    if (!record) throw ApiError.notFound('E-Way Bill not found');
    return record;
  }

  /**
   * Records an E-Way Bill.
   * Enforces that manual entries start with status PENDING_VERIFICATION (never auto-marked verified).
   */
  static async recordEWayBill(data: {
    ewbNumber: string;
    shipmentId: string;
    generatedDate: string;
    validUpto: string;
    supplyType: string;
    subSupplyType: string;
    docType: string;
    docNumber: string;
    docDate: string;
    fromGstin?: string;
    fromAddress: string;
    toGstin?: string;
    toAddress: string;
    totalValue: number;
    hsnCode?: string;
    transporterId?: string;
    transporterName?: string;
    currentVehicleNumber: string;
    documentPdfUrl?: string;
    qrCodeUrl?: string;
    currentUserId?: string;
  }) {
    const existing = await prisma.eWayBill.findUnique({
      where: { ewbNumber: data.ewbNumber.trim() },
    });
    if (existing) throw ApiError.conflict('An E-Way Bill with this EBN number already exists');

    return prisma.$transaction(async (tx) => {
      const ewb = await tx.eWayBill.create({
        data: {
          ewbNumber: data.ewbNumber.trim(),
          shipmentId: data.shipmentId,
          generatedDate: new Date(data.generatedDate),
          validUpto: new Date(data.validUpto),
          supplyType: data.supplyType,
          subSupplyType: data.subSupplyType,
          docType: data.docType,
          docNumber: data.docNumber,
          docDate: new Date(data.docDate),
          fromGstin: data.fromGstin,
          fromAddress: data.fromAddress,
          toGstin: data.toGstin,
          toAddress: data.toAddress,
          totalValue: data.totalValue,
          hsnCode: data.hsnCode,
          transporterId: data.transporterId,
          transporterName: data.transporterName,
          currentVehicleNumber: data.currentVehicleNumber.toUpperCase().trim(),
          documentPdfUrl: data.documentPdfUrl,
          qrCodeUrl: data.qrCodeUrl,
          status: 'PENDING_VERIFICATION', // Compliance rule: cannot be auto-verified
        },
      });

      // Record initial Part-B history
      await tx.eWayBillHistory.create({
        data: {
          ewayBillId: ewb.id,
          vehicleNumber: data.currentVehicleNumber.toUpperCase().trim(),
          fromPlace: data.fromAddress.slice(0, 50),
          reasonCode: 'FIRST_VEHICLE_ASSIGNMENT',
          reasonRemark: 'Initial Part-B entry',
          updatedBy: data.currentUserId || 'SYSTEM',
        },
      });

      await AuditService.log({
        userId: data.currentUserId,
        action: 'CREATE',
        entity: 'EWAY_BILL',
        entityId: ewb.id,
        diffJson: { ewbNumber: ewb.ewbNumber, vehicle: ewb.currentVehicleNumber },
      });

      return ewb;
    });
  }

  /**
   * Part-B Vehicle Change tracking
   */
  static async updatePartBVehicle(params: {
    ewayBillId: string;
    newVehicleNumber: string;
    fromPlace: string;
    reasonCode: string; // e.g. Transshipment, Breakdown, Line Transporter Change
    reasonRemark?: string;
    userId: string;
  }) {
    const ewb = await prisma.eWayBill.findUnique({ where: { id: params.ewayBillId } });
    if (!ewb) throw ApiError.notFound('E-Way Bill not found');

    const cleanVehicle = params.newVehicleNumber.toUpperCase().trim();

    return prisma.$transaction(async (tx) => {
      // 1. Audit in history table
      await tx.eWayBillHistory.create({
        data: {
          ewayBillId: ewb.id,
          vehicleNumber: cleanVehicle,
          fromPlace: params.fromPlace,
          reasonCode: params.reasonCode,
          reasonRemark: params.reasonRemark,
          updatedBy: params.userId,
        },
      });

      // 2. Update Part-B on master
      const updated = await tx.eWayBill.update({
        where: { id: ewb.id },
        data: {
          currentVehicleNumber: cleanVehicle,
        },
      });

      await AuditService.log({
        userId: params.userId,
        action: 'UPDATE_PART_B_VEHICLE',
        entity: 'EWAY_BILL',
        entityId: ewb.id,
        diffJson: {
          oldVehicle: ewb.currentVehicleNumber,
          newVehicle: cleanVehicle,
          reason: params.reasonCode,
        },
      });

      return updated;
    });
  }

  /**
   * Explicit statutory verification
   */
  static async verifyEWayBill(id: string, verifiedByUserId: string) {
    const ewb = await prisma.eWayBill.findUnique({ where: { id } });
    if (!ewb) throw ApiError.notFound('E-Way Bill not found');

    if (new Date(ewb.validUpto) < new Date()) {
      throw ApiError.badRequest('Cannot verify an expired E-Way Bill');
    }

    const updated = await prisma.eWayBill.update({
      where: { id },
      data: { status: 'VERIFIED' },
    });

    await AuditService.log({
      userId: verifiedByUserId,
      action: 'VERIFY_EWAY_BILL',
      entity: 'EWAY_BILL',
      entityId: id,
      diffJson: { status: 'VERIFIED' },
    });

    return updated;
  }
}
