export const RECIFE_CENTER = { lat: -8.0476, lng: -34.877 };

export const NEIGHBORHOODS = [
  { name: 'Canal do Arruda', lat: -8.0268, lng: -34.8925, basin: 'Bacia do Beberibe' },
  { name: 'Ibura', lat: -8.1172, lng: -34.9412, basin: 'Bacia do Tejipió' },
  { name: 'Coque', lat: -8.0695, lng: -34.8965, basin: 'Bacia do Capibaribe' },
  { name: 'Ilha de Deus', lat: -8.0846, lng: -34.9061, basin: 'Estuário do Pina' },
  { name: 'Torrões', lat: -8.0628, lng: -34.9296, basin: 'Bacia do Capibaribe' },
  { name: 'Jardim São Paulo', lat: -8.0858, lng: -34.9389, basin: 'Bacia do Tejipió' },
  { name: 'Casa Amarela', lat: -8.0258, lng: -34.9182, basin: 'Bacia do Beberibe' },
  { name: 'Brasília Teimosa', lat: -8.0827, lng: -34.8819, basin: 'Estuário do Pina' },
  { name: 'Afogados', lat: -8.0745, lng: -34.9082, basin: 'Bacia do Capibaribe' },
  { name: 'Boa Viagem', lat: -8.1264, lng: -34.9012, basin: 'Canal de Setúbal' },
  { name: 'Peixinhos (Olinda)', lat: -8.0191, lng: -34.8698, basin: 'Bacia do Beberibe' },
  { name: 'Prazeres (Jaboatão)', lat: -8.1558, lng: -34.9206, basin: 'Bacia do Jaboatão' }
];

export const CATEGORIES = {
  canal_entupido: {
    id: 'canal_entupido',
    label: 'Canal entupido (lixo / entulho)',
    shortLabel: 'Canal entupido',
    organ: 'EMLURB / Defesa Civil do Recife',
    defaultSeverity: 'critica',
    defaultGuide:
      'Evite se aproximar das margens escorregadias do canal. Mobilize os vizinhos para não descartar sacolas ou entulho no trecho e compartilhe o protocolo no grupo do bairro para pressionar a limpeza preventiva antes da próxima chuva.'
  },
  barreira_risco: {
    id: 'barreira_risco',
    label: 'Barreira com lona rasgada ou rachadura',
    shortLabel: 'Barreira em risco',
    organ: 'Defesa Civil do Recife (0800 081 3400)',
    defaultSeverity: 'critica',
    defaultGuide:
      'Não tente subir na barreira para puxar a lona sozinho. Observe sinais de água barrenta descendo, postes inclinados ou estalos. Em caso de chuva forte, saia imediatamente para um ponto de apoio seguro e acione a Defesa Civil.'
  },
  agressao_mangue: {
    id: 'agressao_mangue',
    label: 'Lixo ou desmatamento no mangue',
    shortLabel: 'Agressão ao mangue',
    organ: 'Secretaria de Meio Ambiente (SEMAS / EMLURB)',
    defaultSeverity: 'media',
    defaultGuide:
      'O mangue funciona como esponja natural que segura a água da maré alta e das chuvas. Registre o ponto com segurança, envolva jovens e associações locais (como o Movimento Pró-Criança) e encaminhe o ofício para fiscalização.'
  },
  bueiro_obstruido: {
    id: 'bueiro_obstruido',
    label: 'Bueiro / boca de lobo obstruída',
    shortLabel: 'Bueiro entupido',
    organ: 'EMLURB — Diretoria de Drenagem',
    defaultSeverity: 'media',
    defaultGuide:
      'Não destampe a grelha com as mãos desprotegidas nem durante enxurrada. Se for seguro e sem chuva, recolha apenas o plástico solto na superfície com luvas/pá e protocole o chamado de desobstrução.'
  }
};

export const SEVERITY_META = {
  critica: { id: 'critica', label: 'Crítica', color: '#dc2626', priorityRank: 3 },
  media: { id: 'media', label: 'Média', color: '#ea580c', priorityRank: 2 },
  baixa: { id: 'baixa', label: 'Baixa', color: '#ca8a04', priorityRank: 1 }
};
