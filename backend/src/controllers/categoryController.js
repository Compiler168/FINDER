import { Category } from '../models/Category.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ createdAt: 1 });
  res.json({ ok: true, categories: categories.map((c) => c.toJSON()) });
});
