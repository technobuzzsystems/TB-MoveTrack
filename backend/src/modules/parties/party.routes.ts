import { Router } from 'express';
import { PartyController } from './party.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, PartyController.list);
router.get('/:id', requireCustomerIsolation, PartyController.getById);
router.post('/', requirePermission('party:create'), PartyController.create);
router.post('/:id/addresses', requirePermission('party:edit'), PartyController.addAddress);
router.get('/:id/ledger', requireCustomerIsolation, PartyController.getLedger);

export default router;
