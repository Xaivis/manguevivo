import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { analyzeImageWithAI } from '../src/services/visionAiService.js';

const SAMPLE_IMAGE = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

describe('MangueVivo API & Vision AI Service', () => {
  let server;
  let baseUrl;
  let tempDir;
  let dataFile;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'manguevivo-test-'));
    dataFile = path.join(tempDir, 'reports.json');

    const app = createApp({ dataFilePath: dataFile, aiMode: 'fallback' });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('1. GET /api/health deve retornar 200 OK com metadados do serviço', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'manguevivo-api');
    assert.ok(body.timestamp);
  });

  it('2. POST /api/reports deve rejeitar payload inválido (400)', async () => {
    const res = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: '',
        lat: 999,
        lng: -34.89,
        neighborhood: ''
      })
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.ok(Array.isArray(body.details));
    assert.ok(body.details.length >= 2);
  });

  it('3. POST /api/reports deve criar ponto crítico válido e gerar ofício + guia', async () => {
    const res = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: SAMPLE_IMAGE,
        lat: -8.0268,
        lng: -34.8925,
        neighborhood: 'Canal do Arruda',
        categoryHint: 'canal_entupido',
        notes: 'Lixo acumulado bloqueando a ponte.'
      })
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.ok(body.report.id.startsWith('mv-'));
    assert.equal(body.report.category, 'canal_entupido');
    assert.equal(body.report.severity, 'critica');
    assert.match(body.report.aiAnalysis.formalTicket, /OFÍCIO DE ZELADORIA PREVENTIVA/);
    assert.ok(body.report.aiAnalysis.communityGuide.length > 20);
  });

  it('4. Vision AI Service deve acionar fallback seguro quando a API Gemini falhar ou retornar JSON quebrado', async () => {
    const brokenFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{json-quebrado' }] } }]
      })
    });

    const result = await analyzeImageWithAI(
      {
        imageBase64: SAMPLE_IMAGE,
        lat: -8.1172,
        lng: -34.9412,
        neighborhood: 'Ibura',
        categoryHint: 'barreira_risco',
        notes: 'Lona rasgada na barreira.'
      },
      { apiKey: 'fake-key-for-test', fetchImpl: brokenFetch }
    );

    assert.equal(result.source, 'fallback');
    assert.equal(result.category, 'barreira_risco');
    assert.equal(result.severity, 'critica');
    assert.match(result.formalTicket, /Defesa Civil/);
  });

  it('5. POST /api/reports/:id/confirm deve incrementar confirmações e retornar 404 para ID inexistente', async () => {
    const listRes = await fetch(`${baseUrl}/api/reports`);
    const { reports } = await listRes.json();
    const target = reports[0];
    const beforeCount = target.confirmations;

    const confirmRes = await fetch(`${baseUrl}/api/reports/${target.id}/confirm`, {
      method: 'POST'
    });
    const confirmBody = await confirmRes.json();

    assert.equal(confirmRes.status, 200);
    assert.equal(confirmBody.report.confirmations, beforeCount + 1);

    const notFoundRes = await fetch(`${baseUrl}/api/reports/id-inexistente/confirm`, {
      method: 'POST'
    });
    assert.equal(notFoundRes.status, 404);
  });
});
