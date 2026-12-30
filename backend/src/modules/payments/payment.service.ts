import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { SequenceGenerator } from '../../utils/sequenceGenerator';
import { AuditService } from '../audit-logs/audit.service';
import { PaymentMode } from '@prisma/client';

export class PaymentService {
  static async list(params: { skip: number; limit: number; partyId?: string }) {
    const where: any = {};
    if (params.partyId) where.partyId = params.partyId;

    const [total, payments] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { paymentDate: 'desc' },
        include: {
          party: { select: { id: true, name: true } },
          allocations: { include: { invoice: true } },
        },
      }),
    ]);

    return { total, payments };
  }

  static async getById(id: string) {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        party: true,
        allocations: { include: { invoice: true } },
      },
    });
    if (!payment) throw ApiError.notFound('Payment not found');
    return payment;
  }

  /**
   * Records full or partial customer payments with multi-invoice reconciliation
   */
  static async recordPayment(data: {
    partyId: string;
    amount: number;
    paymentMode: PaymentMode;
    transactionRef?: string;
    notes?: string;
    allocations?: { invoiceId: string; allocatedAmount: number }[];
    currentUserId?: string;
  }) {
    const totalAmount = Number(data.amount);
    if (totalAmount <= 0) throw ApiError.badRequest('Payment amount must be greater than zero');

    const receiptNumber = SequenceGenerator.generateCode('RCP');

    return prisma.$transaction(async (tx) => {
      // 1. Create Payment Receipt
      const payment = await tx.payment.create({
        data: {
          receiptNumber,
          partyId: data.partyId,
          amount: totalAmount,
          paymentMode: data.paymentMode,
          transactionRef: data.transactionRef,
          notes: data.notes,
        },
      });

      // 2. Reconcile with allocated invoices
      if (data.allocations && data.allocations.length > 0) {
        for (const alloc of data.allocations) {
          const inv = await tx.invoice.findUnique({ where: { id: alloc.invoiceId } });
          if (!inv) continue;

          const allocAmt = Number(alloc.allocatedAmount);
          const newPaid = Number(inv.paidAmount) + allocAmt;
          const newBalance = Math.max(0, Number(inv.balanceDue) - allocAmt);
          const newStatus = newBalance === 0 ? 'PAID' : 'PARTIALLY_PAID';

          await tx.invoice.update({
            where: { id: alloc.invoiceId },
            data: {
              paidAmount: newPaid,
              balanceDue: newBalance,
              status: newStatus,
            },
          });

          await tx.paymentAllocation.create({
            data: {
              paymentId: payment.id,
              invoiceId: alloc.invoiceId,
              allocatedAmount: allocAmt,
            },
          });
        }
      }

      // 3. Customer Ledger Entry (CREDIT)
      const lastLedger = await tx.customerLedger.findFirst({
        where: { partyId: data.partyId },
        orderBy: { transactionDate: 'desc' },
      });
      const prevBal = lastLedger ? Number(lastLedger.runningBalance) : 0;
      const newBal = prevBal - totalAmount;

      await tx.customerLedger.create({
        data: {
          partyId: data.partyId,
          transactionType: 'PAYMENT_RECEIVED',
          referenceId: payment.id,
          referenceNumber: payment.receiptNumber,
          debitAmount: 0,
          creditAmount: totalAmount,
          runningBalance: newBal,
          description: `Payment received via ${data.paymentMode} Ref: ${data.transactionRef || 'N/A'}`,
        },
      });

      await AuditService.log({
        userId: data.currentUserId,
        action: 'RECORD_PAYMENT',
        entity: 'PAYMENT',
        entityId: payment.id,
        diffJson: { receiptNumber, amount: totalAmount, partyId: data.partyId },
      });

      return tx.payment.findUnique({
        where: { id: payment.id },
        include: { allocations: { include: { invoice: true } } },
      });
    });
  }
}
