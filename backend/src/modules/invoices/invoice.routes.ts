import { Router } from 'express';
import { InvoiceController } from './invoice.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, InvoiceController.list);
router.get('/:id', requireCustomerIsolation, InvoiceController.getById);
router.post('/generate-from-trip', requirePermission('invoice:create'), InvoiceController.generateFromTrip);
router.post('/:id/notes', requirePermission('invoice:issue-note'), InvoiceController.issueNote);

export default router;
