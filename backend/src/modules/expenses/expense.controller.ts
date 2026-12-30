import { Request, Response } from 'express';
import { ExpenseService } from './expense.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

export class ExpenseController {
  static add = asyncHandler(async (req: Request, res: Response) => {
    let receiptUrl = req.body.receiptUrl;
    if (req.file) {
      receiptUrl = `/uploads/${req.file.filename}`;
    }

    const expense = await ExpenseService.addExpense({
      ...req.body,
      amount: parseFloat(req.body.amount),
      receiptUrl,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Trip expense submitted', expense);
  });

  static listByTrip = asyncHandler(async (req: Request, res: Response) => {
    const expenses = await ExpenseService.listByTrip(req.params.tripId);
    return ApiResponse.success(res, 'Trip expenses retrieved', expenses);
  });

  static approve = asyncHandler(async (req: Request, res: Response) => {
    const { isApproved } = req.body;
    const expense = await ExpenseService.approveExpense(req.params.id, isApproved, req.user!.id);
    return ApiResponse.success(res, `Expense ${isApproved ? 'approved' : 'rejected'}`, expense);
  });
}
