import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { assertObjectId } from '../middleware/validate.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({
    $or: [{ userId: req.user._id }, { role: req.user.role }],
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    ok: true,
    notifications: items.map((n) => n.toJSON()),
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'notificationId');
  const notif = await Notification.findById(req.params.id);
  if (!notif) {
    throw new AppError('Notification not found.', 404, 'NOT_FOUND');
  }

  const isTarget =
    notif.userId.toString() === req.user._id.toString() || notif.role === req.user.role;
  if (!isTarget) {
    throw new AppError('Not authorized to modify this notification.', 403, 'FORBIDDEN');
  }

  notif.read = true;
  await notif.save();
  res.json({ ok: true, notification: notif.toJSON() });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { $or: [{ userId: req.user._id }, { role: req.user.role }], read: false },
    { $set: { read: true } }
  );
  res.json({ ok: true, message: 'All notifications marked as read.' });
});
