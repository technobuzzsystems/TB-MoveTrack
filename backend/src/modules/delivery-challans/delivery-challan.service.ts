import path from 'path';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { SequenceGenerator } from '../../utils/sequenceGenerator';
import { PdfGenerator } from '../../utils/pdfGenerator';
import { AuditService } from '../audit-logs/audit.service';

export class DeliveryChallanService {
  static async list(params: { skip: number; limit: number; search?: string }) {
    const where: any = {};
    if (params.search) {
      where.OR = [
        { challanNumber: { contains: params.search, mode: 'insensitive' } },
        { vehicleNumber: { contains: params.search, mode: 'insensitive' } },
        { driverName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, challans] = await Promise.all([
      prisma.deliveryChallan.count({ where }),
      prisma.deliveryChallan.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: { shipment: true, trip: true, versions: true },
      }),
    ]);

    return { total, challans };
  }

  static async getById(id: string) {
    const challan = await prisma.deliveryChallan.findUnique({
      where: { id },
      include: { shipment: true, trip: true, versions: { orderBy: { versionNumber: 'desc' } } },
    });
    if (!challan) throw ApiError.notFound('Delivery Challan not found');
    return challan;
  }

  static async create(data: {
    shipmentId: string;
    tripId?: string;
    consignorDetails: string;
    consigneeDetails: string;
    dispatchAddress: string;
    shipToAddress: string;
    goodsDescription: string;
    quantity: number;
    unit: string;
    hsnCode?: string;
    taxableValue: number;
    reasonForTransport: string;
    vehicleNumber: string;
    driverName?: string;
    currentUserId?: string;
  }) {
    const challanNumber = SequenceGenerator.generateCode('CHL');

    const challan = await prisma.deliveryChallan.create({
      data: {
        challanNumber,
        shipmentId: data.shipmentId,
        tripId: data.tripId || null,
        consignorDetails: data.consignorDetails,
        consigneeDetails: data.consigneeDetails,
        dispatchAddress: data.dispatchAddress,
        shipToAddress: data.shipToAddress,
        goodsDescription: data.goodsDescription,
        quantity: data.quantity,
        unit: data.unit,
        hsnCode: data.hsnCode,
        taxableValue: data.taxableValue,
        reasonForTransport: data.reasonForTransport,
        vehicleNumber: data.vehicleNumber.toUpperCase().trim(),
        driverName: data.driverName,
      },
    });

    // Generate PDF and QR code
    const fileName = `${challanNumber}.pdf`;
    const outputPath = path.resolve('./uploads/challans', fileName);
    try {
      await PdfGenerator.generateDeliveryChallan(challan, outputPath);
      await prisma.deliveryChallan.update({
        where: { id: challan.id },
        data: { pdfUrl: `/uploads/challans/${fileName}` },
      });
    } catch (e) {
      console.error('Challan PDF generation warning:', e);
    }

    // Save Initial Version Snapshot
    await prisma.deliveryChallanVersion.create({
      data: {
        deliveryChallanId: challan.id,
        versionNumber: 1,
        snapshotData: JSON.stringify(challan),
        changeReason: 'Initial generation',
        modifiedBy: data.currentUserId || 'SYSTEM',
      },
    });

    await AuditService.log({
      userId: data.currentUserId,
      action: 'CREATE',
      entity: 'DELIVERY_CHALLAN',
      entityId: challan.id,
      diffJson: { challanNumber: challan.challanNumber, vehicle: challan.vehicleNumber },
    });

    return challan;
  }

  /**
   * Version-controlled Delivery Challan update.
   * Keeps an immutable historical record of previous challan contents.
   */
  static async updateWithVersion(id: string, updates: any, changeReason: string, modifiedBy: string) {
    const existing = await prisma.deliveryChallan.findUnique({ where: { id } });
    if (!existing) throw ApiError.notFound('Challan not found');

    const nextVersion = existing.currentVersion + 1;

    return prisma.$transaction(async (tx) => {
      // 1. Snapshot previous state
      await tx.deliveryChallanVersion.create({
        data: {
          deliveryChallanId: id,
          versionNumber: nextVersion,
          snapshotData: JSON.stringify(existing),
          changeReason,
          modifiedBy,
        },
      });

      // 2. Update record
      const updated = await tx.deliveryChallan.update({
        where: { id },
        data: {
          ...updates,
          currentVersion: nextVersion,
        },
      });

      // 3. Regenerate PDF
      const fileName = `${updated.challanNumber}-v${nextVersion}.pdf`;
      const outputPath = path.resolve('./uploads/challans', fileName);
      try {
        await PdfGenerator.generateDeliveryChallan(updated, outputPath);
        await tx.deliveryChallan.update({
          where: { id },
          data: { pdfUrl: `/uploads/challans/${fileName}` },
        });
      } catch (e) {
        console.error('Challan PDF update warning:', e);
      }

      await AuditService.log({
        userId: modifiedBy,
        action: 'UPDATE_VERSION',
        entity: 'DELIVERY_CHALLAN',
        entityId: id,
        diffJson: { version: nextVersion, changeReason },
      });

      return updated;
    });
  }
}
