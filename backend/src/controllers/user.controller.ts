import { handle, HttpError, pick } from '../http';
import type { AuthRequest } from '../middleware/auth.middleware';

const requireSelf = (req: AuthRequest): void => {
  if (req.params.id !== req.user!._id.toString()) {
    throw new HttpError(403, 'You can only use your own profile');
  }
};

export const getUserProfile = handle(async (req, res) => {
  requireSelf(req);
  res.json({ success: true, data: req.user });
});

export const updateUserProfile = handle(async (req, res) => {
  requireSelf(req);
  const user = req.user!;
  user.set(pick(req.body, ['username', 'email', 'avatar']));
  await user.save();
  res.json({ success: true, data: user });
});
