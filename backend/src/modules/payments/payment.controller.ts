import { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class PaymentController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    let partyId = req.query.partyId as string;
    if (req.user?.roleType === 'PARTY') {
      partyId = req.user.partyId!;
    }

    const { total, payments } = await PaymentService.list({ skip, limit, partyId });
    return ApiResponse.paginated(res, 'Payments retrieved successfully', payments, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const payment = await PaymentService.getById(req.params.id);
    if (req.user?.roleType === 'PARTY' && payment.partyId !== req.user.partyId) {
      return ApiResponse.success(res, 'Access forbidden', null, 403);
    }
    return ApiResponse.success(res, 'Payment details retrieved', payment);
  });

  static record = asyncHandler(async (req: Request, res: Response) => {
    const payment = await PaymentService.recordPayment({
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Payment recorded and reconciled', payment);
  });
}
