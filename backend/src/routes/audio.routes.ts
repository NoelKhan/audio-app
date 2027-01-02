import { Router } from 'express';

import {
  uploadAudioFile,
  getAudioFiles,
  getAudioFile,
  getPlayLink,
  streamAudioFile,
  updateAudioFile,
  deleteAudioFile,
} from '../controllers/audio.controller';
import { protect, protectByTicket } from '../middleware/auth.middleware';
import { limitUploads } from '../middleware/limits.middleware';
import { uploadAudio } from '../middleware/upload.middleware';

const router = Router();

router.get('/:id/play', protectByTicket, streamAudioFile);

router.use(protect); // Protect all routes below

router.post('/upload', limitUploads, uploadAudio, uploadAudioFile);
router.get('/', getAudioFiles);
router.get('/:id', getAudioFile);
router.get('/:id/link', getPlayLink);
router.get('/:id/stream', streamAudioFile);
router.put('/:id', updateAudioFile);
router.delete('/:id', deleteAudioFile);

export default router;
