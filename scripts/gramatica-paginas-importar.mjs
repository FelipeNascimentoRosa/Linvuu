// Importa o pacote de gramática compilado dos livros (127 capítulos) para content/gramatica-paginas/<idioma>/<slug>.json.
// Uso: node scripts/gramatica-paginas-importar.mjs <pasta-do-pacote>/linvuu-gramatica/content
// O pacote vem de tools/compilar.py (PDF → JSON, ver docs/GRAMATICA-PAGINAS.md). Este script só normaliza: slugs e títulos
// curados à mão (abaixo), descrição de 120–160 caracteres, `secoes` sempre objeto, e remove o que é treino (fica pago).
// Reexecutar com o mesmo pacote reproduz exatamente os mesmos arquivos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { capituloRuDoLivro } from './gramatica-ru-livro.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = process.argv[2];
if (!origem || !fs.existsSync(path.join(origem, 'index.json'))) { console.error('Uso: node scripts/gramatica-paginas-importar.mjs <pasta content do pacote>'); process.exit(1); }
const busca = JSON.parse(fs.readFileSync(path.join(raiz, 'scripts', 'gramatica-busca.json'), 'utf8'));
const destino = path.join(raiz, 'content', 'gramatica-paginas');

// Pasta do pacote → id do idioma no site. O livro de português para estrangeiros (br-en) é o curso `br`, em inglês, no .com.
const IDIOMA = { en: 'en', es: 'es', fr: 'fr', it: 'it', de: 'de', ru: 'ru', 'br-en': 'br' };
const NOME = { en: 'inglês', es: 'espanhol', fr: 'francês', it: 'italiano', de: 'alemão', ru: 'russo', br: 'Brazilian Portuguese' };
const EM_INGLES = new Set(['br']);

