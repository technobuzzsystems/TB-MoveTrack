import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import { PodStatus } from '@prisma/client';

export class PodService {
  static async recordPod(data: {
    tripId: string;
    shipmentId: string;
    receiverName: string;
    receiverPhone?: string;
    receiverSignature?: string;
    deliveryPhotoUrls?: string;
    deliveredQuantity: number;
    rejectedQuantity?: number;
    rejectionReason?: string;
    status?: PodStatus;
    currentUserId?: string;
  }) {
    const shipment = await prisma.shipment.findUnique({
      where: { id: data.shipmentId },
      include: { items: true },
    });
    if (!shipment) throw ApiError.notFound('Shipment not found');

    const totalShipmentQty = shipment.items.reduce((acc, it) => acc + Number(it.quantity), 0);
    const delivered = Number(data.deliveredQuantity);
    const rejected = Number(data.rejectedQuantity || 0);

    let calculatedStatus: PodStatus = data.status || 'FULL_DELIVERY';
    if (rejected > 0 && delivered > 0) {
      calculatedStatus = 'PARTIAL_DELIVERY';
    } else if (delivered === 0 && rejected > 0) {
      calculatedStatus = 'REJECTED';
    }

    return prisma.$transaction(async (tx) => {
      const pod = await tx.proofOfDelivery.create({
        data: {
          tripId: data.tripId,
          shipmentId: data.shipmentId,
          receiverName: data.receiverName,
          receiverPhone: data.receiverPhone,
          receiverSignature: data.receiverSignature,
          deliveryPhotoUrls: data.deliveryPhotoUrls,
          deliveredQuantity: delivered,
          rejectedQuantity: rejected,
          rejectionReason: data.rejectionReason,
          status: calculatedStatus,
        },
      });

      // Update shipment status accordingly
      const newShipmentStatus =
        calculatedStatus === 'FULL_DELIVERY'
          ? 'DELIVERED'
          : calculatedStatus === 'PARTIAL_DELIVERY'
          ? 'PARTIALLY_DELIVERED'
          : 'REJECTED';

      await tx.shipment.update({
        where: { id: data.shipmentId },
        data: { status: newShipmentStatus },
      });

      await AuditService.log({
        userId: data.currentUserId,
        action: 'RECORD_POD',
        entity: 'PROOF_OF_DELIVERY',
        entityId: pod.id,
        diffJson: { shipmentId: data.shipmentId, delivered, rejected, status: calculatedStatus },
      });

      return pod;
    });
  }

  static async getByTripId(tripId: string) {
    return prisma.proofOfDelivery.findMany({
      where: { tripId },
      include: { shipment: true },
    });
  }
}
