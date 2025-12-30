import { Router } from 'express';
import {
  uploadAudioFile,
  getAudioFiles,
  getAudioFile,
  updateAudioFile,
  deleteAudioFile
} from '../controllers/audio.controller';
import { protect } from '../middleware/auth.middleware';
import { uploadAudio } from '../middleware/upload.middleware';

const router = Router();

router.use(protect); // Protect all routes

router.post('/upload', uploadAudio.single('audio'), uploadAudioFile);
router.get('/', getAudioFiles);
router.get('/:id', getAudioFile);
router.put('/:id', updateAudioFile);
router.delete('/:id', deleteAudioFile);

export default router;
