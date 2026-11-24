import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { CATEGORIES } from '../config/recifeData.js';

const SEED_REPORTS = [
  {
    id: 'seed-arruda-01',
    createdAt: '2026-11-12T08:30:00.000Z',
    neighborhood: 'Canal do Arruda',
    lat: -8.0268,
    lng: -34.8925,
    category: 'canal_entupido',
    categoryLabel: CATEGORIES.canal_entupido.label,
    severity: 'critica',
    notes: 'Acúmulo de garrafas PET, sofás e galhos travando a ponte do canal.',
    confirmations: 5,
    photoDataUrl: null,
    aiAnalysis: {
      category: 'canal_entupido',
      categoryLabel: CATEGORIES.canal_entupido.label,
      severity: 'critica',
      confidence: 0.94,
      source: 'gemini',
      summary: 'Obstrução severa de drenagem fluvial com resíduos sólidos bloqueando mais de 60% da calha do Canal do Arruda.',
      formalTicket:
        'OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\nDestinatário: EMLURB / Defesa Civil do Recife\nLocalidade: Canal do Arruda — RMR (GPS: -8.0268, -34.8925)\nClassificação: Canal entupido (lixo / entulho) | Gravidade: CRÍTICA\nDescrição: Acúmulo crítico de resíduos volumosos e plásticos na calha do canal, com alto risco de transbordamento na próxima chuva forte. Solicita-se dragagem e limpeza emergencial.',
      communityGuide: CATEGORIES.canal_entupido.defaultGuide
    }
  },
  {
    id: 'seed-ibura-02',
    createdAt: '2026-11-12T09:15:00.000Z',
    neighborhood: 'Ibura',
    lat: -8.1172,
    lng: -34.9412,
    category: 'barreira_risco',
    categoryLabel: CATEGORIES.barreira_risco.label,
    severity: 'critica',
    notes: 'Lona plástica rasgada no topo da barreira da UR-2 com solo exposto.',
    confirmations: 4,
    photoDataUrl: null,
    aiAnalysis: {
      category: 'barreira_risco',
      categoryLabel: CATEGORIES.barreira_risco.label,
      severity: 'critica',
      confidence: 0.91,
      source: 'gemini',
      summary: 'Lona de proteção danificada em encosta habitada no Ibura, expondo o talude à infiltração direta de chuva.',
      formalTicket:
        'OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\nDestinatário: Defesa Civil do Recife (0800 081 3400)\nLocalidade: Ibura — RMR (GPS: -8.1172, -34.9412)\nClassificação: Barreira com lona rasgada ou rachadura | Gravidade: CRÍTICA\nDescrição: Identificada lona rasgada com solo exposto em área de encosta. Solicita-se reposição urgente de lona e vistoria geotécnica preventiva.',
      communityGuide: CATEGORIES.barreira_risco.defaultGuide
    }
  },
  {
    id: 'seed-ilha-deus-03',
    createdAt: '2026-11-12T10:05:00.000Z',
    neighborhood: 'Ilha de Deus',
    lat: -8.0846,
    lng: -34.9061,
    category: 'agressao_mangue',
    categoryLabel: CATEGORIES.agressao_mangue.label,
    severity: 'media',
    notes: 'Descarte irregular de entulho de obra na borda do manguezal.',
    confirmations: 3,
    photoDataUrl: null,
    aiAnalysis: {
      category: 'agressao_mangue',
      categoryLabel: CATEGORIES.agressao_mangue.label,
      severity: 'media',
      confidence: 0.88,
      source: 'gemini',
      summary: 'Descarte de resíduos de construção na borda do manguezal da Ilha de Deus, reduzindo a área de absorção de maré.',
      formalTicket:
        'OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\nDestinatário: Secretaria de Meio Ambiente (SEMAS / EMLURB)\nLocalidade: Ilha de Deus — RMR (GPS: -8.0846, -34.9061)\nClassificação: Lixo ou desmatamento no mangue | Gravidade: MÉDIA\nDescrição: Aterramento irregular com entulho na margem do estuário. Solicita-se remoção e fiscalização ambiental.',
      communityGuide: CATEGORIES.agressao_mangue.defaultGuide
    }
  },
  {
    id: 'seed-coque-04',
    createdAt: '2026-11-12T10:40:00.000Z',
    neighborhood: 'Coque',
    lat: -8.0695,
    lng: -34.8965,
    category: 'bueiro_obstruido',
    categoryLabel: CATEGORIES.bueiro_obstruido.label,
    severity: 'media',
    notes: 'Duas bocas de lobo na rua principal completamente fechadas por sacolas.',
    confirmations: 2,
    photoDataUrl: null,
    aiAnalysis: {
      category: 'bueiro_obstruido',
      categoryLabel: CATEGORIES.bueiro_obstruido.label,
      severity: 'media',
      confidence: 0.86,
      source: 'gemini',
      summary: 'Grelhas de drenagem urbana obstruídas por plásticos e sedimentos no Coque, favorecendo alagamento rápido da via.',
      formalTicket:
        'OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\nDestinatário: EMLURB — Diretoria de Drenagem\nLocalidade: Coque — RMR (GPS: -8.0695, -34.8965)\nClassificação: Bueiro / boca de lobo obstruída | Gravidade: MÉDIA\nDescrição: Obstrução de drenagem superficial em via de circulação local. Solicita-se limpeza preventiva das galerias.',
      communityGuide: CATEGORIES.bueiro_obstruido.defaultGuide
    }
  },
  {
    id: 'seed-jsp-05',
    createdAt: '2026-11-12T11:20:00.000Z',
    neighborhood: 'Jardim São Paulo',
    lat: -8.0858,
    lng: -34.9389,
    category: 'bueiro_obstruido',
    categoryLabel: CATEGORIES.bueiro_obstruido.label,
    severity: 'baixa',
    notes: 'Folhas e plásticos começando a acumular na esquina da escola.',
    confirmations: 1,
    photoDataUrl: null,
    aiAnalysis: {
      category: 'bueiro_obstruido',
      categoryLabel: CATEGORIES.bueiro_obstruido.label,
      severity: 'baixa',
      confidence: 0.81,
      source: 'gemini',
      summary: 'Acúmulo inicial de resíduos leves em boca de lobo em Jardim São Paulo, fácil de resolver com ação preventiva.',
      formalTicket:
        'OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\nDestinatário: EMLURB — Diretoria de Drenagem\nLocalidade: Jardim São Paulo — RMR (GPS: -8.0858, -34.9389)\nClassificação: Bueiro / boca de lobo obstruída | Gravidade: BAIXA\nDescrição: Início de acúmulo de folhas e plásticos na grelha de drenagem. Solicita-se varrição e limpeza preventiva.',
      communityGuide: CATEGORIES.bueiro_obstruido.defaultGuide
    }
  }
];

