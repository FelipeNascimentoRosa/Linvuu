#!/usr/bin/env node
// Audita o áudio da sessão 1 (dia-001) de cada curso publicado: para cada botão de áudio que o player renderiza,
// confere se o MP3 existe (public/audio/<id>/index.json ou public/audio/v2/<id>/index.json). Sem MP3 público, o player
// cai na voz do navegador (fallback limpo, com aviso); a sessão 1 é grátis, então MP3 só no repositório pago é um defeito.
//
//   node scripts/auditar-audio-aula1.mjs            relatório; exit 1 se algum botão não tiver MP3 público
//   node scripts/auditar-audio-aula1.mjs --json     relatório em JSON
//
// O hash é o mesmo de src/lib/audio.ts (FNV-1a do texto NFC sem acento tônico). As regras de "qual texto cada botão lê"
// espelham src/components/Sessao.tsx; se o player mudar, mude aqui junto.
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const CURSOS = ['br', 'de', 'en', 'es', 'fr', 'it', 'ru'];
const textoParaAudio = (t) => t.normalize('NFC').replace(/́/g, '').trim();
const hashTexto = (t) => {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(textoParaAudio(t))) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
};
const lerLista = (f) => (fs.existsSync(f) ? new Set(JSON.parse(fs.readFileSync(f, 'utf8'))) : new Set());
const privado = fs.existsSync(path.join(raiz, 'content/audio-privado-manifesto.json'))
  ? JSON.parse(fs.readFileSync(path.join(raiz, 'content/audio-privado-manifesto.json'), 'utf8')).idiomas : {};

/** Textos lidos por cada botão de áudio da sessão, no mesmo critério do player. */
export function textosDeAudio(sessao) {
  const out = [];
  const add = (origem, t) => { if (typeof t === 'string' && t.trim()) out.push({ origem, texto: t }); };
  sessao.blocos.forEach((b, i) => {
    const o = `bloco ${i + 1} (${b.tipo})`;
    if (b.tipo === 'alfabeto') for (const g of b.grupos) for (const l of g.letras) { if (l.nome) add(o, l.nome); add(o, l.exemplo); }
    if (b.tipo === 'palavras') for (const p of b.itens) add(o, p.audio ?? p.ru);
    if (b.tipo === 'dialogo') for (const l of b.linhas) add(o, l.audio ?? l.ru);
    if (b.tipo === 'texto') add(o, b.ru);
    if (b.tipo === 'gramatica') {
      for (const e of b.exemplos ?? []) add(o, e.ru.replace(/\s*\(.*?\)\s*$/, ''));
      for (const e of b.erros ?? []) add(o, e.audio ?? e.certo);
    }
    if (b.tipo === 'exercicios') for (const e of b.itens) if (e.audio) add(o, e.audio);
  });
  return out;
}

export function auditar() {
  const linhas = [];
  for (const id of CURSOS) {
    const v1 = lerLista(path.join(raiz, 'public/audio', id, 'index.json'));
    const v2 = lerLista(path.join(raiz, 'public/audio/v2', id, 'index.json'));
    const pago = new Set(privado[id] ?? []);
    // A sessão do curso em português fica em <id>/; a do curso em inglês, em <id>/en/ (mesmo inventário de áudio).
    for (const pasta of [id, `${id}/en`]) {
      const f = path.join(raiz, 'content/idiomas', pasta, 'dia-001.json');
      if (!fs.existsSync(f)) continue;
      const d = JSON.parse(fs.readFileSync(f, 'utf8'));
      const botoes = textosDeAudio(d.sessao);
      const unicos = new Map(botoes.map((b) => [hashTexto(b.texto), b]));
      let publico = 0; const soPago = []; const semMp3 = [];
      for (const [h, b] of unicos) {
        // Estar no índice não basta: o arquivo precisa existir no disco (o índice pode ter sobrado de um MP3 apagado).
        const noDisco = (v2.has(h) && fs.existsSync(path.join(raiz, 'public/audio/v2', id, `${h}.mp3`)))
          || (v1.has(h) && fs.existsSync(path.join(raiz, 'public/audio', id, `${h}.mp3`)));
        if (noDisco) publico++;
        else if (pago.has(h)) soPago.push({ h, ...b });
        else semMp3.push({ h, ...b });
      }
      linhas.push({ curso: pasta, botoes: botoes.length, unicos: unicos.size, publico, soPago, semMp3 });
    }
  }
  return linhas;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('auditar-audio-aula1.mjs')) {
  const linhas = auditar();
  if (process.argv.includes('--json')) console.log(JSON.stringify(linhas, null, 1));
  else {
    for (const l of linhas) {
      console.log(`${l.curso.padEnd(6)} botões=${String(l.botoes).padStart(3)} únicos=${String(l.unicos).padStart(3)} MP3 público=${String(l.publico).padStart(3)} só no pago=${l.soPago.length} sem MP3 (voz do navegador)=${l.semMp3.length}`);
      for (const x of [...l.soPago.map((y) => ({ ...y, k: 'PAGO' })), ...l.semMp3.map((y) => ({ ...y, k: 'SEM-MP3' }))].slice(0, 6)) console.log(`   ${x.k} ${x.h} ${x.origem}: ${x.texto.slice(0, 50)}`);
    }
  }
  const ruim = linhas.some((l) => l.soPago.length || l.semMp3.length);
  process.exit(ruim ? 1 : 0);
}
