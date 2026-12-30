import { Router } from 'express';
import { ReportController } from './report.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);
router.use(requireRole(['ADMIN', 'OWNER', 'OPERATIONS_MANAGER', 'ACCOUNTANT']));

router.get('/dashboard-metrics', ReportController.getDashboardMetrics);
router.get('/vehicle-utilization', ReportController.getVehicleUtilization);
router.get('/driver-performance', ReportController.getDriverPerformance);
router.get('/outstanding-invoices', ReportController.getOutstandingInvoices);

export default router;
