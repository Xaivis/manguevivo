const OFFLINE_QUEUE_KEY = 'manguevivo_offline_queue_v1';

const state = {
  activeView: 'home',
  meta: null,
  reports: [],
  activeSeverity: '',
  searchQuery: '',
  selectedReport: null,
  draftPhotoBase64: '',
  draftLat: -8.0268,
  draftLng: -34.8925,
  draftCategoryHint: 'canal_entupido',
  map: null,
  markersLayer: null
};

const els = {
  homeView: document.getElementById('homeView'),
  mapView: document.getElementById('mapView'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  topReportBtn: document.getElementById('topReportBtn'),
  bottomReportBtn: document.getElementById('bottomReportBtn'),
  homeReportBtn: document.getElementById('homeReportBtn'),
  goToMapBtn: document.getElementById('goToMapBtn'),
  viewAllMapLink: document.getElementById('viewAllMapLink'),
  homeDemoBtn: document.getElementById('homeDemoBtn'),
  homeKpiTotal: document.getElementById('homeKpiTotal'),
  homeKpiCritical: document.getElementById('homeKpiCritical'),
  homeKpiConfirmations: document.getElementById('homeKpiConfirmations'),
  connectionBadge: document.getElementById('connectionBadge'),
  syncQueueBtn: document.getElementById('syncQueueBtn'),
  queueCount: document.getElementById('queueCount'),
  kpiTotal: document.getElementById('kpiTotal'),
  kpiCritical: document.getElementById('kpiCritical'),
  kpiConfirmations: document.getElementById('kpiConfirmations'),
  searchNeighborhood: document.getElementById('searchNeighborhood'),
  reportsList: document.getElementById('reportsList'),
  detailPanel: document.getElementById('detailPanel'),
  detailSeverityBadge: document.getElementById('detailSeverityBadge'),
  detailSourceBadge: document.getElementById('detailSourceBadge'),
  detailCategory: document.getElementById('detailCategory'),
  detailLocation: document.getElementById('detailLocation'),
  detailPhoto: document.getElementById('detailPhoto'),
  detailSummary: document.getElementById('detailSummary'),
  detailGuide: document.getElementById('detailGuide'),
  detailTicket: document.getElementById('detailTicket'),
  detailConfirmations: document.getElementById('detailConfirmations'),
  confirmPointBtn: document.getElementById('confirmPointBtn'),
  speakGuideBtn: document.getElementById('speakGuideBtn'),
  copyTicketBtn: document.getElementById('copyTicketBtn'),
  whatsappTicketBtn: document.getElementById('whatsappTicketBtn'),
  closeDetailBtn: document.getElementById('closeDetailBtn'),
  openReportBtn: document.getElementById('openReportBtn'),
  quickDemoBtn: document.getElementById('quickDemoBtn'),
  reportModal: document.getElementById('reportModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  reportForm: document.getElementById('reportForm'),
  photoInput: document.getElementById('photoInput'),
  useDemoPhotoBtn: document.getElementById('useDemoPhotoBtn'),
  photoPreview: document.getElementById('photoPreview'),
  neighborhoodSelect: document.getElementById('neighborhoodSelect'),
  useGpsBtn: document.getElementById('useGpsBtn'),
  gpsStatus: document.getElementById('gpsStatus'),
  categoryHints: document.getElementById('categoryHints'),
  notesInput: document.getElementById('notesInput'),
  submitReportBtn: document.getElementById('submitReportBtn'),
  toast: document.getElementById('toast')
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.add('hidden'), 3400);
}

function switchView(view) {
  state.activeView = view;
  const isHome = view === 'home';

  els.homeView.classList.toggle('hidden', !isHome);
  els.mapView.classList.toggle('hidden', isHome);

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  if (!isHome && state.map) {
    // Corrige o cálculo de tamanho do Leaflet quando o container sai de display:none
    setTimeout(() => {
      state.map.invalidateSize();
    }, 60);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectCategoryHint(categoryId) {
  state.draftCategoryHint = categoryId;
  els.categoryHints.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.category === categoryId);
  });
}

function getOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveOfflineQueue(queue) {
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  renderConnectionState();
}

function renderConnectionState() {
  const online = navigator.onLine;
  els.connectionBadge.textContent = online ? '● Online' : '● Offline';
  els.connectionBadge.className = `pill ${online ? 'pill-online' : 'pill-offline'}`;

  const queue = getOfflineQueue();
  if (queue.length > 0) {
    els.queueCount.textContent = String(queue.length);
    els.syncQueueBtn.classList.remove('hidden');
  } else {
    els.syncQueueBtn.classList.add('hidden');
  }
}