// Slugs curados (a chave é «pasta/número»). Quem busca digita o tema, não «quem-voce-vem»: por isso não herdam o nome do arquivo.
const SLUGS = {
  'en/01': 'verbo-to-be-apresentacoes', 'en/02': 'this-that-these-those-e-plurais', 'en/03': 'possessivos-familia-e-descricao-de-pessoas', 'en/04': 'there-is-there-are',
  'en/05': 'present-simple-rotina-e-habitos', 'en/06': 'in-on-at-horas-dias-e-datas', 'en/07': 'contaveis-incontaveis-e-quantidades', 'en/08': 'present-continuous-ou-present-simple',
  'en/09': 'can-could-must-have-to-should', 'en/10': 'was-e-were-passado-do-to-be', 'en/11': 'past-simple-regulares-e-irregulares', 'en/12': 'comparativos-e-superlativos-too-enough',
  'en/13': 'going-to-will-might-planos', 'en/14': 'present-perfect-ever-never-already-yet', 'en/15': 'present-perfect-for-since-how-long', 'en/16': 'past-continuous-past-perfect-used-to',
  'en/17': 'ing-ou-to-e-pronomes-de-objeto', 'en/18': 'phrasal-verbs-separaveis-e-inseparaveis', 'en/19': 'pronomes-relativos-e-conectores', 'en/20': 'perguntas-indiretas-e-question-tags',
  'en/21': 'zero-e-first-conditional', 'en/22': 'second-e-third-conditional-i-wish', 'en/23': 'voz-passiva-e-have-something-done', 'en/24': 'discurso-indireto-say-ou-tell',
  'en/25': 'modais-de-deducao-e-modais-no-passado', 'en/26': 'ordem-das-palavras-dois-objetos-e-adverbios', 'en/27': 'very-really-quite-so-such', 'en/28': 'formacao-de-palavras-e-falsos-amigos-do-ingles',
  'es/01': 'sons-e-ortografia-do-espanhol', 'es/02': 'pronomes-ser-estar-e-artigos', 'es/03': 'genero-e-numero-de-substantivos-e-adjetivos', 'es/04': 'negacao-perguntas-e-interrogativos',
  'es/05': 'presente-do-indicativo', 'es/06': 'gustar-e-verbos-como-gustar', 'es/07': 'hay-tener-estar-e-localizacao', 'es/08': 'possessivos-demonstrativos-e-adverbios',
  'es/09': 'verbos-reflexivos-e-rotina', 'es/10': 'preterito-perfecto-e-indefinido', 'es/11': 'preterito-imperfecto-ou-indefinido', 'es/12': 'futuro-e-planos',
  'es/13': 'pronomes-de-objeto-e-imperativo', 'es/14': 'comparacao-por-e-para-e-conectores',
  'fr/01': 'sons-e-ortografia-do-frances', 'fr/02': 'pronomes-etre-e-avoir', 'fr/03': 'genero-artigos-e-plural', 'fr/04': 'verbos-em-er-e-presente',
  'fr/05': 'negacao-e-perguntas', 'fr/06': 'adjetivos-e-comparacao', 'fr/07': 'possessivos-e-demonstrativos', 'fr/08': 'preposicoes-contracoes-e-lugares',
  'fr/09': 'numeros-horas-datas-e-precos', 'fr/10': 'verbos-reflexivos-e-rotina', 'fr/11': 'passe-compose', 'fr/12': 'imparfait-ou-passe-compose',
  'fr/13': 'futuro-pronomes-complemento-y-e-en', 'fr/14': 'conectores-relativos-e-condicional',
  'it/01': 'sons-e-ortografia-do-italiano', 'it/02': 'pronomes-essere-e-avere', 'it/03': 'genero-artigos-e-plural', 'it/04': 'presente-are-ere-ire',
  'it/05': 'preposicoes-e-artigos-articulados', 'it/06': 'negacao-perguntas-e-interrogativos', 'it/07': 'adjetivos-possessivos-e-demonstrativos', 'it/08': 'numeros-horas-datas-e-precos',
  'it/09': 'verbos-modais-e-reflexivos', 'it/10': 'passato-prossimo', 'it/11': 'imperfetto-ou-passato-prossimo', 'it/12': 'pronomes-diretos-e-indiretos',
  'it/13': 'futuro-condizionale-e-pedidos-educados', 'it/14': 'comparacao-conectores-e-relativos',
  'de/01': 'sons-e-letras-do-alemao', 'de/02': 'pronomes-e-presente', 'de/03': 'frase-afirmativa-e-verbo-em-segundo-lugar', 'de/04': 'perguntas-e-respostas',
  'de/05': 'substantivos-genero-artigo-e-plural', 'de/06': 'negacao-nicht-ou-kein', 'de/07': 'numeros-horas-e-datas', 'de/08': 'nominativo-e-acusativo',
  'de/09': 'dativo', 'de/10': 'preposicoes-e-casos', 'de/11': 'pronomes-e-determinantes', 'de/12': 'comparativo-e-superlativo',
  'de/13': 'adjetivos-e-terminacoes', 'de/14': 'genitivo-von-e-n-deklination', 'de/15': 'verbos-modais-e-moldura-verbal', 'de/16': 'vogal-que-muda-e-imperativo',
  'de/17': 'verbos-separaveis-e-inseparaveis', 'de/18': 'perfekt-o-passado-da-fala', 'de/19': 'preteritum-war-hatte-e-modais', 'de/20': 'verbo-com-preposicao-e-caso',
  'de/21': 'futuro-e-planos', 'de/22': 'konjunktiv-ii-pedir-desejar-e-aconselhar', 'de/23': 'und-aber-oder-denn-sondern', 'de/24': 'weil-dass-wenn-als-ob',
  'de/25': 'oracoes-relativas-der-die-das', 'de/26': 'ordem-das-palavras-o-quadro-final', 'de/27': 'particulas-modais-doch-mal-ja-eben', 'de/28': 'formacao-de-palavras-e-falsos-amigos',
  'ru/01': 'alfabeto-russo', 'ru/02': 'genero-dos-substantivos', 'ru/03': 'genero-dos-adjetivos', 'ru/04': 'verbos-no-presente',
  'ru/05': 'passado-e-futuro', 'ru/06': 'caso-acusativo', 'ru/07': 'caso-prepositivo', 'ru/08': 'caso-dativo',
  'ru/09': 'caso-instrumental', 'ru/10': 'genitivo-o-de-e-a-negacao', 'ru/11': 'genitivo-plural-numeros-e-preposicoes', 'ru/12': 'plural-possessivos-e-adjetivos-nos-6-casos',
  'ru/13': 'aspecto-verbal-e-reflexivos', 'ru/14': 'verbos-de-movimento-e-prefixos', 'ru/15': 'horas-idade-comparativos-e-conectores',
  'br-en/01': 'sounds-and-spelling', 'br-en/02': 'ser-pronouns-and-adjectives', 'br-en/03': 'nouns-articles-gender-and-number', 'br-en/04': 'present-tense-negation-and-questions',
  'br-en/05': 'ser-or-estar-and-there-is', 'br-en/06': 'numbers-time-dates-and-prices', 'br-en/07': 'essential-irregular-verbs-and-modals', 'br-en/08': 'possessives-demonstratives-and-gostar',
  'br-en/09': 'reflexives-routines-ir-and-estar-gerund', 'br-en/10': 'simple-past', 'br-en/11': 'imperfect-or-simple-past', 'br-en/12': 'object-pronouns-and-their-place',
  'br-en/13': 'comparing-instructions-por-and-para', 'br-en/14': 'connecting-ideas-future-and-personal-infinitive',
};

