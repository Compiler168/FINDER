import { Router } from 'express';
import { getSavedJobs, toggleSavedJob } from '../controllers/savedJobController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, requireRole('seeker'), getSavedJobs);
router.post('/:jobId/toggle', authenticate, requireRole('seeker'), toggleSavedJob);

export default router;
