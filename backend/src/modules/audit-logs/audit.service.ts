import { prisma } from '../../config/database';

export class AuditService {
  static async log(params: {
    userId?: string | null;
    action: string;
    entity: string;
    entityId: string;
    ipAddress?: string;
    diffJson?: any;
  }) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: params.userId || null,
          action: params.action,
          entity: params.entity,
          entityId: params.entityId,
          ipAddress: params.ipAddress || null,
          diffJson: params.diffJson ? JSON.stringify(params.diffJson) : null,
        },
      });
    } catch (err) {
      console.error('Failed to write audit log:', err);
    }
  }
}
