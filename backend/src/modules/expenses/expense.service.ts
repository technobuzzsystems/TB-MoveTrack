import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { AuditService } from '../audit-logs/audit.service';
import { ExpenseCategory } from '@prisma/client';

export class ExpenseService {
  static async addExpense(data: {
    tripId: string;
    category: ExpenseCategory;
    amount: number;
    receiptUrl?: string;
    description?: string;
    currentUserId?: string;
  }) {
    const expense = await prisma.tripExpense.create({
      data: {
        tripId: data.tripId,
        category: data.category,
        amount: data.amount,
        receiptUrl: data.receiptUrl,
        description: data.description,
        isApproved: false,
      },
    });

    await AuditService.log({
      userId: data.currentUserId,
      action: 'ADD_EXPENSE',
      entity: 'TRIP_EXPENSE',
      entityId: expense.id,
      diffJson: { tripId: data.tripId, category: data.category, amount: data.amount },
    });

    return expense;
  }

  static async listByTrip(tripId: string) {
    return prisma.tripExpense.findMany({
      where: { tripId },
      orderBy: { incurredAt: 'desc' },
    });
  }

  static async approveExpense(id: string, isApproved: boolean, adminUserId: string) {
    const expense = await prisma.tripExpense.update({
      where: { id },
      data: {
        isApproved,
        approvedBy: adminUserId,
      },
    });

    await AuditService.log({
      userId: adminUserId,
      action: isApproved ? 'APPROVE_EXPENSE' : 'REJECT_EXPENSE',
      entity: 'TRIP_EXPENSE',
      entityId: id,
      diffJson: { isApproved },
    });

    return expense;
  }
}
