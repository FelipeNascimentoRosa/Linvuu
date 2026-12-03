// Capítulos de russo dos guias de gramática, lidos do livro oficial já extraído e revisado no repositório
// (content/livros-privado/ru/cap-NN.json, #239/#240), e não do PDF do pacote, que solta o acento agudo em ~10% das palavras.
// Só compila: nenhum texto é escrito aqui. Converte para o formato de capítulo que scripts/gramatica-paginas-importar.mjs lê.
import fs from 'node:fs';
import path from 'node:path';

const VOGAL = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';
// Resíduos de extração que sobraram na fonte, conferidos um a um em 03/12/2026. A forma certa está no próprio capítulo
// (13.5: a tabela da mesma seção traz «Дава́й / Дава́йте»). Em maiúsculas, a vogal acentuada some e o acento cai na letra seguinte.
const TROCAS = [['Дав й / Дав йте', 'Дава́й / Дава́йте'], ['КОТ Р́ЫЙ', 'КОТО́РЫЙ'], ['ЧТ Б́Ы', 'ЧТО́БЫ']];

/** Corrige os três resíduos de extração medidos e troca os sinais gráficos (❌ ✅ ✔ ⚠) por texto: o site não usa emoji. */
export function corrigeRu(texto) {
  let s = String(texto ?? '');
  for (const [a, b] of TROCAS) s = s.split(a).join(b);
  // Acento depois da pontuação, do parêntese ou do hífen (51 casos: «семья?́», «(пишу)́», «гуля-́»): a tônica é a vogal anterior.
  s = s.replace(new RegExp(`([${VOGAL}])([!?.,;:)\\-]+)\\u0301`, 'g'), '$1́$2');
  // Acento dentro do parêntese do imperativo (4 casos: «Покажи(́те)» → «Покажи́(те)»).
  s = s.replace(new RegExp(`([${VOGAL}])\\(\\u0301`, 'g'), '$1́(');
  // O que sobra fora de vogal é sinal solto do PDF (8 casos: «IMPERFECT́IVO», «(СВ)́»): sai.
  s = s.replace(new RegExp(`(?<![${VOGAL}aeiouyAEIOUY])\\u0301`, 'gu'), '');
  // «❌ Errado: … ✅ Correto: …» → «Errado: … · Correto: …»
  s = s.replace(/^\s*[❌✅✔⚠]️?\s*/u, '');
  s = s.replace(/\s*[❌✅✔⚠]️?\s*/gu, ' · ');
  return s.replace(/\s+/g, ' ').trim();
}

const semNumero = (h) => corrigeRu(h).replace(/^\d+\.\d+\s*[—–-]?\s*/, '').trim();
const textoDe = (b) => corrigeRu(b.texto);
const tabelaDe = (b) => ({ cabecalho: (b.cabecalho ?? []).map(corrigeRu), linhas: (b.linhas ?? []).map((l) => l.map(corrigeRu)) });
const contaPalavras = (v) => (typeof v === 'string' ? v.split(/\s+/).filter(Boolean).length : Array.isArray(v) ? v.reduce((a, x) => a + contaPalavras(x), 0) : v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + contaPalavras(x), 0) : 0);

const PAGO = /EXERC[IÍ]CIOS|GABARITO|O que vem na próxima aula/i; // treino, chave e retorno ficam no livro e no curso
const EXERCICIOS = /EXERC[IÍ]CIOS/i;
const RESUMO = /RESUMO DE BOLSO/i;
const ERRO = /erros? que o brasileiro/i;
const FRASES = /^\d+\.\d+\s+Frases/i;
const ehTabelaDeFrases = (b) => b.t === 'tabela' && /^RUSSO$/i.test((b.cabecalho?.[0] ?? '').trim()) && (b.cabecalho?.length ?? 0) >= 2;

/** Uma seção do livro vira uma ou mais seções do guia, sem perder a ordem texto → tabela → texto. */
function emBlocos(titulo, blocos) {
  const saida = [];
  let atual = { titulo, paragrafos: [], tabelas: [] };
  for (const b of blocos) {
    if (b.t === 'tabela') { atual.tabelas.push(tabelaDe(b)); continue; }
    const t = textoDe(b);
    if (!t) continue;
    if (atual.tabelas.length) { saida.push(atual); atual = { legenda: titulo, paragrafos: [], tabelas: [] }; }
    atual.paragrafos.push(t);
  }
  saida.push(atual);
  return saida.filter((s) => s.paragrafos.length || s.tabelas.length).map((s) => (s.tabelas.length ? s : { ...(s.titulo ? { titulo: s.titulo } : {}), paragrafos: s.paragrafos }));
}

/** Capítulo n (1–15) no formato do pacote: porDentro, frases (tabelas RUSSO | TRADUÇÃO), erro típico e resumo de bolso. */
export function capituloRuDoLivro(raiz, n) {
  const arquivo = path.join(raiz, 'content', 'livros-privado', 'ru', `cap-${String(n).padStart(2, '0')}.json`);
  const fonte = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  const secoes = [];
  let atual = null;
  for (const b of fonte.blocos) {
    if (b.t === 'h2') { atual = { titulo: b.texto, blocos: [] }; secoes.push(atual); continue; }
    if (atual) atual.blocos.push(b); // o que vem antes da 1ª seção é o subtítulo «(ou: …)» do capítulo
  }
  const porDentro = []; const frases = []; const resumo = [];
  let erro = null; let treino = 0; let meta = '';
  for (const s of secoes) {
    if (!s.blocos.length) continue;
    if (PAGO.test(s.titulo)) { if (EXERCICIOS.test(s.titulo)) treino += s.blocos.filter((b) => b.t === 'item').length; continue; }
    if (RESUMO.test(s.titulo)) { for (const b of s.blocos) if (b.t !== 'tabela') { const t = textoDe(b).replace(/^\d+\.\s+/, ''); if (t) resumo.push(t); } continue; }
    if (!erro && ERRO.test(s.titulo)) { erro = { paragrafos: s.blocos.filter((b) => b.t !== 'tabela').map(textoDe).filter(Boolean) }; continue; }
    if (FRASES.test(s.titulo) && s.blocos.some(ehTabelaDeFrases)) {
      for (const b of s.blocos.filter(ehTabelaDeFrases)) for (const l of b.linhas) frases.push({ alvo: corrigeRu(l[0]), pt: corrigeRu(l[1]) });
      const resto = s.blocos.filter((b) => b.t === 'tabela' && !ehTabelaDeFrases(b));
      if (resto.length) porDentro.push(...emBlocos(semNumero(s.titulo), resto));
      continue;
    }
    if (!meta) meta = s.blocos.filter((b) => b.t === 'p').map(textoDe).find((t) => t.length >= 60) ?? '';
    porDentro.push(...emBlocos(semNumero(s.titulo), s.blocos));
  }
  const publico = { porDentro, frases, erro, resumo };
  return {
    num: n, level: String(fonte.nivel ?? '').toUpperCase(), title: fonte.titulo, meta,
    cena: null, secoes: {}, em30: [], porDentro, frases, erro, resumo,
    pratica: { treino: { nItens: treino }, glossario: { total: 0 } },
    stats: { palavrasPublicas: contaPalavras(publico) },
    fonteLimpa: true,
  };
}
