import { Request, Response } from 'express';
import { DriverService } from './driver.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class DriverController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;

    const { total, drivers } = await DriverService.list({ skip, limit, search, status });
    return ApiResponse.paginated(res, 'Drivers retrieved successfully', drivers, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const driver = await DriverService.getById(req.params.id);
    return ApiResponse.success(res, 'Driver profile retrieved', driver);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const driver = await DriverService.create({ ...req.body, currentUserId: req.user?.id });
    return ApiResponse.created(res, 'Driver registered successfully', driver);
  });

  static updatePermissions = asyncHandler(async (req: Request, res: Response) => {
    const updated = await DriverService.updatePermissions(req.params.id, req.body.permissions, req.user?.id);
    return ApiResponse.success(res, 'Driver permissions updated successfully', updated);
  });

  static addDocument = asyncHandler(async (req: Request, res: Response) => {
    let documentUrl = req.body.documentUrl;
    if (req.file) {
      documentUrl = `/uploads/${req.file.filename}`;
    }
    const doc = await DriverService.addDocument(req.params.id, { ...req.body, documentUrl });
    return ApiResponse.created(res, 'Driver document added successfully', doc);
  });
}
