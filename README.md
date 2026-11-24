# 🌿 MangueVivo — Sentinela dos Canais (MVP)

**Hackathon APONTI Academy: Devs Criam com IA (REC'n'Play 2026)**  
**Desafio:** *Antena na Lama* · **Etapa:** Prévia (*Prevenir e Cuidar*)

Aplicação **PWA Mobile-First** de zeladoria cidadã e monitoramento preventivo para a Região Metropolitana do Recife (RMR). Com 3 toques no celular, qualquer morador fotografa um ponto crítico (*canal entupido*, *barreira com lona rasgada*, *agressão ao mangue* ou *bueiro obstruído*), a **IA Multimodal (Visão + Texto)** classifica o risco em segundos, plota no mapa interativo da RMR, gera um **ofício técnico formal** (EMLURB / Defesa Civil) e oferece um **guia preventivo seguro com leitura em voz alta**.

---

## 🚀 Como Rodar Localmente

**Pré-requisitos:** Node.js 20+ (testado em Node 24).

```bash
cd manguevivo
npm install
cp .env.example .env   # Opcional: preencha GEMINI_API_KEY para visão real com Gemini
npm start
```

Acesse: `http://localhost:3015`

### Rodar os Testes Automatizados Locais
```bash
npm test
```

---

## 🏗️ Arquitetura do MVP

* `src/server.js` / `src/app.js`: Servidor Express servindo o PWA estático e a API REST (`/api/*`).
* `src/routes/api.js`: Rotas `GET /api/health`, `GET /api/meta`, `GET /api/reports`, `POST /api/reports`, `POST /api/reports/:id/confirm`.
* `src/validators/reportValidator.js`: Validação de imagem, coordenadas e sanitização.
* `src/services/visionAiService.js`: Integração com **Gemini Vision API** (`responseMimeType: "application/json"`) + **fallback resiliente determinístico** caso a chave não esteja definida, ocorra timeout ou JSON inválido.
* `src/repositories/reportRepository.js`: Persistência em `data/reports.json` pré-populada com pontos reais da RMR.
* `public/`: PWA com mapa Leaflet/OpenStreetMap, fila offline (`localStorage` + `sw.js`), redimensionamento de foto no cliente, leitura em voz alta (`pt-BR`) e botão **Demo Palco** (Plano B).

---

## 🤝 Validação com o Movimento Pró-Criança

* **Linguagem popular:** termos técnicos como *"assoreamento"* foram substituídos por categorias reconhecíveis no dia a dia da comunidade (*"Canal entupido"*, *"Barreira com lona rasgada"*, *"Bueiro obstruído"*).
* **Acessibilidade:** fluxo em até 3 toques sem cadastro burocrático e botão **🔊 Ouvir** para leitura em voz alta das orientações preventivas.

---

## 🛡️ Relatório de Auditoria de IA (Badge *IA com Propósito*)

1. **Modelo e Prompting:** `gemini-2.5-flash` com saída estritamente estruturada em JSON (`responseMimeType: "application/json"`), restringindo `category` e `severity` a enums fechados.
2. **Riscos mapeados e mitigação:**
   * *Alucinação de formato ou categoria inexistente:* o normalizador em `src/services/visionAiService.js` valida todas as chaves contra o catálogo oficial (`src/config/recifeData.js`) antes de devolver ao frontend.
   * *Queda de rede ou timeout da API de IA:* timeout explícito de 12s com **fallback automático seguro** (`source: "fallback"`), garantindo que o morador nunca perca o registro.
   * *Falsos positivos / trotes:* sistema de **confirmação comunitária** (`POST /api/reports/:id/confirm`) que reforça a confiabilidade dos pontos validados por múltiplos vizinhos.
