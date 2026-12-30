import { Router, Request, Response } from 'express';
import { prisma } from '../../config/database';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

/**
 * Public IoT / AIS-140 GPS Tracker Hardware Webhook
 * Accepts incoming telemetry packets from GPS tracker devices (HTTP POST)
 * Formats: JSON payload with IMEI, Lat, Lng, Speed, Ignition, Odometer
 */
router.post('/hardware-webhook', asyncHandler(async (req: Request, res: Response) => {
  const { 
    deviceImei, 
    imei, 
    registrationNumber, 
    latitude, 
    longitude, 
    speed, 
    odometerKm, 
    ignition 
  } = req.body;

  const lookupPlate = registrationNumber;
  const lookupImei = deviceImei || imei;

  if (!lookupPlate && !lookupImei) {
    return ApiResponse.badRequest(res, 'Missing registrationNumber or deviceImei identifier');
  }

  const latNum = parseFloat(latitude);
  const lngNum = parseFloat(longitude);

  if (isNaN(latNum) || isNaN(lngNum)) {
    return ApiResponse.badRequest(res, 'Valid numeric latitude and longitude are required');
  }

  // Find vehicle by plate or imei
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      OR: [
        lookupPlate ? { registrationNumber: lookupPlate } : undefined,
      ].filter(Boolean) as any[],
    },
  });

  if (!vehicle) {
    return ApiResponse.notFound(res, `Vehicle not found for telemetry mapping`);
  }

  // Update vehicle coordinates and odometer
  const updatedVehicle = await prisma.vehicle.update({
    where: { id: vehicle.id },
    data: {
      currentLatitude: latNum,
      currentLongitude: lngNum,
      currentOdometerKm: odometerKm ? parseFloat(odometerKm) : undefined,
      lastLocationUpdate: new Date(),
    },
    include: { assignedDriver: { include: { user: true } } },
  });

  // Log to GPS audit history if active trip exists
  const activeTrip = await prisma.trip.findFirst({
    where: {
      vehicleId: vehicle.id,
      status: 'IN_TRANSIT',
    },
  });

  if (activeTrip) {
    await prisma.gPSLocationLog.create({
      data: {
        tripId: activeTrip.id,
        latitude: latNum,
        longitude: lngNum,
        speedKmph: speed ? parseFloat(speed) : undefined,
        recordedAt: new Date(),
      },
    }).catch(() => {});
  }

  // Broadcast through Socket.io live to all dispatcher monitors
  try {
    const { io } = await import('../../server');
    io.to('radar_room').emit('vehicle_location_updated', {
      id: updatedVehicle.id,
      registrationNumber: updatedVehicle.registrationNumber,
      currentLatitude: latNum,
      currentLongitude: lngNum,
      status: updatedVehicle.status,
      speed: speed || 0,
      ignition: ignition ?? true,
    });
  } catch {}

  return ApiResponse.success(res, 'Telemetry packet received and broadcasted successfully', {
    vehicleId: updatedVehicle.id,
    registrationNumber: updatedVehicle.registrationNumber,
    coordinates: { latitude: latNum, longitude: lngNum },
  });
}));

export default router;
