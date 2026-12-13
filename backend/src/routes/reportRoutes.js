import { Router } from 'express';
import { createReport } from '../controllers/reportController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, createReport);

export default router;
