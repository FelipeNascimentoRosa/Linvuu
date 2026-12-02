export type NivelCertificado = 'A1' | 'A2' | 'B1';

export interface GrupoCertificado {
  aula: number;
  nivel?: string;
  dias: [number, number];
}

export interface ProgressoNivelCertificado {
  nivel: NivelCertificado;
  aulas: number;
  sessoesTotal: number;
  sessoesFeitas: number;
  horasEstimadas: number;
  concluido: boolean;
}

const ORDEM_NIVEIS: readonly NivelCertificado[] = ['A1', 'A2', 'B1'];

function normalizarNivel(nivel?: string): NivelCertificado | null {
  const n = (nivel ?? '').toLowerCase();
  if (!n || n === 'zero' || n === 'a1') return 'A1';
  if (n === 'a2') return 'A2';
  if (n === 'b1') return 'B1';
  return null;
}

export function resumoCertificados(
  grupos: GrupoCertificado[],
  feitos: ReadonlySet<number>,
): ProgressoNivelCertificado[] {
  const mapa = new Map<NivelCertificado, { aulas: number; sessoesTotal: number; sessoesFeitas: number }>();
  for (const n of ORDEM_NIVEIS) mapa.set(n, { aulas: 0, sessoesTotal: 0, sessoesFeitas: 0 });

  for (const g of grupos) {
    const nivel = normalizarNivel(g.nivel);
    if (!nivel) continue;
    const acc = mapa.get(nivel)!;
    acc.aulas += 1;
    for (let d = g.dias[0]; d <= g.dias[1]; d++) {
      acc.sessoesTotal += 1;
      if (feitos.has(d)) acc.sessoesFeitas += 1;
    }
  }

  const out: ProgressoNivelCertificado[] = [];
  for (const nivel of ORDEM_NIVEIS) {
    const acc = mapa.get(nivel)!;
    if (acc.sessoesTotal === 0) continue;
    out.push({
      nivel,
      aulas: acc.aulas,
      sessoesTotal: acc.sessoesTotal,
      sessoesFeitas: acc.sessoesFeitas,
      horasEstimadas: Math.max(1, Math.round(acc.sessoesTotal * 0.5)),
      concluido: acc.sessoesFeitas >= acc.sessoesTotal,
    });
  }
  return out;
}

export function codigoCertificado(
  cursoId: string,
  nivel: NivelCertificado,
  nome: string,
  dataISO: string,
): string {
  const entrada = `${cursoId.toLowerCase()}|${nivel}|${nome.trim().toLowerCase()}|${dataISO}`;
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(entrada)) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const hash8 = h.toString(16).padStart(8, '0').toUpperCase();
  return `LV-${cursoId.toUpperCase()}-${nivel}-${hash8}`;
}

export function escaparXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  }[c]!));
}

const DESCRICOES_NIVEL: Record<NivelCertificado, { 'pt-BR': string; en: string }> = {
  A1: {
    'pt-BR': 'Do zero: se apresentar, pedir o que precisa e entender frases simples do dia a dia.',
    en: 'From scratch: introduce yourself, ask for essentials, and follow simple everyday phrases.',
  },
  A2: {
    'pt-BR': 'Dia a dia: falar de rotina, compras, passado e planos em frases claras.',
    en: 'Everyday life: talk about routines, shopping, past events, and plans in clear sentences.',
  },
  B1: {
    'pt-BR': 'Independente: se virar em viagem, estudo e trabalho; relatar experiências e dar opinião.',
    en: 'Independent user: handle travel, study, and work situations, recount experiences, and share opinions.',
  },
};

