import { Router } from 'express';
import { CATEGORIES, NEIGHBORHOODS, RECIFE_CENTER, SEVERITY_META } from '../config/recifeData.js';
import { validateReportPayload } from '../validators/reportValidator.js';

export function createApiRouter({ repository, analyzeImage, aiMode }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'manguevivo-api',
      aiMode,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/meta', (_req, res) => {
    res.json({
      center: RECIFE_CENTER,
      neighborhoods: NEIGHBORHOODS,
      categories: Object.values(CATEGORIES),
      severities: Object.values(SEVERITY_META)
    });
  });

  router.get('/reports', (req, res) => {
    const { severity, category, neighborhood } = req.query;
    const reports = repository.list({ severity, category, neighborhood });
    res.json({ total: reports.length, reports });
  });

  router.post('/reports', async (req, res, next) => {
    try {
      const validation = validateReportPayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Dados inválidos para registro do ponto crítico.',
          details: validation.errors
        });
      }

      const data = validation.sanitized;
      const aiAnalysis = await analyzeImage(data);

      const report = repository.create({
        neighborhood: data.neighborhood,
        lat: data.lat,
        lng: data.lng,
        notes: data.notes,
        photoDataUrl: data.imageBase64,
        aiAnalysis
      });

      return res.status(201).json({ report });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/reports/:id/confirm', (req, res) => {
    const updated = repository.confirm(req.params.id);
    if (!updated) {
      return res.status(404).json({ error: 'Ponto crítico não encontrado.' });
    }
    return res.json({ report: updated });
  });

  return router;
}
