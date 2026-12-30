import { Router } from 'express';
import { AuditLogController } from './audit.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);
router.use(requireRole(['ADMIN', 'OWNER']));

router.get('/', AuditLogController.list);

export default router;
