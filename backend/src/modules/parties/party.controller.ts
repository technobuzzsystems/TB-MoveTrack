import { Request, Response } from 'express';
import { PartyService } from './party.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class PartyController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const partyType = req.query.partyType as any;

    const { total, parties } = await PartyService.list({ skip, limit, search, partyType });
    return ApiResponse.paginated(res, 'Parties retrieved successfully', parties, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const party = await PartyService.getById(req.params.id);
    return ApiResponse.success(res, 'Party details retrieved', party);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const party = await PartyService.create({ ...req.body, currentUserId: req.user?.id });
    return ApiResponse.created(res, 'Party created successfully', party);
  });

  static addAddress = asyncHandler(async (req: Request, res: Response) => {
    const address = await PartyService.addAddress(req.params.id, req.body);
    return ApiResponse.created(res, 'Address added successfully', address);
  });

  static getLedger = asyncHandler(async (req: Request, res: Response) => {
    const ledger = await PartyService.getLedger(req.params.id);
    return ApiResponse.success(res, 'Customer ledger retrieved', ledger);
  });
}
