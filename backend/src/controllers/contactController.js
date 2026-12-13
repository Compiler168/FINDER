import { ContactMessage } from '../models/ContactMessage.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireNonEmptyString, validateEmail } from '../middleware/validate.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const name = requireNonEmptyString(body.name, 'Name', 2, 100);
  const email = validateEmail(body.email);
  const subject =
    typeof body.subject === 'string' && body.subject.trim()
      ? body.subject.trim().slice(0, 180)
      : 'General Inquiry';
  const message = requireNonEmptyString(body.message, 'Message', 5, 2000);

  const saved = await ContactMessage.create({ name, email, subject, message });

  res.status(201).json({
    ok: true,
    contactMessage: saved.toJSON(),
  });
});
