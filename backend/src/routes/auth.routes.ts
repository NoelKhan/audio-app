import { Router } from 'express';

import { register, login, getMe } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { limitSignIn, limitSignUp } from '../middleware/limits.middleware';

const router = Router();

router.post('/register', limitSignUp, register);
router.post('/login', limitSignIn, login);
router.get('/me', protect, getMe);

export default router;
