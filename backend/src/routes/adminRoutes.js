import { Router } from 'express';
import {
  getAdminOverview,
  moderateJob,
  deleteJob,
  toggleUserStatus,
  toggleVerifyCompany,
  addCategory,
  deleteCategory,
  resolveReport,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Strictly enforce admin authorization on every administrative endpoint
router.use(authenticate, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.patch('/jobs/:id/moderate', moderateJob);
router.delete('/jobs/:id', deleteJob);
router.patch('/users/:id/status', toggleUserStatus);
router.patch('/companies/:id/verify', toggleVerifyCompany);
router.post('/categories', addCategory);
router.delete('/categories/:id', deleteCategory);
router.patch('/reports/:id', resolveReport);

export default router;
