import { Router } from 'express';
import { DeliveryChallanController } from './delivery-challan.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, DeliveryChallanController.list);
router.get('/:id', requireCustomerIsolation, DeliveryChallanController.getById);
router.post('/', requirePermission('challan:create'), DeliveryChallanController.create);
router.put('/:id/version', requirePermission('challan:edit'), DeliveryChallanController.updateWithVersion);

export default router;
