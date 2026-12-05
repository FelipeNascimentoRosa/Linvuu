// Monta o Guia de bolso de um idioma a partir do molde do inglês (content/guia-bolso/en/*.json) e de um arquivo de
// traduções (content/guia-bolso/_traducoes/<idioma>.json). O português, a ordem dos blocos e a estrutura vêm do molde;
// o arquivo de traduções traz só o que muda: as frases no idioma, adaptações locais (com o português correspondente),
// as palavras-chave e a armadilha própria do idioma.
//   node scripts/guia-bolso-montar.mjs es
// Formato das traduções por situação:
//   frases:   uma entrada por frase do molde, na mesma ordem — "texto" ou ["texto", "português adaptado"]
//   dialogo:  idem, uma por fala do molde
//   palavras: [["palavra", "português"], …] (lista própria do idioma)
//   armadilha: { titulo, texto }
//   titulo/h1/descricao/intro (opcionais): sem eles, troca «inglês»/«Inglês» pelo nome do idioma nos textos do molde.
// O resultado passa pela trava G12 como o inglês: nada vai ao ar sem a revisão humana (scripts/guia-bolso-revisar.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { problemasDeSeo } from './guia-bolso-gate.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const idioma = process.argv[2];
if (!idioma) { console.error('Uso: node scripts/guia-bolso-montar.mjs <idioma>'); process.exit(1); }
const base = path.join(raiz, 'content', 'guia-bolso');
const t = JSON.parse(fs.readFileSync(path.join(base, '_traducoes', `${idioma}.json`), 'utf8'));
const trocaNome = (s) => s.replace(/Inglês/g, t.Nome).replace(/inglês/g, t.nome);
const par = (entrada, ptMolde) => (Array.isArray(entrada) ? [entrada[0], entrada[1]] : [entrada, ptMolde]);

const saida = path.join(base, idioma);
fs.mkdirSync(saida, { recursive: true });
const erros = [];
for (const arq of fs.readdirSync(path.join(base, 'en')).filter((f) => f.endsWith('.json'))) {
  const molde = JSON.parse(fs.readFileSync(path.join(base, 'en', arq), 'utf8'));
  const tr = t.situacoes[molde.slug];
  if (!tr) { erros.push(`${molde.slug}: sem tradução`); continue; }
  const frasesMolde = molde.blocos.flatMap((b) => b.frases);
  if (tr.frases.length !== frasesMolde.length) erros.push(`${molde.slug}: ${tr.frases.length} frases, o molde tem ${frasesMolde.length}`);
  if (tr.dialogo.length !== molde.dialogo.length) erros.push(`${molde.slug}: ${tr.dialogo.length} falas, o molde tem ${molde.dialogo.length}`);
  let i = 0;
  const s = {
    idioma,
    slug: molde.slug,
    ordem: molde.ordem,
    nome: molde.nome,
    titulo: tr.titulo ?? trocaNome(molde.titulo),
    h1: tr.h1 ?? trocaNome(molde.h1),
    descricao: tr.descricao ?? trocaNome(molde.descricao),
    intro: tr.intro ?? trocaNome(molde.intro),
    blocos: molde.blocos.map((b) => ({ titulo: b.titulo, frases: b.frases.map(([, pt]) => par(tr.frases[i++] ?? '', pt)) })),
    dialogo: molde.dialogo.map((f, j) => { const [alvo, pt] = par(tr.dialogo[j] ?? '', f.pt); return { quem: f.quem, alvo, pt }; }),
    palavras: tr.palavras,
    armadilha: tr.armadilha,
  };
  erros.push(...problemasDeSeo(s));
  if (/\binglês\b/i.test(`${s.titulo} ${s.h1} ${s.descricao} ${s.intro}`)) erros.push(`${s.slug}: sobrou «inglês» no texto`);
  fs.writeFileSync(path.join(saida, arq), JSON.stringify(s, null, 1) + '\n');
}
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log(`${idioma}: ${fs.readdirSync(saida).length} situações montadas em content/guia-bolso/${idioma}/.`);
