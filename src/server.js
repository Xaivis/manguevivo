import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3015;
const app = createApp();

app.listen(PORT, () => {
  const mode = process.env.GEMINI_API_KEY ? 'Gemini Vision API' : 'Fallback Resiliente (sem GEMINI_API_KEY)';
  console.log(`🌿 MangueVivo / Sentinela dos Canais rodando em http://localhost:${PORT}`);
  console.log(`🤖 Modo IA: ${mode}`);
});
