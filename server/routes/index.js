import { Router } from 'express';
import Battlecard from '../schema/Battlecard.model.js';

const router = Router();

// M1 health check
router.get('/health', (req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// M1 cache lookup — used in M3 to skip re-generation
router.get('/cache/:name', async (req, res, next) => {
  try {
    const card = await Battlecard.findOne({
      competitor: req.params.name.toLowerCase(),
    }).sort({ createdAt: -1 });

    if (!card) return res.status(404).json({ error: 'Not cached' });
    res.json(card);
  } catch (err) {
    next(err);
  }
});

export default router;