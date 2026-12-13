import { Router } from 'express';
import { listCompanies, getCompanyById, updateCompany } from '../controllers/companyController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', listCompanies);
router.get('/:id', getCompanyById);
router.patch('/:id', authenticate, requireRole('employer'), updateCompany);

export default router;