// Títulos que o compilador não acertou: trechos de prosa (de 12, de 20), CAIXA ALTA (russo) e um título cortado (ru 13).
const TITULOS = {
  'de/12': 'Comparativo e superlativo', 'de/20': 'Verbo + preposição + caso',
  'ru/01': 'O alfabeto russo: as 33 letras do cirílico', 'ru/02': 'O gênero dos substantivos', 'ru/03': 'O gênero dos adjetivos', 'ru/04': 'Os verbos no presente',
  'ru/05': 'O passado e o futuro', 'ru/06': 'O caso acusativo', 'ru/07': 'O caso prepositivo', 'ru/08': 'O caso dativo', 'ru/09': 'O caso instrumental',
  'ru/10': 'Genitivo I: o «de» e a negação', 'ru/11': 'Genitivo II: plural, números e preposições',
  'ru/12': 'O plural, os possessivos e os adjetivos nos 6 casos', 'ru/13': 'O aspecto verbal e os reflexivos (-ся)', 'ru/14': 'Os verbos de movimento e seus prefixos',
  'ru/15': 'Horas, idade, comparativos, conectores e o quadro geral dos 6 casos',
  'it/04': 'Presente: -are, -ere, -ire', // o pacote traz «- ere», com espaço
};

const palavraCorte = (s, max) => { if (s.length <= max) return s; const c = s.slice(0, max - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/, '') + '…'; };
const SUFIXO = { pt: ' Explicação completa, tabelas, exemplos e o erro típico de quem fala português.', en: ' Full explanation with tables, examples and the typical mistakes English speakers make.' };
const mencionaIdioma = (t, nome) => t.toLowerCase().includes(nome.toLowerCase().replace(' ', '')) || /\b(inglês|espanhol|francês|italiano|alemão|russo|russa|portuguese|brazilian)\b/i.test(t);

