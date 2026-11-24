import { CATEGORIES } from '../config/recifeData.js';

const MAX_IMAGE_CHARS = 8 * 1024 * 1024; // ~6MB em base64

export function validateReportPayload(body) {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Corpo da requisição inválido.'], sanitized: null };
  }

  const { imageBase64, lat, lng, neighborhood, categoryHint, notes } = body;

  if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 20) {
    errors.push('É obrigatório enviar uma foto válida do ponto crítico.');
  } else if (imageBase64.length > MAX_IMAGE_CHARS) {
    errors.push('A imagem excede o limite máximo permitido (6 MB).');
  } else if (!imageBase64.startsWith('data:image/') && !/^[A-Za-z0-9+/=\s]+$/.test(imageBase64.slice(0, 100))) {
    errors.push('Formato de imagem inválido. Envie em Data URL (base64).');
  }

  const parsedLat = Number(lat);
  const parsedLng = Number(lng);

  if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
    errors.push('Latitude inválida.');
  }
  if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
    errors.push('Longitude inválida.');
  }

  const cleanNeighborhood = typeof neighborhood === 'string' ? neighborhood.trim() : '';
  if (cleanNeighborhood.length < 2 || cleanNeighborhood.length > 120) {
    errors.push('Informe o bairro ou comunidade da RMR.');
  }

  const cleanHint =
    typeof categoryHint === 'string' && CATEGORIES[categoryHint] ? categoryHint : null;

  const cleanNotes =
    typeof notes === 'string' ? notes.trim().slice(0, 400) : '';

  if (errors.length > 0) {
    return { valid: false, errors, sanitized: null };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      imageBase64: imageBase64.trim(),
      lat: Number(parsedLat.toFixed(6)),
      lng: Number(parsedLng.toFixed(6)),
      neighborhood: cleanNeighborhood,
      categoryHint: cleanHint,
      notes: cleanNotes
    }
  };
}
