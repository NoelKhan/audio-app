import { Router } from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.use(protect); // Protect all routes

router.get('/:id', getUserProfile);
router.put('/:id', updateUserProfile);

export default router;
