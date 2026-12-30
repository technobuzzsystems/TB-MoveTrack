import path from 'path';
import { prisma } from '../../config/database';
import { ApiError } from '../../utils/ApiError';
import { SequenceGenerator } from '../../utils/sequenceGenerator';
import { PdfGenerator } from '../../utils/pdfGenerator';
import { AuditService } from '../audit-logs/audit.service';
import { InvoiceStatus, NoteType } from '@prisma/client';

export class InvoiceService {
  static async list(params: {
    skip: number;
    limit: number;
    partyId?: string;
    status?: InvoiceStatus;
    search?: string;
  }) {
    const where: any = {};
    if (params.partyId) where.partyId = params.partyId;
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { invoiceNumber: { contains: params.search, mode: 'insensitive' } },
        { party: { name: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [total, invoices] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        skip: params.skip,
        take: params.limit,
        orderBy: { invoiceDate: 'desc' },
        include: {
          party: { select: { id: true, name: true, gstin: true } },
          trip: { select: { id: true, tripNumber: true } },
          items: true,
          allocations: { include: { payment: true } },
          notes: true,
        },
      }),
    ]);

    return { total, invoices };
  }

  static async getById(id: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        party: true,
        trip: true,
        items: true,
        allocations: { include: { payment: true } },
        notes: true,
      },
    });
    if (!invoice) throw ApiError.notFound('Invoice not found');
    return invoice;
  }

  /**
   * Generates invoice from trip metrics (KM run, waiting hours, approved expenses)
   */
  static async generateFromTrip(data: {
    tripId: string;
    ratePerKm?: number;
    fixedTripRate?: number;
    waitingCharges?: number;
    loadingCharges?: number;
    otherCharges?: number;
    taxRatePercent?: number;
    dueDateDays?: number;
    currentUserId?: string;
  }) {
    const trip = await prisma.trip.findUnique({
      where: { id: data.tripId },
      include: { party: true, expenses: { where: { isApproved: true } } },
    });
    if (!trip) throw ApiError.notFound('Trip not found');

    const invoiceNumber = SequenceGenerator.generateCode('INV');
    const items: { description: string; quantity: number; unitRate: number; amount: number }[] = [];

    let subTotal = 0;

    // 1. Freight calculation
    if (data.fixedTripRate && data.fixedTripRate > 0) {
      items.push({
        description: `Fixed Freight Charge for Trip ${trip.tripNumber}`,
        quantity: 1,
        unitRate: data.fixedTripRate,
        amount: data.fixedTripRate,
      });
      subTotal += data.fixedTripRate;
    } else if (data.ratePerKm && trip.startOdometerKm && trip.endOdometerKm) {
      const distanceKm = Math.max(0, Number(trip.endOdometerKm) - Number(trip.startOdometerKm));
      const freightAmount = distanceKm * data.ratePerKm;
      items.push({
        description: `Per-KM Freight (${distanceKm} KM @ INR ${data.ratePerKm}/KM)`,
        quantity: distanceKm,
        unitRate: data.ratePerKm,
        amount: freightAmount,
      });
      subTotal += freightAmount;
    }

    // 2. Ancillary charges
    if (data.waitingCharges && data.waitingCharges > 0) {
      items.push({
        description: 'Detention / Waiting Charges',
        quantity: 1,
        unitRate: data.waitingCharges,
        amount: data.waitingCharges,
      });
      subTotal += data.waitingCharges;
    }

    if (data.loadingCharges && data.loadingCharges > 0) {
      items.push({
        description: 'Loading / Unloading Handling Charges',
        quantity: 1,
        unitRate: data.loadingCharges,
        amount: data.loadingCharges,
      });
      subTotal += data.loadingCharges;
    }

    // 3. Approved Toll / Parking Expenses reimbursement
    const approvedExpenseTotal = trip.expenses.reduce((acc, curr) => acc + Number(curr.amount), 0);
    if (approvedExpenseTotal > 0) {
      items.push({
        description: 'Approved Trip En-Route Toll / Parking Reimbursements',
        quantity: 1,
        unitRate: approvedExpenseTotal,
        amount: approvedExpenseTotal,
      });
      subTotal += approvedExpenseTotal;
    }

    const taxPercent = data.taxRatePercent !== undefined ? data.taxRatePercent : 18.0;
    const taxAmount = (subTotal * taxPercent) / 100;
    const totalAmount = subTotal + taxAmount;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (data.dueDateDays || trip.party.creditDays || 30));

    return prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          partyId: trip.partyId,
          tripId: trip.id,
          dueDate,
          subTotal,
          taxRatePercent: taxPercent,
          taxAmount,
          totalAmount,
          paidAmount: 0,
          balanceDue: totalAmount,
          status: 'ISSUED',
        },
      });

      // Insert line items
      await tx.invoiceItem.createMany({
        data: items.map((it) => ({
          invoiceId: invoice.id,
          description: it.description,
          quantity: it.quantity,
          unitRate: it.unitRate,
          amount: it.amount,
        })),
      });

      // Customer Ledger Entry (DEBIT)
      const lastLedger = await tx.customerLedger.findFirst({
        where: { partyId: trip.partyId },
        orderBy: { transactionDate: 'desc' },
      });
      const prevBal = lastLedger ? Number(lastLedger.runningBalance) : 0;
      const newBal = prevBal + totalAmount;

      await tx.customerLedger.create({
        data: {
          partyId: trip.partyId,
          transactionType: 'INVOICE_GENERATION',
          referenceId: invoice.id,
          referenceNumber: invoice.invoiceNumber,
          debitAmount: totalAmount,
          creditAmount: 0,
          runningBalance: newBal,
          description: `Invoice issued for Trip ${trip.tripNumber}`,
        },
      });

      // Generate PDF
      const fileName = `${invoiceNumber}.pdf`;
      const outputPath = path.resolve('./uploads/invoices', fileName);
      try {
        const fullInvoice = await tx.invoice.findUnique({
          where: { id: invoice.id },
          include: { party: true, items: true },
        });
        await PdfGenerator.generateInvoice(fullInvoice, outputPath);
        await tx.invoice.update({
          where: { id: invoice.id },
          data: { pdfUrl: `/uploads/invoices/${fileName}` },
        });
      } catch (err) {
        console.error('Invoice PDF generation warning:', err);
      }

      await tx.trip.update({
        where: { id: trip.id },
        data: { status: 'INVOICED' },
      });

      await AuditService.log({
        userId: data.currentUserId,
        action: 'GENERATE_INVOICE',
        entity: 'INVOICE',
        entityId: invoice.id,
        diffJson: { invoiceNumber, totalAmount, partyId: trip.partyId },
      });

      return tx.invoice.findUnique({
        where: { id: invoice.id },
        include: { items: true, party: true },
      });
    });
  }

  /**
   * Controlled Financial Adjustment: Credit / Debit Note
   */
  static async issueCreditDebitNote(params: {
    invoiceId: string;
    noteType: NoteType;
    amount: number;
    reason: string;
    userId: string;
  }) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: params.invoiceId },
      include: { party: true },
    });
    if (!invoice) throw ApiError.notFound('Invoice not found');

    const noteNumber = SequenceGenerator.generateCode(params.noteType === 'CREDIT_NOTE' ? 'CN' : 'DN');
    const noteAmount = Number(params.amount);

    return prisma.$transaction(async (tx) => {
      const note = await tx.creditDebitNote.create({
        data: {
          noteNumber,
          invoiceId: params.invoiceId,
          noteType: params.noteType,
          amount: noteAmount,
          reason: params.reason,
          issuedBy: params.userId,
        },
      });

      let updatedBalanceDue = Number(invoice.balanceDue);
      let debit = 0;
      let credit = 0;

      if (params.noteType === 'CREDIT_NOTE') {
        updatedBalanceDue = Math.max(0, updatedBalanceDue - noteAmount);
        credit = noteAmount;
      } else {
        updatedBalanceDue = updatedBalanceDue + noteAmount;
        debit = noteAmount;
      }

      await tx.invoice.update({
        where: { id: params.invoiceId },
        data: { balanceDue: updatedBalanceDue },
      });

      const lastLedger = await tx.customerLedger.findFirst({
        where: { partyId: invoice.partyId },
        orderBy: { transactionDate: 'desc' },
      });
      const prevBal = lastLedger ? Number(lastLedger.runningBalance) : 0;
      const newBal = prevBal + debit - credit;

      await tx.customerLedger.create({
        data: {
          partyId: invoice.partyId,
          transactionType: params.noteType === 'CREDIT_NOTE' ? 'CREDIT_NOTE_ISSUED' : 'DEBIT_NOTE_ISSUED',
          referenceId: note.id,
          referenceNumber: note.noteNumber,
          debitAmount: debit,
          creditAmount: credit,
          runningBalance: newBal,
          description: `${params.noteType} issued for Invoice ${invoice.invoiceNumber}: ${params.reason}`,
        },
      });

      await AuditService.log({
        userId: params.userId,
        action: 'ISSUE_NOTE',
        entity: 'CREDIT_DEBIT_NOTE',
        entityId: note.id,
        diffJson: { noteNumber, noteType: params.noteType, amount: noteAmount },
      });

      return note;
    });
  }
}
