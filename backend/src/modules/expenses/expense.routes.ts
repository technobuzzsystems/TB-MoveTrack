import { Router } from 'express';
import { ExpenseController } from './expense.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/rbac.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(requireAuth);

router.post('/', upload.single('receipt'), ExpenseController.add);
router.get('/trip/:tripId', ExpenseController.listByTrip);
router.patch('/:id/approve', requirePermission('expense:approve'), ExpenseController.approve);

export default router;
