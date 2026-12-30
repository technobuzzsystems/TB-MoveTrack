import { Request, Response } from 'express';
import { EWayBillService } from './eway-bill.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class EWayBillController {
  static checkApplicability = asyncHandler(async (req: Request, res: Response) => {
    const result = EWayBillService.checkApplicability(req.body);
    return ApiResponse.success(res, 'E-Way Bill applicability evaluation result', result);
  });

  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;
    const expiringWithinHours = req.query.expiringWithinHours
      ? parseInt(req.query.expiringWithinHours as string, 10)
      : undefined;

    const { total, ewbRecords } = await EWayBillService.list({
      skip,
      limit,
      search,
      status,
      expiringWithinHours,
    });
    return ApiResponse.paginated(res, 'E-Way Bills retrieved successfully', ewbRecords, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const record = await EWayBillService.getById(req.params.id);
    return ApiResponse.success(res, 'E-Way Bill details retrieved', record);
  });

  static record = asyncHandler(async (req: Request, res: Response) => {
    let documentPdfUrl = req.body.documentPdfUrl;
    if (req.file) {
      documentPdfUrl = `/uploads/${req.file.filename}`;
    }

    const record = await EWayBillService.recordEWayBill({
      ...req.body,
      documentPdfUrl,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'E-Way Bill recorded successfully (Pending verification)', record);
  });

  static updateVehicle = asyncHandler(async (req: Request, res: Response) => {
    const updated = await EWayBillService.updatePartBVehicle({
      ewayBillId: req.params.id,
      newVehicleNumber: req.body.newVehicleNumber,
      fromPlace: req.body.fromPlace,
      reasonCode: req.body.reasonCode,
      reasonRemark: req.body.reasonRemark,
      userId: req.user?.id || 'SYSTEM',
    });
    return ApiResponse.success(res, 'Part-B vehicle updated and historical audit logged', updated);
  });

  static verify = asyncHandler(async (req: Request, res: Response) => {
    const verified = await EWayBillService.verifyEWayBill(req.params.id, req.user?.id || 'SYSTEM');
    return ApiResponse.success(res, 'E-Way Bill status verified', verified);
  });
}
