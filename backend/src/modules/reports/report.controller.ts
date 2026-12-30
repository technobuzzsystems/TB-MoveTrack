import { Request, Response } from 'express';
import { ReportService } from './report.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

export class ReportController {
  static getDashboardMetrics = asyncHandler(async (req: Request, res: Response) => {
    const metrics = await ReportService.getDashboardMetrics();
    return ApiResponse.success(res, 'Dashboard metrics retrieved', metrics);
  });

  static getVehicleUtilization = asyncHandler(async (req: Request, res: Response) => {
    const report = await ReportService.getVehicleUtilization();
    return ApiResponse.success(res, 'Vehicle utilization report retrieved', report);
  });

  static getDriverPerformance = asyncHandler(async (req: Request, res: Response) => {
    const report = await ReportService.getDriverPerformance();
    return ApiResponse.success(res, 'Driver performance report retrieved', report);
  });

  static getOutstandingInvoices = asyncHandler(async (req: Request, res: Response) => {
    const report = await ReportService.getOutstandingInvoices();
    return ApiResponse.success(res, 'Outstanding invoices aging report retrieved', report);
  });
}
