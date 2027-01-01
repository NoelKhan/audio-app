import { Router } from 'express';

import {
  uploadAudioFile,
  getAudioFiles,
  getAudioFile,
  streamAudioFile,
  updateAudioFile,
  deleteAudioFile,
} from '../controllers/audio.controller';
import { protect } from '../middleware/auth.middleware';
import { limitUploads } from '../middleware/limits.middleware';
import { uploadAudio } from '../middleware/upload.middleware';

const router = Router();

router.use(protect); // Protect all routes

router.post('/upload', limitUploads, uploadAudio, uploadAudioFile);
router.get('/', getAudioFiles);
router.get('/:id', getAudioFile);
router.get('/:id/stream', streamAudioFile);
router.put('/:id', updateAudioFile);
router.delete('/:id', deleteAudioFile);

export default router;
