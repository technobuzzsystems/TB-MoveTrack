import { Router } from 'express';
import { EWayBillController } from './eway-bill.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(requireAuth);

router.post('/check-applicability', EWayBillController.checkApplicability);
router.get('/', requireCustomerIsolation, EWayBillController.list);
router.get('/:id', requireCustomerIsolation, EWayBillController.getById);
router.post('/', requirePermission('ewaybill:create'), upload.single('file'), EWayBillController.record);
router.post('/:id/update-vehicle', requirePermission('ewaybill:edit'), EWayBillController.updateVehicle);
router.post('/:id/verify', requirePermission('ewaybill:verify'), EWayBillController.verify);

export default router;
