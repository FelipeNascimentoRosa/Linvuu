// Registra a REVISÃO LINGUÍSTICA HUMANA de situações do Guia de bolso (trava G12). Rode só depois de ler cada situação inteira.
//   node scripts/guia-bolso-revisar.mjs <idioma> <situacao|--todas> --revisor "Nome de quem revisou" [--data AAAA-MM-DD]
//   node scripts/guia-bolso-revisar.mjs --status
// O registro guarda o hash do conteúdo revisado: se qualquer frase, título ou texto mudar depois, a página sai do ar sozinha
// até uma nova revisão. Quem roda este comando afirma que leu as situações por inteiro.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashDaSituacao, IDIOMAS_BOLSO, lerRevisoes, lerSituacoes, pastaBolso, problemasDeSeo, revisaoValida } from './guia-bolso-gate.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opcao = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : undefined; };

if (args.includes('--status') || args.length === 0) {
  const rev = lerRevisoes(raiz);
  for (const id of Object.keys(IDIOMAS_BOLSO)) {
    for (const s of lerSituacoes(raiz, id)) {
      const r = rev[`${id}/${s.slug}`];
      const n = s.blocos.reduce((x, b) => x + b.frases.length, 0);
      console.log(`${id}/${s.slug}: ${n} frases — ${revisaoValida(s, r) ? `PUBLICADO (revisor ${r.revisor}, ${r.data})` : r ? 'REVISÃO INVALIDADA (o conteúdo mudou depois da revisão)' : 'rascunho, sem revisão'}`);
    }
  }
  process.exit(0);
}

const [idioma, alvo] = args;
const revisor = opcao('--revisor');
const data = opcao('--data') ?? new Date().toISOString().slice(0, 10);
if (!(idioma in IDIOMAS_BOLSO)) { console.error(`Idioma desconhecido: ${idioma}. Use um de ${Object.keys(IDIOMAS_BOLSO).join(', ')}.`); process.exit(1); }
if (!revisor || revisor.trim().length < 3) { console.error('Informe quem revisou: --revisor "Nome".'); process.exit(1); }
if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { console.error('A data precisa estar no formato AAAA-MM-DD.'); process.exit(1); }
const todas = lerSituacoes(raiz, idioma);
const escolhidas = alvo === '--todas' ? todas : todas.filter((s) => s.slug === alvo);
if (!escolhidas.length) { console.error(`Situação não encontrada: ${alvo}.`); process.exit(1); }
const problemas = escolhidas.flatMap(problemasDeSeo);
if (problemas.length) { console.error(`Corrija antes de publicar: ${problemas.join('; ')}.`); process.exit(1); }

const arq = path.join(pastaBolso(raiz), 'revisoes.json');
const atual = JSON.parse(fs.readFileSync(arq, 'utf8'));
atual.revisoes = { ...(atual.revisoes ?? {}) };
for (const s of escolhidas) atual.revisoes[`${idioma}/${s.slug}`] = { revisor: revisor.trim(), data, hash: hashDaSituacao(s) };
fs.writeFileSync(arq, JSON.stringify(atual, null, 1) + '\n');
console.log(`Revisão registrada: ${escolhidas.map((s) => `${idioma}/${s.slug}`).join(', ')} (${revisor.trim()}, ${data}). Rode npm run seo para o sitemap.`);
