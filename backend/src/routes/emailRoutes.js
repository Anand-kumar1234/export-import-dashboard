import express from 'express';
import { upload } from '../middlewares/upload.js';
import { sendCampaignEmails, getEmailHistory } from '../controllers/emailController.js';

const router = express.Router();

// 'pdf' field name frontend ke FormData se match hona chahiye
router.post('/send', upload.single('pdf'), sendCampaignEmails);
router.get('/history', getEmailHistory);

export default router;
