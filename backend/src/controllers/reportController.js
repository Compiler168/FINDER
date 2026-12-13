import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireNonEmptyString, validateEnum } from '../middleware/validate.js';

export const createReport = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const targetType = validateEnum(
    body.targetType,
    ['Job', 'Job Post', 'Company', 'User', 'User Account'],
    'targetType'
  );
  const targetId = requireNonEmptyString(String(body.targetId || ''), 'targetId', 1, 120);
  const targetTitle = requireNonEmptyString(body.targetTitle, 'Target title', 2, 180);
  const reason = requireNonEmptyString(body.reason, 'Reason', 5, 1000);
  const severity = validateEnum(body.severity || 'Medium', ['Low', 'Medium', 'High'], 'severity');

  const report = await Report.create({
    targetType,
    targetId,
    targetTitle,
    reportedBy: req.user?.name || 'Anonymous Visitor',
    reporterId: req.user?._id || null,
    reason,
    severity,
    status: 'Open',
    createdAtLabel: new Date().toISOString().slice(0, 10),
  });

  const admins = await User.find({ role: 'admin', status: 'Active' }).select('_id');
  if (admins.length > 0) {
    await Notification.insertMany(
      admins.map((admin) => ({
        userId: admin._id,
        role: 'admin',
        type: 'report',
        title: `New ${targetType} Report`,
        message: `${targetTitle}: ${reason}`,
      }))
    );
  }

  res.status(201).json({ ok: true, report: report.toJSON() });
});
