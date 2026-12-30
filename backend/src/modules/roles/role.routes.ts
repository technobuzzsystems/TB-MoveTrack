import { Router } from 'express';
import { RolePermissionController } from './role.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);
router.use(requireRole(['ADMIN', 'OWNER']));

router.get('/roles', RolePermissionController.listRoles);
router.post('/roles', RolePermissionController.createRole);
router.put('/roles/:id/permissions', RolePermissionController.updatePermissions);
router.get('/permissions', RolePermissionController.listPermissions);

export default router;
