import { Router } from 'express';
import { PodController } from './pod.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';

const router = Router();

router.use(requireAuth);

router.post('/', upload.single('signature'), PodController.record);
router.get('/trip/:tripId', PodController.getByTrip);

export default router;
