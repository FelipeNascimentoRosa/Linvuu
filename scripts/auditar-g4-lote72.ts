import fs from 'node:fs';
import path from 'node:path';

const raiz = process.cwd();
const outDir = path.resolve(process.env.LINVUU_RELATORIOS || '.relatorios/G4');
fs.mkdirSync(outDir, { recursive: true });

const textoParaAudio = (t: string) => t.normalize('NFC').replace(/́/g, '').trim();
const hashTexto = (t: string) => {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(textoParaAudio(t))) {
    h ^= c;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

const mdPath = path.join(raiz, 'docs', 'LOTE7-2-PROPOSTAS-54.md');
const md = fs.readFileSync(mdPath, 'utf8');

// Extrai tabela "| # | Idioma | Texto exato | Papel |"
const regexLinha = /^\|\s*(\d+)\s*\|\s*`([a-z]{2})`\s*\|\s*`([^`]+)`\s*\|\s*([^|]+)\|/gm;
const itens: Array<{ id: number; idioma: string; texto: string; papel: string; hash: string; existePublico: boolean; destino: string; vozPrevista: string; teste: string }> = [];

const vozesPorIdioma: Record<string, string> = {
  fr: 'ElevenLabs FR padrão (v2)',
  it: 'ElevenLabs IT padrão (v2)',
  en: 'ElevenLabs EN padrão (v2)',
  br: 'ElevenLabs PT-BR padrão (v2)',
};

for (const m of md.matchAll(regexLinha)) {
  const id = Number(m[1]);
  const idioma = m[2];
  const texto = m[3];
  const papel = m[4].trim();
  const hash = hashTexto(texto);

  const idxV1 = path.join(raiz, 'public', 'audio', idioma, 'index.json');
  const idxV2 = path.join(raiz, 'public', 'audio', 'v2', idioma, 'index.json');
  const setV1 = fs.existsSync(idxV1) ? new Set(JSON.parse(fs.readFileSync(idxV1, 'utf8')) as string[]) : new Set<string>();
  const setV2 = fs.existsSync(idxV2) ? new Set(JSON.parse(fs.readFileSync(idxV2, 'utf8')) as string[]) : new Set<string>();
  const arqV1 = path.join(raiz, 'public', 'audio', idioma, `${hash}.mp3`);
  const arqV2 = path.join(raiz, 'public', 'audio', 'v2', idioma, `${hash}.mp3`);

  const existePublico = (setV1.has(hash) && fs.existsSync(arqV1)) || (setV2.has(hash) && fs.existsSync(arqV2));
  itens.push({
    id,
    idioma,
    texto,
    papel,
    hash,
    existePublico,
    destino: `public/audio/v2/${idioma}/${hash}.mp3`,
    vozPrevista: vozesPorIdioma[idioma] ?? `ElevenLabs ${idioma.toUpperCase()} (v2)`,
    teste: `node --import tsx scripts/auditar-g4-lote72.ts && test -f public/audio/v2/${idioma}/${hash}.mp3`,
  });
}

const lacunas = itens.filter((i) => !i.existePublico);
fs.writeFileSync(path.join(outDir, 'fila-gravacao.json'), JSON.stringify({ geradoEm: new Date().toISOString(), totalPropostas: itens.length, totalLacunas: lacunas.length, fila: lacunas }, null, 2), 'utf8');

const rel = [
  '# G4 — Auditoria de Lote 7.2 e 5 Guias (sem consumo de créditos)',
  '',
  `- **Total de frases auditadas em \`docs/LOTE7-2-PROPOSTAS-54.md\`:** ${itens.length}`,
  `- **Já existentes em \`public/audio/\`:** ${itens.length - lacunas.length}`,
  `- **Lacunas reais confirmadas para fila de gravação:** ${lacunas.length}`,
  '',
  '| # | Idioma | Hash FNV-1a | Texto exato | Voz prevista | Destino | Status |',
  '|---:|---|---|---|---|---|---|',
  ...itens.map((i) => `| ${i.id} | \`${i.idioma}\` | \`${i.hash}\` | \`${i.texto}\` | ${i.vozPrevista} | \`${i.destino}\` | ${i.existePublico ? 'OK' : 'PENDENTE'} |`),
  '',
  '> Nenhum crédito de voz foi consumido; nenhum botão de áudio foi habilitado sem arquivo validado.',
].join('\n');
fs.writeFileSync(path.join(outDir, 'auditoria-lote72-guias.md'), rel, 'utf8');
console.log(`Auditoria G4: ${itens.length} frases auditadas, ${lacunas.length} lacunas reais na fila.`);
