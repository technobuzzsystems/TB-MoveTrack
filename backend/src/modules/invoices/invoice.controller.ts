import { Request, Response } from 'express';
import { InvoiceService } from './invoice.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class InvoiceController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;
    let partyId = req.query.partyId as string;
    if (req.user?.roleType === 'PARTY') {
      partyId = req.user.partyId!;
    }

    const { total, invoices } = await InvoiceService.list({ skip, limit, search, status, partyId });
    return ApiResponse.paginated(res, 'Invoices retrieved successfully', invoices, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await InvoiceService.getById(req.params.id);
    if (req.user?.roleType === 'PARTY' && invoice.partyId !== req.user.partyId) {
      return ApiResponse.success(res, 'Access forbidden', null, 403);
    }
    return ApiResponse.success(res, 'Invoice details retrieved', invoice);
  });

  static generateFromTrip = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await InvoiceService.generateFromTrip({
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Invoice generated successfully', invoice);
  });

  static issueNote = asyncHandler(async (req: Request, res: Response) => {
    const note = await InvoiceService.issueCreditDebitNote({
      invoiceId: req.params.id,
      noteType: req.body.noteType,
      amount: parseFloat(req.body.amount),
      reason: req.body.reason,
      userId: req.user!.id,
    });
    return ApiResponse.created(res, 'Credit/Debit note issued and financial ledger adjusted', note);
  });
}
