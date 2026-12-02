// Divide cada sessão de uma aula em partes pequenas e revisáveis (1.1 escuta, 1.2 teoria e prática, 1.3 produção,
// 1.4 fechamento) e junta as partes de volta, byte a byte. Nunca muda o schema servido.
//
//   node scripts/compor-aulas.mjs <curso>          [--aulas=1-2] [--separar] [--forcar] [--check]
//   node scripts/compor-aulas.mjs <curso>/en       idem, para os cursos CURADOS em inglês (ru/en, fr/en, it/en)
//
//   <curso>     fonte: content/idiomas/<curso>/aulas/aula-NNN.json   partes: .../aulas/partes/aula-NNN/
//   <curso>/en  fonte: content/idiomas/<curso>/en/dia-NNN.json       partes: .../en/partes/dia-NNN/
//               (aula N = dias 4N-3..4N; cada dia é uma sessão)
//
//   sem flag    compõe: partes → arquivo-fonte (reescreve o arquivo, idêntico ao atual se ninguém editou as partes)
//   --separar   fonte → partes (recusa sobrescrever partes existentes sem --forcar, para não perder edição)
//   --check     não escreve nada: falha se compor(partes) ≠ arquivo-fonte em disco
//   --aulas=A-B intervalo de aulas (padrão 1-2, o escopo das aulas grátis)
//
// Arquivos de uma pasta de partes:
//   00-cabecalho.json   {formato:{eol}, base: <a aula/dia inteiro, com blocos:"@partes" em cada sessão>}
//   <dia>.<n>-<nome>.json  {sessaoIdx, parte, nome, blocos:[...]}   (dia = número global da sessão = nº do dia)
// Compor só concatena os blocos das partes, em ordem (sessaoIdx, parte): reordenar ou mover blocos entre partes é livre.
import fs from 'node:fs';
import path from 'node:path';

export const PARTES = ['escuta', 'teoria-e-pratica', 'producao', 'fechamento'];
export const MARCA = '@partes';
const raiz = path.resolve(import.meta.dirname, '..');
const pad = (n) => String(n).padStart(3, '0');

/** Fim de linha do arquivo (ou erro): garante que o texto reproduz byte a byte com JSON.stringify(_, null, 2). */
function detectarEol(texto, rotulo) {
  const obj = JSON.parse(texto);
  for (const eol of ['\n', '']) if (JSON.stringify(obj, null, 2) + eol === texto) return { obj, eol };
  throw new Error(`${rotulo}: formatação fora do padrão (2 espaços, LF, sem espaços sobrando); não dá para reproduzir byte a byte`);
}

/** Corta uma lista de blocos em 4 fatias contíguas. A concatenação das fatias é sempre a lista original. */
export function fatiar(blocos) {
  const n = blocos.length;
  let iEx = blocos.findIndex((b) => b.tipo === 'exercicios');
  if (iEx < 0) iEx = n;
  let iFim = n;
  while (iFim > 0 && blocos[iFim - 1].tipo === 'revisao') iFim--;
  if (iFim < iEx) iFim = n; // revisão só no começo/meio: não há fechamento
  let iGr = blocos.findIndex((b) => b.tipo === 'gramatica');
  if (iGr < 0 || iGr >= iEx) iGr = iEx;
  // vocabulário excedente: o segundo bloco `palavras` abre a parte 1.2 (dividir, nunca cortar)
  const iPal2 = blocos.findIndex((b, i) => b.tipo === 'palavras' && blocos.slice(0, i).some((x) => x.tipo === 'palavras'));
  if (iPal2 >= 0 && iPal2 < iGr) iGr = iPal2;
  return [blocos.slice(0, iGr), blocos.slice(iGr, iEx), blocos.slice(iEx, iFim), blocos.slice(iFim)];
}

/** Itera as sessões de um objeto aula (sessoes[]) ou dia (sessao). */
function sessoesDe(obj) {
  if (Array.isArray(obj.sessoes)) return obj.sessoes;
  if (obj.sessao && typeof obj.sessao === 'object' && 'blocos' in obj.sessao) return [obj.sessao];
  throw new Error('objeto sem sessoes[] nem sessao.blocos');
}

/**
 * Separa o texto de um arquivo-fonte em arquivos de partes (nome → texto).
 * `primeiroDia` = número global da primeira sessão do arquivo (aula N → 4(N-1)+1; dia NNN → NNN).
 */
export function separar(texto, primeiroDia, rotulo = 'arquivo') {
  const { obj, eol } = detectarEol(texto, rotulo);
  const base = JSON.parse(texto);
  const arquivos = {};
  sessoesDe(obj).forEach((s, idx) => {
    const dia = primeiroDia + idx;
    fatiar(s.blocos).forEach((blocos, k) => {
      if (!blocos.length) return;
      arquivos[`${dia}.${k + 1}-${PARTES[k]}.json`] = JSON.stringify({ sessaoIdx: idx, parte: `${dia}.${k + 1}`, nome: PARTES[k], blocos }, null, 2) + '\n';
    });
  });
  sessoesDe(base).forEach((s) => { s.blocos = MARCA; });
  arquivos['00-cabecalho.json'] = JSON.stringify({ formato: { eol }, base }, null, 2) + '\n';
  return arquivos;
}

