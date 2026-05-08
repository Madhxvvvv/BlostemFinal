import 'dotenv/config';
import app from './app.js';
import { connectMongo } from './lib/mongo.js';
 // import { closeBrowser } from './renderer/pdfRenderer.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectMongo();
  const server = app.listen(PORT, () => {
    console.log(`[server] running on http://localhost:${PORT}`);
    console.log(`[server] health  → http://localhost:${PORT}/api/health`);
    console.log(`[server] generate→ POST http://localhost:${PORT}/api/generate`);
    console.log(`[server] pdf     → GET  http://localhost:${PORT}/api/generate/pdf?competitor=Stripe`);
  });

  // Graceful shutdown — close Chromium + Mongo on SIGTERM (Render sends this)
  const shutdown = async () => {
    console.log('[server] shutting down...');
    await closeBrowser();
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT',  shutdown);
}

start().catch((err) => {
  console.error('[server] failed to start:', err.message);
  process.exit(1);
});