export class ReportRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this._ensureStore();
  }

  _ensureStore() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(SEED_REPORTS, null, 2), 'utf8');
    }
  }

  _readAll() {
    this._ensureStore();
    const raw = fs.readFileSync(this.filePath, 'utf8');
    return JSON.parse(raw);
  }

  _writeAll(reports) {
    this._ensureStore();
    fs.writeFileSync(this.filePath, JSON.stringify(reports, null, 2), 'utf8');
  }

  list({ severity, category, neighborhood } = {}) {
    let reports = this._readAll();
    if (severity) {
      reports = reports.filter((r) => r.severity === severity);
    }
    if (category) {
      reports = reports.filter((r) => r.category === category);
    }
    if (neighborhood) {
      const q = neighborhood.toLowerCase();
      reports = reports.filter((r) => r.neighborhood.toLowerCase().includes(q));
    }
    return reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  findById(id) {
    return this._readAll().find((r) => r.id === id) || null;
  }

  create({ neighborhood, lat, lng, notes, photoDataUrl, aiAnalysis }) {
    const reports = this._readAll();
    const report = {
      id: `mv-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      neighborhood,
      lat,
      lng,
      category: aiAnalysis.category,
      categoryLabel: aiAnalysis.categoryLabel,
      severity: aiAnalysis.severity,
      notes: notes || '',
      confirmations: 1,
      photoDataUrl: photoDataUrl || null,
      aiAnalysis
    };
    reports.unshift(report);
    this._writeAll(reports);
    return report;
  }

  confirm(id) {
    const reports = this._readAll();
    const idx = reports.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    reports[idx].confirmations = (reports[idx].confirmations || 1) + 1;
    // Se atingir 4+ confirmações comunitárias e for baixa, sobe para média
    if (reports[idx].confirmations >= 4 && reports[idx].severity === 'baixa') {
      reports[idx].severity = 'media';
      if (reports[idx].aiAnalysis) {
        reports[idx].aiAnalysis.severity = 'media';
      }
    }
    this._writeAll(reports);
    return reports[idx];
  }
}