/** Compõe o texto do arquivo-fonte a partir dos arquivos de partes (nome → texto). */
export function compor(arquivos, rotulo = 'partes') {
  if (!('00-cabecalho.json' in arquivos)) throw new Error(`${rotulo}: falta 00-cabecalho.json`);
  const { formato, base } = JSON.parse(arquivos['00-cabecalho.json']);
  const sessoes = sessoesDe(base);
  const porSessao = sessoes.map(() => []);
  const partes = Object.entries(arquivos).filter(([n]) => n !== '00-cabecalho.json').map(([n, t]) => ({ n, ...JSON.parse(t) }));
  const ordem = (p) => { const [d, k] = p.parte.split('.').map(Number); return [p.sessaoIdx, d, k]; };
  partes.sort((a, b) => { const x = ordem(a); const y = ordem(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
  for (const p of partes) {
    if (!Number.isInteger(p.sessaoIdx) || !porSessao[p.sessaoIdx]) throw new Error(`${rotulo}/${p.n}: sessaoIdx inválido`);
    if (!Array.isArray(p.blocos)) throw new Error(`${rotulo}/${p.n}: blocos não é lista`);
    porSessao[p.sessaoIdx].push(...p.blocos);
  }
  sessoes.forEach((s, i) => { if (s.blocos !== MARCA) throw new Error(`${rotulo}: cabeçalho sem marcador na sessão ${i}`); s.blocos = porSessao[i]; });
  return JSON.stringify(base, null, 2) + formato.eol;
}

// ---------- disco ----------
export function alvoDe(curso) {
  const curado = curso.endsWith('/en');
  const id = curado ? curso.slice(0, -3) : curso;
  const dirBase = curado ? path.join(raiz, 'content', 'idiomas', id, 'en') : path.join(raiz, 'content', 'idiomas', id, 'aulas');
  const prefixo = curado ? 'dia' : 'aula';
  return {
    curado,
    dirBase,
    dirPartes: path.join(dirBase, 'partes'),
    // unidades (arquivo-fonte) que compõem a aula N
    unidades: (n) => (curado ? [0, 1, 2, 3].map((i) => 4 * (n - 1) + i + 1) : [n]),
    fonte: (u) => path.join(dirBase, `${prefixo}-${pad(u)}.json`),
    pasta: (u) => path.join(dirBase, 'partes', `${prefixo}-${pad(u)}`),
    primeiroDia: (u) => (curado ? u : 4 * (u - 1) + 1),
  };
}

export function lerPasta(dir) {
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) out[f] = fs.readFileSync(path.join(dir, f), 'utf8');
  return out;
}

function intervalo(arg) {
  const m = /^(\d+)(?:-(\d+))?$/.exec(arg ?? '1-2');
  if (!m) throw new Error(`--aulas inválido: ${arg}`);
  const a = Number(m[1]); const b = Number(m[2] ?? m[1]);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

function main() {
  const args = process.argv.slice(2);
  const curso = args.find((a) => !a.startsWith('--'));
  if (!curso) { console.error('uso: node scripts/compor-aulas.mjs <curso|curso/en> [--aulas=1-2] [--separar] [--forcar] [--check]'); process.exit(2); }
  const flag = (n) => args.includes(`--${n}`);
  const aulas = intervalo((args.find((a) => a.startsWith('--aulas=')) ?? '').slice(8) || undefined);
  const alvo = alvoDe(curso);
  let erros = 0;
  for (const n of aulas) for (const u of alvo.unidades(n)) {
    const fonte = alvo.fonte(u); const pasta = alvo.pasta(u);
    const nome = path.relative(raiz, fonte).split(path.sep).join('/');
    if (flag('separar')) {
      if (fs.existsSync(pasta) && !flag('forcar')) { console.error(`${nome}: partes já existem (use --forcar para recriar; edição manual das partes seria perdida)`); erros++; continue; }
      const arquivos = separar(fs.readFileSync(fonte, 'utf8'), alvo.primeiroDia(u), nome);
      fs.rmSync(pasta, { recursive: true, force: true });
      fs.mkdirSync(pasta, { recursive: true });
      for (const [f, t] of Object.entries(arquivos)) fs.writeFileSync(path.join(pasta, f), t);
      console.log(`separar ${nome}: ${Object.keys(arquivos).length - 1} partes`);
    } else {
      if (!fs.existsSync(pasta)) { console.error(`${nome}: sem partes em ${path.relative(raiz, pasta)} (rode --separar)`); erros++; continue; }
      const texto = compor(lerPasta(pasta), nome);
      if (flag('check')) {
        if (texto !== fs.readFileSync(fonte, 'utf8')) { console.error(`${nome}: partes e arquivo-fonte divergem (rode compor-aulas sem --check, ou separe de novo)`); erros++; } else console.log(`ok ${nome}`);
      } else {
        const igual = fs.existsSync(fonte) && fs.readFileSync(fonte, 'utf8') === texto;
        if (!igual) fs.writeFileSync(fonte, texto);
        console.log(`${igual ? 'sem mudança' : 'compôs'} ${nome}`);
      }
    }
  }
  process.exit(erros ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
