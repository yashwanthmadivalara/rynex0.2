import express from 'express';
import cors from 'cors';
import { createGeminiProvider } from './services/gemini.js';
import { createOllamaProvider } from './services/ollama.js';
import { createAiManager } from './services/aiManager.js';
import { createAnalyzeRouter } from './routes/analyze.js';

export function createApp({ providerConfig, aiManager } = {}) {
  const app = express();
  const manager = aiManager || createAiManager([
    createGeminiProvider({ ...providerConfig.gemini, timeoutMs: providerConfig.timeoutMs }),
    createOllamaProvider({ ...providerConfig.ollama, timeoutMs: providerConfig.timeoutMs })
  ]);

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/analyze', createAnalyzeRouter(manager));
  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({ error: 'Request body must contain valid JSON.' });
    }
    if (error.type === 'entity.too.large' || error.status === 413) {
      return res.status(413).json({ error: 'Request body is too large.' });
    }
    return res.status(500).json({ error: 'Unexpected server error.' });
  });
  return app;
}
