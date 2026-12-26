import express from 'express';
import { classifyLeads } from '../controllers/aiController.js';

const router = express.Router();

router.post('/classify', classifyLeads);

export default router;
