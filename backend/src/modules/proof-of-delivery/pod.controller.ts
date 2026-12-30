import { Request, Response } from 'express';
import { PodService } from './pod.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

export class PodController {
  static record = asyncHandler(async (req: Request, res: Response) => {
    let receiverSignature = req.body.receiverSignature;
    let deliveryPhotoUrls = req.body.deliveryPhotoUrls;

    if (req.file) {
      receiverSignature = `/uploads/${req.file.filename}`;
    }

    const pod = await PodService.recordPod({
      ...req.body,
      receiverSignature,
      deliveryPhotoUrls,
      currentUserId: req.user?.id,
    });
    return ApiResponse.created(res, 'Proof of Delivery recorded successfully', pod);
  });

  static getByTrip = asyncHandler(async (req: Request, res: Response) => {
    const records = await PodService.getByTripId(req.params.tripId);
    return ApiResponse.success(res, 'POD records retrieved', records);
  });
}