export function gerarSvgCertificado(dados: {
  nome: string;
  cursoId: string;
  idiomaNome: string;
  nivel: NivelCertificado;
  aulas: number;
  horas: number;
  dataTexto: string;
  codigo: string;
  locale: 'pt-BR' | 'en';
}): string {
  const ehEn = dados.locale === 'en';
  const nome = escaparXml(dados.nome.trim());
  const idioma = escaparXml(dados.idiomaNome.trim());
  const nivel = escaparXml(dados.nivel);
  const data = escaparXml(dados.dataTexto.trim());
  const codigo = escaparXml(dados.codigo.trim());
  const desc = escaparXml(DESCRICOES_NIVEL[dados.nivel][dados.locale]);

  const faixa = ehEn
    ? `CEFR LEVEL ${nivel} · ${idioma.toUpperCase()}`
    : `NÍVEL ${nivel} (QECR) · ${idioma.toUpperCase()}`;
  const titulo = ehEn ? 'Certificate of completion' : 'Certificado de conclusão';
  const subtitulo = ehEn ? 'Linvuu hereby certifies that' : 'A Linvuu certifica que';
  const corpo = ehEn
    ? `completed level ${nivel} of the ${idioma} course (${dados.aulas} lessons · ${dados.horas} hours of guided study).`
    : `concluiu o nível ${nivel} do curso de ${idioma} (${dados.aulas} aulas · ${dados.horas} horas de estudo guiado).`;
  const rotuloData = ehEn ? 'Issue date' : 'Data de emissão';
  const rotuloCodigo = ehEn ? 'Verification code' : 'Código de registro';
  const rotuloEmissor = ehEn ? 'Issued by Linvuu' : 'Emitido pela Linvuu';
  const aviso = ehEn
    ? 'Course completion certificate issued by Linvuu. Not an official certification and does not replace proficiency exams.'
    : 'Certificado de conclusão livre emitido pela Linvuu. Não é uma certificação oficial nem substitui exames de proficiência.';

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1122 794" width="1122" height="794" role="img" aria-label="',
    escaparXml(`${titulo} - ${dados.nome}`),
    '">',
    '<rect width="1122" height="794" fill="#E6EFEE"/>',
    '<rect x="34" y="34" width="1054" height="726" fill="none" stroke="#173F40" stroke-width="2"/>',
    '<rect x="44" y="44" width="1034" height="706" fill="none" stroke="#173F40" stroke-opacity="0.32" stroke-width="1"/>',
    '<text x="90" y="112" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#173F40" letter-spacing="-0.5">Linvuu</text>',
    '<path d="M840 103 C880 97, 930 96, 980 99 C1006 101, 1022 103, 1032 106 C1034 108, 1030 111, 1024 111 C970 112, 910 111, 842 110 C838 110, 837 104, 840 103 Z" fill="#5B3A29"/>',
    '<text x="90" y="196" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#173F40" letter-spacing="3">',
    faixa,
    '</text>',
    '<text x="90" y="266" font-family="Georgia, serif" font-size="60" font-weight="600" fill="#173F40" letter-spacing="-1">',
    titulo,
    '</text>',
    '<text x="90" y="340" font-family="system-ui, -apple-system, sans-serif" font-size="22" fill="#3E5453">',
    subtitulo,
    '</text>',
    '<text x="90" y="400" font-family="Georgia, serif" font-size="42" font-weight="700" fill="#1D2B2A">',
    nome,
    '</text>',
    '<text x="90" y="452" font-family="system-ui, -apple-system, sans-serif" font-size="22" fill="#1D2B2A">',
    corpo,
    '</text>',
    '<line x1="90" y1="494" x2="90" y2="540" stroke="#173F40" stroke-width="3"/>',
    '<text x="108" y="522" font-family="system-ui, -apple-system, sans-serif" font-size="18" fill="#3E5453">',
    desc,
    '</text>',
    '<line x1="90" y1="600" x2="1032" y2="600" stroke="#1D2B2A" stroke-opacity="0.22" stroke-width="1"/>',
    '<text x="90" y="636" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#3E5453" letter-spacing="2">',
    escaparXml(rotuloData.toUpperCase()),
    '</text>',
    '<text x="90" y="666" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" fill="#1D2B2A">',
    data,
    '</text>',
    '<text x="450" y="636" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#3E5453" letter-spacing="2">',
    escaparXml(rotuloCodigo.toUpperCase()),
    '</text>',
    '<text x="450" y="666" font-family="monospace" font-size="18" font-weight="600" fill="#173F40">',
    codigo,
    '</text>',
    '<text x="1032" y="636" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#3E5453" letter-spacing="2">',
    escaparXml(ehEn ? 'ISSUER' : 'EMISSOR'),
    '</text>',
    '<text x="1032" y="666" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" fill="#1D2B2A">',
    rotuloEmissor,
    '</text>',
    '<text x="561" y="728" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" fill="#3E5453">',
    aviso,
    '</text>',
    '</svg>',
  ].join('');
}
