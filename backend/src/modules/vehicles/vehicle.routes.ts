import { Router } from 'express';
import { VehicleController } from './vehicle.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/rbac.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(requireAuth);

router.get('/nearby', VehicleController.getNearby);
router.patch('/location-sync', VehicleController.syncLocationByPlate);
router.get('/', VehicleController.list);
router.get('/:id', VehicleController.getById);
router.post('/', requirePermission('vehicle:create'), VehicleController.create);
router.put('/:id', requirePermission('vehicle:edit'), VehicleController.update);
router.patch('/:id/location', VehicleController.updateLocation);
router.post('/:id/documents', requirePermission('vehicle:edit'), upload.single('file'), VehicleController.addDocument);
router.post('/:id/maintenance', requirePermission('vehicle:edit'), VehicleController.addMaintenance);

export default router;
