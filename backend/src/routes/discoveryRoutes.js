import express from 'express';
import { discoverLeads } from '../controllers/discoveryController.js';

const router = express.Router();
router.post('/search', discoverLeads);

export default router;