async function syncOfflineQueue() {
  const queue = getOfflineQueue();
  if (!queue.length || !navigator.onLine) return;

  const remaining = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      if (res.ok) {
        synced += 1;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  saveOfflineQueue(remaining);
  if (synced > 0) {
    showToast(`✅ ${synced} ponto(s) sincronizado(s) com sucesso!`);
    await loadReports();
  }
}

function severityColor(severity) {
  if (severity === 'critica') return '#dc2626';
  if (severity === 'media') return '#ea580c';
  return '#ca8a04';
}

function initMap(center) {
  state.map = L.map('map').setView([center.lat, center.lng], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap'
  }).addTo(state.map);
  state.markersLayer = L.layerGroup().addTo(state.map);
}

function getFilteredReports() {
  return state.reports.filter((r) => {
    if (state.activeSeverity && r.severity !== state.activeSeverity) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const hay = `${r.neighborhood} ${r.categoryLabel} ${r.notes || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderReports() {
  const filtered = getFilteredReports();

  const totalStr = String(state.reports.length);
  const criticalStr = String(state.reports.filter((r) => r.severity === 'critica').length);
  const confirmationsStr = String(
    state.reports.reduce((acc, r) => acc + (r.confirmations || 1), 0)
  );

  els.kpiTotal.textContent = totalStr;
  els.kpiCritical.textContent = criticalStr;
  els.kpiConfirmations.textContent = confirmationsStr;

  els.homeKpiTotal.textContent = totalStr;
  els.homeKpiCritical.textContent = criticalStr;
  els.homeKpiConfirmations.textContent = confirmationsStr;

  if (state.markersLayer) {
    state.markersLayer.clearLayers();
    filtered.forEach((report) => {
      const marker = L.circleMarker([report.lat, report.lng], {
        radius: report.severity === 'critica' ? 11 : 9,
        color: '#ffffff',
        weight: 2,
        fillColor: severityColor(report.severity),
        fillOpacity: 0.92
      });
      marker.bindTooltip(`${report.neighborhood} · ${report.categoryLabel}`);
      marker.on('click', () => selectReport(report, false));
      marker.addTo(state.markersLayer);
    });
  }

  if (filtered.length === 0) {
    els.reportsList.innerHTML = '<p class="hint">Nenhum ponto encontrado com esse filtro.</p>';
    return;
  }

  els.reportsList.innerHTML = filtered
    .map(
      (r) => `
      <button class="report-item" data-id="${r.id}" type="button">
        <div class="report-item-top">
          <strong>${r.neighborhood}</strong>
          <span class="severity-badge severity-${r.severity}">${r.severity}</span>
        </div>
        <div>${r.categoryLabel}</div>
        <p>✅ ${r.confirmations || 1} confirmação(ões) · ${new Date(r.createdAt).toLocaleDateString('pt-BR')}</p>
      </button>
    `
    )
    .join('');

  els.reportsList.querySelectorAll('.report-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = state.reports.find((r) => r.id === btn.dataset.id);
      if (found) selectReport(found, true);
    });
  });
}

function selectReport(report, panToPoint = true) {
  state.selectedReport = report;
  els.detailPanel.classList.remove('hidden');

  els.detailSeverityBadge.textContent = `RISCO ${report.severity.toUpperCase()}`;
  els.detailSeverityBadge.className = `severity-badge severity-${report.severity}`;

  const source = report.aiAnalysis?.source === 'gemini' ? '🤖 IA Gemini Vision' : '🛡️ Fallback Seguro';
  els.detailSourceBadge.textContent = source;

  els.detailCategory.textContent = report.categoryLabel;
  els.detailLocation.textContent = `${report.neighborhood} · GPS (${report.lat}, ${report.lng})`;
  els.detailSummary.textContent = report.aiAnalysis?.summary || report.notes || 'Análise registrada.';
  els.detailGuide.textContent = report.aiAnalysis?.communityGuide || '';
  els.detailTicket.textContent = report.aiAnalysis?.formalTicket || '';
  els.detailConfirmations.textContent = String(report.confirmations || 1);

  if (report.photoDataUrl) {
    els.detailPhoto.src = report.photoDataUrl;
    els.detailPhoto.classList.remove('hidden');
  } else {
    els.detailPhoto.classList.add('hidden');
  }

  if (panToPoint && state.map) {
    state.map.setView([report.lat, report.lng], 14, { animate: true });
  }
}

async function loadMetaAndReports() {
  const metaRes = await fetch('/api/meta');
  state.meta = await metaRes.json();

  initMap(state.meta.center);

  els.neighborhoodSelect.innerHTML = state.meta.neighborhoods
    .map(
      (n, idx) =>
        `<option value="${n.name}" data-lat="${n.lat}" data-lng="${n.lng}" ${idx === 0 ? 'selected' : ''}>${n.name} (${n.basin})</option>`
    )
    .join('');

  const first = state.meta.neighborhoods[0];
  state.draftLat = first.lat;
  state.draftLng = first.lng;

  els.categoryHints.innerHTML = state.meta.categories
    .map(
      (c, idx) => `
      <button type="button" class="hint-btn ${idx === 0 ? 'selected' : ''}" data-category="${c.id}">
        ${c.shortLabel}
      </button>
    `
    )
    .join('');

  els.categoryHints.querySelectorAll('.hint-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectCategoryHint(btn.dataset.category));
  });

  await loadReports();
}

async function loadReports() {
  try {
    const res = await fetch('/api/reports');
    const data = await res.json();
    state.reports = data.reports || [];
    renderReports();
  } catch {
    showToast('Sem conexão para atualizar a lista agora.');
  }
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function generateDemoPhotoDataUrl() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 0, 640, 140);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 140, 640, 240);

  ctx.fillStyle = '#5c4d3c';
  ctx.fillRect(90, 155, 460, 225);

  const colors = ['#22c55e', '#38bdf8', '#facc15', '#f8fafc', '#ef4444'];
  for (let i = 0; i < 42; i += 1) {
    ctx.fillStyle = colors[i % colors.length];
    const x = 120 + ((i * 37) % 390);
    const y = 180 + ((i * 29) % 150);
    ctx.fillRect(x, y, 22, 12);
  }

  ctx.fillStyle = 'rgba(15, 41, 37, 0.86)';
  ctx.fillRect(0, 325, 640, 55);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('DEMO PALCO · Canal do Arruda — Obstrução de Drenagem', 20, 358);

  return canvas.toDataURL('image/jpeg', 0.85);
}

function openModal(preselectedCategory) {
  if (preselectedCategory) {
    selectCategoryHint(preselectedCategory);
  }
  els.reportModal.classList.remove('hidden');
}

function closeModal() {
  els.reportModal.classList.add('hidden');
}

function triggerStageDemo() {
  state.draftPhotoBase64 = generateDemoPhotoDataUrl();
  els.photoPreview.src = state.draftPhotoBase64;
  els.photoPreview.classList.remove('hidden');
  els.notesInput.value = 'Acúmulo de plásticos e entulho travando o escoamento do canal antes da chuva.';
  openModal('canal_entupido');
  showToast('Modo Demo Palco pronto: clique em "Analisar Ponto com IA"!');
}

function bindEvents() {
  window.addEventListener('online', () => {
    renderConnectionState();
    syncOfflineQueue();
  });
  window.addEventListener('offline', renderConnectionState);
  els.syncQueueBtn.addEventListener('click', syncOfflineQueue);

  // Navegação Início <-> Mapa
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  els.brandHomeBtn.addEventListener('click', () => switchView('home'));
  els.goToMapBtn.addEventListener('click', () => switchView('map'));
  els.viewAllMapLink.addEventListener('click', () => switchView('map'));

  // Atalhos de abertura do modal
  els.homeReportBtn.addEventListener('click', () => openModal());
  els.topReportBtn.addEventListener('click', () => openModal());
  els.bottomReportBtn.addEventListener('click', () => openModal());
  els.openReportBtn.addEventListener('click', () => openModal());
  els.closeModalBtn.addEventListener('click', closeModal);
  els.closeDetailBtn.addEventListener('click', () => els.detailPanel.classList.add('hidden'));

  // 4 Cards visuais da tela inicial
  document.querySelectorAll('[data-shortcut-category]').forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.shortcutCategory));
  });

  // Botões Demo Palco (Home e Mapa)
  els.homeDemoBtn.addEventListener('click', triggerStageDemo);
  els.quickDemoBtn.addEventListener('click', triggerStageDemo);

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.activeSeverity = chip.dataset.severity;
      renderReports();
    });
  });

  els.searchNeighborhood.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim();
    renderReports();
  });

  els.useDemoPhotoBtn.addEventListener('click', () => {
    state.draftPhotoBase64 = generateDemoPhotoDataUrl();
    els.photoPreview.src = state.draftPhotoBase64;
    els.photoPreview.classList.remove('hidden');
    showToast('Foto de demonstração carregada!');
  });

  els.photoInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.draftPhotoBase64 = await resizeImageFile(file);
      els.photoPreview.src = state.draftPhotoBase64;
      els.photoPreview.classList.remove('hidden');
    } catch {
      showToast('Não foi possível ler esta imagem.');
    }
  });

  els.neighborhoodSelect.addEventListener('change', () => {
    const opt = els.neighborhoodSelect.selectedOptions[0];
    state.draftLat = Number(opt.dataset.lat);
    state.draftLng = Number(opt.dataset.lng);
    els.gpsStatus.textContent = `Coordenadas do bairro ${opt.value}: (${state.draftLat}, ${state.draftLng})`;
  });

  els.useGpsBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('GPS indisponível neste navegador. Use a seleção de bairro.');
      return;
    }
    els.gpsStatus.textContent = 'Obtendo localização GPS...';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.draftLat = Number(pos.coords.latitude.toFixed(6));
        state.draftLng = Number(pos.coords.longitude.toFixed(6));
        els.gpsStatus.textContent = `📍 GPS capturado: (${state.draftLat}, ${state.draftLng})`;
      },
      () => {
        els.gpsStatus.textContent = 'GPS negado — usando coordenadas do bairro selecionado.';
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  els.reportForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.draftPhotoBase64) {
      showToast('Tire uma foto ou clique em "Foto de Demo" antes de enviar.');
      return;
    }

    const payload = {
      imageBase64: state.draftPhotoBase64,
      lat: state.draftLat,
      lng: state.draftLng,
      neighborhood: els.neighborhoodSelect.value,
      categoryHint: state.draftCategoryHint,
      notes: els.notesInput.value.trim()
    };

    if (!navigator.onLine) {
      const queue = getOfflineQueue();
      queue.push(payload);
      saveOfflineQueue(queue);
      closeModal();
      showToast('📦 Sem internet: ponto salvo na fila offline e será enviado ao reconectar!');
      return;
    }

    els.submitReportBtn.disabled = true;
    els.submitReportBtn.textContent = '⏳ IA analisando imagem...';

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.details?.[0] || data.error || 'Erro ao analisar o ponto.');
        return;
      }

      state.reports.unshift(data.report);
      renderReports();
      closeModal();
      switchView('map');
      setTimeout(() => selectReport(data.report, true), 90);
      showToast('🤖 Ponto analisado e plotado no mapa da RMR!');
      els.notesInput.value = '';
    } catch {
      const queue = getOfflineQueue();
      queue.push(payload);
      saveOfflineQueue(queue);
      closeModal();
      showToast('📦 Falha de rede: ponto salvo offline para envio automático.');
    } finally {
      els.submitReportBtn.disabled = false;
      els.submitReportBtn.textContent = '🤖 Analisar Ponto com IA';
    }
  });

  els.confirmPointBtn.addEventListener('click', async () => {
    if (!state.selectedReport) return;
    try {
      const res = await fetch(`/api/reports/${state.selectedReport.id}/confirm`, { method: 'POST' });
      if (!res.ok) return;
      const { report } = await res.json();
      const idx = state.reports.findIndex((r) => r.id === report.id);
      if (idx !== -1) state.reports[idx] = report;
      renderReports();
      selectReport(report, false);
      showToast('✅ Confirmação comunitária registrada!');
    } catch {
      showToast('Sem conexão para confirmar agora.');
    }
  });

  els.speakGuideBtn.addEventListener('click', () => {
    if (!state.selectedReport?.aiAnalysis?.communityGuide) return;
    if (!('speechSynthesis' in window)) {
      showToast('Leitura em voz alta não suportada neste navegador.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(state.selectedReport.aiAnalysis.communityGuide);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  });

  els.copyTicketBtn.addEventListener('click', async () => {
    const text = state.selectedReport?.aiAnalysis?.formalTicket;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    showToast('📋 Ofício técnico copiado!');
  });

  els.whatsappTicketBtn.addEventListener('click', () => {
    const text = state.selectedReport?.aiAnalysis?.formalTicket;
    if (!text) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
}

renderConnectionState();
bindEvents();
loadMetaAndReports();
