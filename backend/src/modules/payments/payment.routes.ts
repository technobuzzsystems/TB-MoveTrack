import { Router } from 'express';
import { PaymentController } from './payment.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, PaymentController.list);
router.get('/:id', requireCustomerIsolation, PaymentController.getById);
router.post('/', requirePermission('payment:record'), PaymentController.record);

export default router;
