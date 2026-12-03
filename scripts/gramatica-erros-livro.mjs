// Erro típico dos guias de inglês refeito a partir do livro do repositório (content/livros-privado/en/cap-NN.md).
// node scripts/gramatica-erros-livro.mjs
//
// Por quê: no pacote do PDF, as tabelas ERRADO | CERTO | POR QUÊ vieram com a linha inteira numa célula (8 guias) ou
// achatadas dentro do parágrafo (20 guias). O markdown do livro tem a tabela íntegra. Este script só COPIA: o parágrafo
// de abertura da seção «O erro típico» e as linhas da tabela, tirando apenas a marcação (~~, *, **) e o rótulo de coluna
// que às vezes aparece repetido dentro da célula («ERRADO ~~…~~»). O teste (testar-gramatica-guias.ts) exige que cada
// texto publicado exista igual no livro depois dessa limpeza.
// Alemão: o markdown do livro tem a mesma quebra do PDF («Errado certo por quê» como parágrafo); fica como está.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Tira a marcação de ênfase do markdown do livro; o texto fica igual. */
export const limpaMd = (s) => s.replace(/~~/g, '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
const ROTULO = /^(ERRADO|CERTO|POR QUÊ)\s+/;

/** Seção «O erro típico» de um capítulo: parágrafos (limpos) e linhas da tabela [errado, certo, porquê]. */
export function erroDoLivro(md) {
  const linhas = md.split(/\r?\n/);
  const ini = linhas.findIndex((l) => /^##\s+\d+\.\s+O erro t[ií]pico/i.test(l));
  if (ini < 0) return null;
  let fim = linhas.findIndex((l, i) => i > ini && /^##\s/.test(l));
  if (fim < 0) fim = linhas.length;
  const corpo = linhas.slice(ini + 1, fim);
  const paragrafos = []; const tabela = [];
  let cab = false;
  for (const l of corpo) {
    const t = l.trim();
    if (!t || /^\*\*[^*]+\*\*$/.test(t)) continue;
    if (t.startsWith('|')) {
      const cel = t.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (/^ERRADO$/i.test(cel[0]) && /^CERTO$/i.test(cel[1] ?? '')) { cab = true; continue; }
      if (cel.every((c) => /^:?-+:?$/.test(c))) continue;
      if (cab && cel.length === 3) {
        const c = cel.map((x) => limpaMd(x).replace(ROTULO, ''));
        // Continuação (cap. 6): célula de «por quê» que o livro quebrou numa linha nova, com as duas primeiras vazias.
        if (!c[0] && !c[1] && c[2] && tabela.length) tabela[tabela.length - 1][2] = `${tabela[tabela.length - 1][2]} ${c[2]}`;
        else tabela.push(c);
      }
      continue;
    }
    // Linha que o livro deixou fora da tabela, ainda com as marcas: ~~errado~~ *certo* por quê.
    const solta = /^~~(.+?)~~\s+\*(.+?)\*\s+(.+)$/.exec(t);
    if (tabela.length && solta) { tabela.push([limpaMd(solta[1]), limpaMd(solta[2]), limpaMd(solta[3])]); continue; }
    if (!tabela.length) paragrafos.push(limpaMd(t));
  }
  return tabela.length ? { paragrafos, linhas: tabela } : null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const raiz = process.cwd();
  const dir = path.join(raiz, 'content', 'gramatica-paginas', 'en');
  let mudou = 0; const sem = [];
  for (const f of fs.readdirSync(dir).sort()) {
    const arq = path.join(dir, f);
    const g = JSON.parse(fs.readFileSync(arq, 'utf8'));
    const md = path.join(raiz, 'content', 'livros-privado', 'en', `cap-${String(g.num).padStart(2, '0')}.md`);
    const e = fs.existsSync(md) ? erroDoLivro(fs.readFileSync(md, 'utf8')) : null;
    if (!e) { sem.push(f); continue; }
    const novo = { paragrafos: e.paragrafos, tabela: { cabecalho: ['ERRADO', 'CERTO', 'POR QUÊ'], linhas: e.linhas } };
    if (JSON.stringify(novo) === JSON.stringify(g.erro)) continue;
    g.erro = novo;
    fs.writeFileSync(arq, JSON.stringify(g, null, 1) + '\n');
    mudou++;
  }
  console.log(`en: ${mudou} guias com o erro típico do livro; sem tabela no livro: ${sem.length ? sem.join(', ') : 'nenhum'}`);
}
