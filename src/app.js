import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ReportRepository } from './repositories/reportRepository.js';
import { analyzeImageWithAI } from './services/visionAiService.js';
import { createApiRouter } from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(options = {}) {
  const app = express();
  const dataFilePath = options.dataFilePath || path.resolve(__dirname, '../data/reports.json');
  const repository = options.repository || new ReportRepository(dataFilePath);
  const analyzeImage = options.analyzeImage || analyzeImageWithAI;
  const aiMode = options.aiMode || (process.env.GEMINI_API_KEY ? 'gemini' : 'fallback');

  app.use(express.json({ limit: '10mb' }));
  app.use(express.static(path.resolve(__dirname, '../public')));

  app.use('/api', createApiRouter({ repository, analyzeImage, aiMode }));

  // Fallback SPA para rotas desconhecidas fora da API
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  // Error handler centralizado
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Imagem muito grande. Tente uma foto menor.' });
    }
    return res.status(500).json({ error: 'Erro interno no servidor MangueVivo.' });
  });

  return app;
}
