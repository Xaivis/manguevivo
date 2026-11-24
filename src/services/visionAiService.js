import { CATEGORIES, SEVERITY_META } from '../config/recifeData.js';

function extractBase64Parts(imageBase64) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(imageBase64);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: 'image/jpeg', data: imageBase64 };
}

function inferCategoryFromText(text = '') {
  const normalized = text.toLowerCase();
  if (/barreira|lona|encosta|rachadura|morro|desliz/.test(normalized)) return 'barreira_risco';
  if (/mangue|desmat|estu[aá]rio|caranguejo|vegeta/.test(normalized)) return 'agressao_mangue';
  if (/bueiro|boca de lobo|grelha|galeria/.test(normalized)) return 'bueiro_obstruido';
  return 'canal_entupido';
}

export function buildFallbackAnalysis({ neighborhood, lat, lng, categoryHint, notes }, reason = 'offline_or_no_key') {
  const categoryKey = categoryHint || inferCategoryFromText(notes);
  const meta = CATEGORIES[categoryKey] || CATEGORIES.canal_entupido;
  const severity = meta.defaultSeverity;
  const severityLabel = SEVERITY_META[severity].label.toUpperCase();
  const dateStr = new Date().toLocaleString('pt-BR', { timeZone: 'America/Recife' });

  const notesSnippet = notes ? ` Relato complementar do morador: "${notes}".` : '';

  return {
    category: meta.id,
    categoryLabel: meta.label,
    severity,
    confidence: 0.72,
    source: 'fallback',
    fallbackReason: reason,
    summary: `Triagem preventiva registrada como "${meta.shortLabel}" em ${neighborhood} com prioridade ${severityLabel}.${notesSnippet}`,
    formalTicket:
      `OFÍCIO DE ZELADORIA PREVENTIVA — MANGUEVIVO\n` +
      `Destinatário: ${meta.organ}\n` +
      `Localidade: ${neighborhood} — RMR (GPS: ${lat}, ${lng})\n` +
      `Data/Hora: ${dateStr}\n` +
      `Classificação: ${meta.label} | Gravidade: ${severityLabel}\n` +
      `Descrição: Registro georreferenciado enviado por morador indicando risco preventivo de drenagem/estabilidade urbana.${notesSnippet} Solicita-se vistoria e intervenção preventiva antes do próximo pico de chuvas.`,
    communityGuide: meta.defaultGuide
  };
}

function normalizeAiOutput(raw, context) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Resposta JSON da IA vazia ou inválida.');
  }

  const categoryKey = CATEGORIES[raw.category] ? raw.category : context.categoryHint || 'canal_entupido';
  const severityKey = SEVERITY_META[raw.severity] ? raw.severity : CATEGORIES[categoryKey].defaultSeverity;
  const meta = CATEGORIES[categoryKey];

  const summary = typeof raw.summary === 'string' && raw.summary.trim().length > 10
    ? raw.summary.trim()
    : `Ponto crítico identificado como ${meta.shortLabel} em ${context.neighborhood}.`;

  const formalTicket = typeof raw.formalTicket === 'string' && raw.formalTicket.trim().length > 20
    ? raw.formalTicket.trim()
    : buildFallbackAnalysis({ ...context, categoryHint: categoryKey }, 'partial_schema').formalTicket;

  const communityGuide = typeof raw.communityGuide === 'string' && raw.communityGuide.trim().length > 15
    ? raw.communityGuide.trim()
    : meta.defaultGuide;

  const confidenceNum = Number(raw.confidence);
  const confidence = Number.isFinite(confidenceNum)
    ? Math.max(0.1, Math.min(1, Number(confidenceNum.toFixed(2))))
    : 0.85;

  return {
    category: categoryKey,
    categoryLabel: meta.label,
    severity: severityKey,
    confidence,
    source: 'gemini',
    summary,
    formalTicket,
    communityGuide
  };
}

export async function analyzeImageWithAI(context, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.GEMINI_API_KEY;
  const model = options.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || 12000;

  if (!apiKey || !apiKey.trim()) {
    return buildFallbackAnalysis(context, 'no_api_key');
  }

  const { mimeType, data } = extractBase64Parts(context.imageBase64);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const prompt = [
    'Você é a IA de visão computacional do projeto MangueVivo / Sentinela dos Canais, focado em prevenção de alagamentos, proteção de manguezais e segurança de barreiras na Região Metropolitana do Recife (RMR).',
    `Contexto do relato: Bairro "${context.neighborhood}", Coordenadas (${context.lat}, ${context.lng}).`,
    context.categoryHint ? `Sugestão do morador: ${context.categoryHint}.` : '',
    context.notes ? `Observação do morador: "${context.notes}".` : '',
    'Analise a imagem e retorne ESTRITAMENTE um JSON válido com as chaves:',
    '- "category": uma das opções exatas ["canal_entupido", "barreira_risco", "agressao_mangue", "bueiro_obstruido"]',
    '- "severity": uma das opções exatas ["baixa", "media", "critica"]',
    '- "confidence": número entre 0 e 1',
    '- "summary": resumo visual objetivo em 1-2 frases em português acessível',
    '- "formalTicket": texto de ofício técnico formal direcionado à EMLURB ou Defesa Civil do Recife contendo local, coordenadas, descrição visual e pedido de ação preventiva',
    '- "communityGuide": orientação preventiva segura em linguagem simples e popular (termos locais como barreira, lona, canal entupido) para a comunidade.'
  ]
    .filter(Boolean)
    .join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data } }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      })
    });

    if (!response.ok) {
      return buildFallbackAnalysis(context, `http_${response.status}`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return buildFallbackAnalysis(context, 'empty_candidates');
    }

    const parsed = JSON.parse(rawText);
    return normalizeAiOutput(parsed, context);
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : 'network_or_parse_error';
    return buildFallbackAnalysis(context, reason);
  } finally {
    clearTimeout(timer);
  }
}
