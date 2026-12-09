import { Router } from 'express';
import { z } from 'zod';
import { calculateCompleteness } from '../services/score.js';

const inputSchema = z.object({ requirements: z.string().trim().min(20).max(20000) }).strict();

export function createAnalyzeRouter(aiManager) {
  const router = Router();
  router.post('/', async (req, res) => {
    const parsed = inputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Requirements must be between 20 and 20,000 characters.' });
    try {
      const result = await aiManager.analyze(parsed.data.requirements);
      return res.json({ ...result.analysis, completenessScore: calculateCompleteness(parsed.data.requirements, result.analysis.missingInformation), provider: result.provider, fallbackUsed: result.fallbackUsed });
    } catch (error) {
      console.error(error);
      return res.status(503).json({ error: 'AI analysis is temporarily unavailable.', providers: error.details });
    }
  });
  return router;
}
