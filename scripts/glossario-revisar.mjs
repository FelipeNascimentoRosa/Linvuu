// Registra a REVISÃO LINGUÍSTICA HUMANA de um glossário (trava G12). Rode só depois de ler o idioma inteiro.
//   node scripts/glossario-revisar.mjs <idioma> --revisor "Nome de quem revisou" [--data AAAA-MM-DD]
//   node scripts/glossario-revisar.mjs --status
// O registro guarda o hash do conteúdo revisado: se qualquer palavra, assunto, título ou descrição mudar depois,
// a página sai do ar sozinha até uma nova revisão. Quem roda este comando afirma que leu o idioma por inteiro.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashDoGlossario, IDIOMAS_GLOSSARIO, lerGlossario, lerRevisoes, pastaGlossario, problemasDeSeo, revisaoValida } from './glossario-gate.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opcao = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : undefined; };

if (args.includes('--status') || args.length === 0) {
  const rev = lerRevisoes(raiz);
  for (const id of IDIOMAS_GLOSSARIO) {
    const g = lerGlossario(raiz, id);
    if (!g) { console.log(`${id}: arquivo ausente`); continue; }
    const n = g.groups.reduce((s, x) => s + x.words.length, 0);
    console.log(`${id}: ${n} palavras, ${g.groups.length} assuntos — ${revisaoValida(g, rev[id]) ? `PUBLICADO (revisor ${rev[id].revisor}, ${rev[id].data})` : rev[id] ? 'REVISÃO INVALIDADA (o conteúdo mudou depois da revisão)' : 'rascunho, sem revisão'}`);
  }
  process.exit(0);
}

const idioma = args[0];
const revisor = opcao('--revisor');
const data = opcao('--data') ?? new Date().toISOString().slice(0, 10);
if (!IDIOMAS_GLOSSARIO.includes(idioma)) { console.error(`Idioma desconhecido: ${idioma}. Use um de ${IDIOMAS_GLOSSARIO.join(', ')}.`); process.exit(1); }
if (!revisor || revisor.trim().length < 3) { console.error('Informe quem revisou: --revisor "Nome".'); process.exit(1); }
if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { console.error('A data precisa estar no formato AAAA-MM-DD.'); process.exit(1); }
const g = lerGlossario(raiz, idioma);
if (!g) { console.error(`content/glossario/${idioma}.json não existe.`); process.exit(1); }
const problemas = problemasDeSeo(g);
if (problemas.length) { console.error(`Corrija antes de publicar: ${problemas.join('; ')}.`); process.exit(1); }

const arq = path.join(pastaGlossario(raiz), 'revisoes.json');
const atual = JSON.parse(fs.readFileSync(arq, 'utf8'));
atual.revisoes = { ...(atual.revisoes ?? {}), [idioma]: { revisor: revisor.trim(), data, hash: hashDoGlossario(g) } };
fs.writeFileSync(arq, JSON.stringify(atual, null, 1) + '\n');
console.log(`Revisão registrada: ${idioma}, revisor ${revisor.trim()}, ${data}. Abra um PR com content/glossario/revisoes.json: ao entrar na main, o idioma vai ao ar no sitemap e na API.`);
