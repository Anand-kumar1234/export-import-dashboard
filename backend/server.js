import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import leadRoutes from './src/routes/leadRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';
import emailRoutes from './src/routes/emailRoutes.js';
import discoveryRoutes from './src/routes/discoveryRoutes.js';
const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/leads', leadRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/discover', discoveryRoutes);
connectDB();

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Server is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
