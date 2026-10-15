import express from 'express';
import { runFullPipeline } from '../agent/orchestrator.js';
import { renderHTML } from '../renderer/htmlRenderer.js';
import { renderPDF } from '../renderer/pdfRenderer.js';

const router = express.Router();

// SSE stream
router.get('/stream', (req, res) => {
  const { competitor } = req.query;
  if (!competitor) return res.status(400).json({ error: 'competitor required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  let open = true;
  const send = (d) => { if (open) res.write(`data: ${JSON.stringify(d)}\n\n`); };
  req.on('close', () => { open = false; });

  runFullPipeline(competitor, (stage) => send({ stage }))
    .then((doc) => { send({ stage: 'complete', data: doc }); res.end(); })
    .catch((err) => { send({ stage: 'error', msg: err.message }); res.end(); });
});

// PDF download
router.get('/pdf', async (req, res, next) => {
  try {
    const { competitor } = req.query;
    if (!competitor) return res.status(400).json({ error: 'competitor required' });
    const doc = await runFullPipeline(competitor);
    const html = renderHTML(doc);
    const pdf = await renderPDF(html);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${competitor}-battlecard.pdf"`);
    res.send(pdf);
  } catch (err) { next(err); }
});

// POST
router.post('/', async (req, res, next) => {
  try {
    const { competitor } = req.body;
    if (!competitor) return res.status(400).json({ error: 'competitor required' });
    const doc = await runFullPipeline(competitor);
    const htmlPreview = renderHTML(doc);
    res.json({ ok: true, data: doc, htmlPreview });
  } catch (err) { next(err); }
});

export default router;