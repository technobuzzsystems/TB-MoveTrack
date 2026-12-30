import { Router } from 'express';
import { TripController } from './trip.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requirePermission, requireCustomerIsolation } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', requireCustomerIsolation, TripController.list);
router.get('/:id', requireCustomerIsolation, TripController.getById);
router.post('/', requirePermission('trip:create'), TripController.create);
router.get('/:id/pre-dispatch-check', TripController.runPreDispatchCheck);
router.post('/:id/override-dispatch', requirePermission('trip:override-dispatch'), TripController.overridePreDispatch);
router.post('/:id/start', TripController.startTrip);
router.post('/:id/locations', TripController.logLocation);
router.post('/:id/submit', TripController.submitTrip);
router.post('/:id/verify', requirePermission('trip:verify'), TripController.verifyTrip);

export default router;
