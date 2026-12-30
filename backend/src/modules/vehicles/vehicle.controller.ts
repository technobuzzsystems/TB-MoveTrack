import { Request, Response } from 'express';
import { VehicleService } from './vehicle.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { getPagination, formatPagination } from '../../utils/pagination';

export class VehicleController {
  static list = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = getPagination(req);
    const search = req.query.search as string;
    const status = req.query.status as any;
    const vehicleType = req.query.vehicleType as any;

    const { total, vehicles } = await VehicleService.list({ skip, limit, search, status, vehicleType });
    return ApiResponse.paginated(res, 'Vehicles retrieved successfully', vehicles, formatPagination(page, limit, total));
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const vehicle = await VehicleService.getById(req.params.id);
    return ApiResponse.success(res, 'Vehicle details retrieved', vehicle);
  });

  static create = asyncHandler(async (req: Request, res: Response) => {
    const vehicle = await VehicleService.create(req.body, req.user?.id);
    return ApiResponse.created(res, 'Vehicle created successfully', vehicle);
  });

  static update = asyncHandler(async (req: Request, res: Response) => {
    const vehicle = await VehicleService.update(req.params.id, req.body, req.user?.id);
    return ApiResponse.success(res, 'Vehicle updated successfully', vehicle);
  });

  static addDocument = asyncHandler(async (req: Request, res: Response) => {
    let documentUrl = req.body.documentUrl;
    if (req.file) {
      documentUrl = `/uploads/${req.file.filename}`;
    }
    const doc = await VehicleService.addDocument(req.params.id, { ...req.body, documentUrl }, req.user?.id);
    return ApiResponse.created(res, 'Vehicle document added successfully', doc);
  });

  static addMaintenance = asyncHandler(async (req: Request, res: Response) => {
    const record = await VehicleService.addMaintenance(req.params.id, req.body, req.user?.id);
    return ApiResponse.created(res, 'Maintenance record logged successfully', record);
  });

  static getNearby = asyncHandler(async (req: Request, res: Response) => {
    const latitude = parseFloat(req.query.latitude as string);
    const longitude = parseFloat(req.query.longitude as string);
    const radiusKm = req.query.radiusKm ? parseFloat(req.query.radiusKm as string) : undefined;
    const vehicleType = req.query.vehicleType as any;
    const status = req.query.status as any;
    const maxWeightNeededKg = req.query.maxWeightNeededKg
      ? parseFloat(req.query.maxWeightNeededKg as string)
      : undefined;

    if (isNaN(latitude) || isNaN(longitude)) {
      return ApiResponse.success(res, 'Both latitude and longitude parameters are required', null, 400);
    }

    const result = await VehicleService.getNearbyVehicles({
      latitude,
      longitude,
      radiusKm,
      vehicleType,
      status,
      maxWeightNeededKg,
    });

    return ApiResponse.success(res, 'Nearby service vehicles retrieved successfully', result);
  });

  static syncLocationByPlate = asyncHandler(async (req: Request, res: Response) => {
    const { registrationNumber, latitude, longitude } = req.body;
    const updated = await VehicleService.updateLocationByPlate(registrationNumber, parseFloat(latitude), parseFloat(longitude));
    return ApiResponse.success(res, 'Vehicle location synced', updated);
  });

  static updateLocation = asyncHandler(async (req: Request, res: Response) => {
    const { latitude, longitude } = req.body;
    const updated = await VehicleService.updateLocation(req.params.id, parseFloat(latitude), parseFloat(longitude));
    return ApiResponse.success(res, 'Vehicle location updated', updated);
  });
}
