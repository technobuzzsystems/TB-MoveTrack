import { Router } from 'express';
import { DriverController } from './driver.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/rbac.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', DriverController.list);
router.get('/:id', DriverController.getById);
router.post('/', requirePermission('driver:create'), DriverController.create);
router.put('/:id/permissions', requirePermission('driver:manage-permissions'), DriverController.updatePermissions);
router.post('/:id/documents', requirePermission('driver:edit'), upload.single('file'), DriverController.addDocument);

export default router;
