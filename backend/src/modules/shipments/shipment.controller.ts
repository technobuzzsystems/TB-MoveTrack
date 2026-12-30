import { Request, Response } from 'express';
import { ShipmentService } from './shipment.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class ShipmentController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;
    const partyId = (req.query.partyId as string) || (req.user?.partyId || undefined);

    const { total, shipments } = await ShipmentService.list({ skip, limit, search, status, partyId });
    return ApiResponse.paginated(res, 'Shipments retrieved successfully', shipments, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const shipment = await ShipmentService.getById(req.params.id);
    // Enforce customer portal isolation
    if (req.user?.roleType === 'PARTY' && req.user.partyId !== shipment.partyId) {
      return ApiResponse.success(res, 'Access forbidden', null, 403);
    }
    return ApiResponse.success(res, 'Shipment details retrieved', shipment);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const partyId = req.user?.roleType === 'PARTY' ? req.user.partyId! : req.body.partyId;
    const shipment = await ShipmentService.create({
      ...req.body,
      partyId,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Shipment registered successfully', shipment);
  });

  static allocateToVehicle = asyncHandler(async (req: Request, res: Response) => {
    const allocation = await ShipmentService.allocateToVehicle({
      shipmentId: req.params.id,
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Shipment allocated to vehicle successfully', allocation);
  });
}
