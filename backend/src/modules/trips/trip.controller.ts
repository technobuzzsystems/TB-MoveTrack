import { Request, Response } from 'express';
import { TripService } from './trip.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class TripController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;
    const vehicleId = req.query.vehicleId as string;

    // Isolate by driver or customer if relevant
    let driverId = req.query.driverId as string;
    if (req.user?.roleType === 'DRIVER') {
      driverId = req.user.driverId!;
    }
    let partyId = req.query.partyId as string;
    if (req.user?.roleType === 'PARTY') {
      partyId = req.user.partyId!;
    }

    const { total, trips } = await TripService.list({
      skip,
      limit,
      search,
      status,
      driverId,
      vehicleId,
      partyId,
    });
    return ApiResponse.paginated(res, 'Trips retrieved successfully', trips, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const trip = await TripService.getById(req.params.id);

    // Enforce driver / customer isolation
    if (req.user?.roleType === 'DRIVER' && trip.driverId !== req.user.driverId) {
      return ApiResponse.success(res, 'Access forbidden', null, 403);
    }
    if (req.user?.roleType === 'PARTY' && trip.partyId !== req.user.partyId) {
      return ApiResponse.success(res, 'Access forbidden', null, 403);
    }

    return ApiResponse.success(res, 'Trip details retrieved', trip);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const trip = await TripService.create({
      ...req.body,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Trip created successfully', trip);
  });

  static runPreDispatchCheck = asyncHandler(async (req: Request, res: Response) => {
    const result = await TripService.runPreDispatchCheck(req.params.id);
    return ApiResponse.success(res, 'Pre-dispatch document verification completed', result);
  });

  static overridePreDispatch = asyncHandler(async (req: Request, res: Response) => {
    const { reason } = req.body;
    const updated = await TripService.overridePreDispatch(req.params.id, reason, req.user!.id);
    return ApiResponse.success(res, 'Pre-dispatch checklist overridden by administrator', updated);
  });

  static startTrip = asyncHandler(async (req: Request, res: Response) => {
    const { startingKm, startLocation } = req.body;
    const updated = await TripService.startTrip(req.params.id, startingKm, startLocation, req.user!.id);
    return ApiResponse.success(res, 'Trip started successfully', updated);
  });

  static logLocation = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude, speed } = req.body;
    const loc = await TripService.logLocation(req.params.id, latitude, longitude, speed);
    return ApiResponse.created(res, 'Telemetry location logged', loc);
  });

  static submitTrip = asyncHandler(async (req: Request, res: Response) => {
    const { endingKm, endLocation } = req.body;
    const updated = await TripService.submitTrip(req.params.id, endingKm, endLocation, req.user!.id);
    return ApiResponse.success(res, 'Trip submitted for verification', updated);
  });

  static verifyTrip = asyncHandler(async (req: Request, res: Response) => {
    const verified = await TripService.verifyTrip(req.params.id, req.user!.id);
    return ApiResponse.success(res, 'Trip verified and finalized', verified);
  });
}
