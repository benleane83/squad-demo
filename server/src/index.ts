import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { initDb } from './db/index.js';
import releasesRouter from './routes/releases.js';
import { scrapeAll } from './services/scrapeOrchestrator.js';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Initialize database on startup
initDb();

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// API routes
app.use('/api', releasesRouter);

// Error handling middleware
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  },
);

// Optional daily cron job (6:00 AM)
if (process.env.ENABLE_CRON === 'true') {
  cron.schedule('0 6 * * *', async () => {
    console.log('Cron: Starting daily scrape...');
    try {
      const count = await scrapeAll();
      console.log(`Cron: Daily scrape complete. ${count} releases upserted.`);
    } catch (err) {
      console.error('Cron: Daily scrape failed:', err);
    }
  });
  console.log('Cron: Daily scrape scheduled for 6:00 AM');
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
