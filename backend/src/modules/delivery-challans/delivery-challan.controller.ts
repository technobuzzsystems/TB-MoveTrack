import { Request, Response } from 'express';
import { DeliveryChallanService } from './delivery-challan.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class DeliveryChallanController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;

    const { total, challans } = await DeliveryChallanService.list({ skip, limit, search });
    return ApiResponse.paginated(res, 'Challans retrieved successfully', challans, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const challan = await DeliveryChallanService.getById(req.params.id);
    return ApiResponse.success(res, 'Delivery Challan retrieved', challan);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const challan = await DeliveryChallanService.create({
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Delivery Challan generated', challan);
  });

  static updateWithVersion = asyncHandler(async (req: Request, res: Response) => {
    const { updates, changeReason } = req.body;
    const challan = await DeliveryChallanService.updateWithVersion(
      req.params.id,
      updates,
      changeReason || 'Details corrected',
      req.user?.id || 'SYSTEM'
    );
    return ApiResponse.success(res, 'Delivery Challan updated with new version snapshot', challan);
  });
}
