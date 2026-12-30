import { Router } from 'express';
import { ShipmentController } from './shipment.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, ShipmentController.list);
router.get('/:id', requireCustomerIsolation, ShipmentController.getById);
router.post('/', requirePermission('shipment:create'), ShipmentController.create);
router.post('/:id/allocations', requirePermission('shipment:allocate'), ShipmentController.allocateToVehicle);

export default router;