const base0 = (j, chave) => (TITULOS[`${IDIOMA[chave.split('/')[0]]}/${chave.split('/')[1]}`] ?? j.title).replace(/\s+/g, ' ').trim();
// O PDF mistura rodapés de página ("· INGLÊS · GRAMÁTICA PRÁTICA A1–A2 | 59", 50 linhas em 800) e, uma vez, prosa em português na coluna
// da língua estudada. Frase de ouro tem a frase e a tradução, nas duas colunas, sem número de página nem remissão a capítulo.
const ehLixoDeFrase = (f) => !f || !f.alvo?.trim() || !f.pt?.trim() || /^[·•]/.test(f.alvo.trim()) || /gramática prática/i.test(`${f.alvo} ${f.pt}`) || /^\d+$/.test(f.pt.trim()) || /\((?:capítulo|chapter)\s*\d+/i.test(f.alvo);
const limpaFrases = (fs_) => fs_.filter((f) => !ehLixoDeFrase(f));
// «Em 30 segundos»: o rótulo em negrito e o texto chegam colados («presente:am (só com I)»). Só o primeiro dois-pontos de cada item, e só entre letras.
const espacaRotulo = (t) => t.replace(/^([^:]{3,90}[\p{L}\p{N})!?]):(?=[\p{L}(])/u, '$1: ');
// O PDF corta frases na quebra de página/coluna: a continuação chega como parágrafo novo, em minúscula. Junta ao anterior.
const repara = (ps) => { const out = []; for (const t of (ps ?? [])) { const x = String(t).replace(/\s+/g, ' ').trim(); if (!x) continue; if (out.length && /^\p{Ll}/u.test(x)) out[out.length - 1] += ' ' + x; else out.push(x); } return out; };
// O reparo acima junta à introdução do «erro típico» as linhas achatadas da tabela (começam em minúscula: «… salgo. yo quero yo quiero A vogal …»).
// A tabela já é publicada inteira: a introdução termina onde começa a 1ª linha dela (só quando o texto seguinte é mesmo essa linha).
const semTabelaColada = (ps, tabela) => {
  const l0 = tabela?.linhas?.[0];
  if (!l0 || l0.length < 2) return ps;
  const marca = `${String(l0[0]).trim()} ${String(l0[1]).trim()}`;
  return ps.map((p) => { const k = p.indexOf(marca); return k > 40 ? p.slice(0, k).trim() : p; });
};
const lista = [];
const excluidos = [];
let n = 0;
fs.rmSync(destino, { recursive: true, force: true });
for (const pasta of Object.keys(IDIOMA)) {
  const id = IDIOMA[pasta]; const ingles = EM_INGLES.has(id); const nome = NOME[id];
  const arquivos = fs.readdirSync(path.join(origem, pasta)).filter((f) => f.endsWith('.json')).sort();
  fs.mkdirSync(path.join(destino, id), { recursive: true });
  for (const f of arquivos) {
    const nn = f.slice(0, 2); const chave = `${pasta}/${nn}`; const slug = SLUGS[chave];
    if (!slug) throw new Error(`sem slug curado para ${chave}`);
    // Russo: o PDF do pacote solta o acento agudo das letras (`музе́ й`, `друѓ а`) em ~10% das palavras. O capítulo vem do livro
    // já extraído e revisado no repositório (content/livros-privado/ru, ver scripts/gramatica-ru-livro.mjs); o pacote só dá a lista.
    const j = id === 'ru' ? capituloRuDoLivro(raiz, Number(nn)) : JSON.parse(fs.readFileSync(path.join(origem, pasta, f), 'utf8'));
    // A fonte do livro já vem em parágrafos inteiros (listas de palavras começam em minúscula): o reparo do PDF não se aplica.
    const R = j.fonteLimpa ? (ps) => (ps ?? []).map((t) => String(t).replace(/\s+/g, ' ').trim()).filter(Boolean) : repara;
    const RS = (s) => (s ? { ...s, paragrafos: R(s.paragrafos) } : s);
    // Capítulo que o compilador não conseguiu ler (conteúdo vazio) não vira URL: página vazia prejudica quem entra e o SEO.
    if (!(j.stats?.palavrasPublicas > 0) || !(j.porDentro ?? []).length) { excluidos.push({ chave, motivo: 'conteúdo vazio no pacote', titulo: base0(j, chave) }); continue; }
    const base = base0(j, chave);
    const fala = ingles || mencionaIdioma(base, nome);
    const h1 = fala || base.length > 60 || base.includes(": ") ? base : `${base}: gramática do ${nome}`;
    // <title>: cabe em ~60 caracteres; sem o nome do idioma no tema, ele entra no fim.
    const curto = (t, max) => { if (t.length <= max) return t; const i = t.indexOf(': '); const cabeca = i > 0 ? t.slice(0, i) : ''; const cauda = i > 0 ? t.slice(i + 2) : ''; if (cauda.length >= 25 && cauda.length <= max) return cauda; if (cabeca.length >= 20 && cabeca.length <= max) return cabeca; return palavraCorte(t, max).replace(/…$/, ''); };
    const cap = (t) => t.charAt(0).toLocaleUpperCase('pt-BR') + t.slice(1);
    // O site acrescenta « · Linvuu» (9 caracteres) e a regra é título de até 60: o do guia tem no máximo 51.
    const comNome = `${base}: gramática do ${nome}`;
    const emDash = `${base} — ${nome}`;
    const i2 = base.indexOf(': '); const partes = i2 > 0 ? [base.slice(i2 + 2), base.slice(0, i2)] : [];
    const limpa = partes.find((x) => x.length >= 18 && x.length + 3 + nome.length <= 51); // cauda ou cabeça inteira, sem cortar palavra
    // Tema que já tem dois-pontos («Genitivo I: o «de» e a negação») não ganha um segundo: vai com travessão.
    const seo = busca[`${id}/${slug}`];
    const titulo = seo?.titulo ?? cap(fala ? curto(base, 51) : comNome.length <= 51 && !base.includes(': ') ? comNome : emDash.length <= 51 ? emDash : limpa ? `${limpa} — ${nome}` : curto(base, 51));
    let desc = (j.meta ?? '').replace(/\s+/g, ' ').trim() || `${base}.`;
    if (desc.length < 120) desc = (desc + SUFIXO[ingles ? 'en' : 'pt']).trim();
    const descricao = seo?.descricao ?? palavraCorte(desc, 160);
    const publico = {
      idioma: id, slug, num: j.num, nivel: j.level, titulo, h1: seo?.h1 ?? h1, descricao,
      nomeIdioma: nome, lang: id === 'br' ? 'pt-BR' : id, emIngles: ingles,
      meta: seo?.meta ?? j.meta ?? '',
      cena: j.cena ?? null, // diálogo + tradução
      secoes: Array.isArray(j.secoes) ? {} : Object.fromEntries(Object.entries(j.secoes ?? {}).map(([k, v]) => [k, RS(v)])),
      em30: R(j.em30).map(espacaRotulo), porDentro: (j.porDentro ?? []).map(RS), frases: limpaFrases(j.frases ?? []),
      // «Erro típico»: quando a tabela Errado/Certo/Por quê foi lida, os parágrafos depois da introdução são as próprias linhas dela, achatadas.
      erro: j.erro ? { ...j.erro, paragrafos: (j.erro.tabela?.linhas?.length ?? 0) >= 3 ? semTabelaColada(R(j.erro.paragrafos).slice(0, 1), j.erro.tabela) : R(j.erro.paragrafos) } : null,
      resumo: R(j.resumo),
      // O treino (4 degraus), a chave, o glossário e o retorno espaçado NÃO são publicados: ficam no livro e no curso.
      treino: { itens: j.pratica?.treino?.nItens ?? 0, glossario: j.pratica?.glossario?.total ?? 0 },
      palavras: j.stats?.palavrasPublicas ?? 0,
    };
    fs.writeFileSync(path.join(destino, id, `${slug}.json`), JSON.stringify(publico, null, 1) + '\n');
    lista.push({ idioma: id, slug, num: j.num, titulo, nivel: j.level, descricao, palavras: publico.palavras, frases: publico.frases.length });
    n++;
  }
}
// Slug único por idioma e sem colisão com as páginas de dúvida curadas (src/lib/duvidas.ts).
const vistos = new Set(); const duvidas = [...fs.readFileSync(path.join(raiz, 'src', 'lib', 'duvidas.ts'), 'utf8').matchAll(/idioma: '([a-z]{2})',[\s\S]*?slug: '([a-z0-9-]+)'/g)].map((m) => `${m[1]}/${m[2]}`);
for (const x of lista) { const k = `${x.idioma}/${x.slug}`; if (vistos.has(k)) throw new Error(`slug repetido ${k}`); if (duvidas.includes(k)) throw new Error(`slug colide com dúvida curada ${k}`); vistos.add(k); }
fs.writeFileSync(path.join(destino, 'indice.json'), JSON.stringify(lista, null, 1) + '\n');
for (const d of fs.readdirSync(destino)) { const q = path.join(destino, d); if (fs.statSync(q).isDirectory() && !fs.readdirSync(q).length) fs.rmdirSync(q); }
fs.writeFileSync(path.join(destino, 'excluidos.json'), JSON.stringify(excluidos, null, 1) + '\n');
console.log(`gramatica-paginas: ${n} capítulos em ${Object.keys(IDIOMA).length} idiomas → content/gramatica-paginas; excluídos (vazios no pacote): ${excluidos.map((e) => e.chave).join(', ') || 'nenhum'}`);
