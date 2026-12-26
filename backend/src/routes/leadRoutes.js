import express from 'express';
import { upload } from '../middlewares/upload.js';
import {
  addLead,
  getLeads,
  uploadCsvLeads,
  validatePendingLeads,
} from '../controllers/leadController.js';

const router = express.Router();

router.post('/', addLead);
router.get('/', getLeads);
router.post('/upload-csv', upload.single('csv'), uploadCsvLeads);
router.post('/validate', validatePendingLeads);

export default router;
