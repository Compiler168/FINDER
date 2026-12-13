import { Router } from 'express';
import {
  getMyApplications,
  getEmployerApplications,
  applyToJob,
  updateApplicationStatus,
  withdrawApplication,
} from '../controllers/applicationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/mine', authenticate, requireRole('seeker'), getMyApplications);
router.get('/employer', authenticate, requireRole('employer'), getEmployerApplications);
router.post('/', authenticate, requireRole('seeker'), applyToJob);
router.patch('/:id/status', authenticate, requireRole('employer', 'admin'), updateApplicationStatus);
router.delete('/:id', authenticate, requireRole('seeker'), withdrawApplication);

export default router;
