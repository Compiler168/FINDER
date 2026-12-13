import { Router } from 'express';
import { listJobs, getJobById, createJob, updateJob } from '../controllers/jobController.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', authenticate, requireRole('employer'), createJob);
router.patch('/:id', authenticate, requireRole('employer'), updateJob);

export default router;
