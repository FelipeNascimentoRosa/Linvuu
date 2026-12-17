/** Roteiro da aula em ciclos curtos (modelo puro, sem DOM e sem Vite: roda em Node nos testes).
 *
 *  Pega a sessão como o conteúdo a entrega (`SessaoAula`, os JSON não mudam) e a reorganiza em etapas pequenas:
 *  abertura → escuta ativa → [até 2 passos de teoria → 2 a 4 exercícios]… → séries de 8 → produção → fechamento.
 *  Os exercícios continuam sendo os do bloco `exercicios` original, referidos pelo ÍNDICE original: é esse índice que a
 *  revisão espaçada (`registroBloco`) guarda, então reordenar a tela nunca invalida um registro antigo.
 *
 *  Princípios (estudados, não copiados): blocos pequenos; prática misturada à introdução em vez de empilhada no fim;
 *  dificuldade crescente dentro de cada ciclo; respiro entre séries longas. */
import type { Bloco, Exercicio, Palavra, SessaoAula } from '../aulas';

/** Aulas que já usam o roteiro novo. A Aula 1 (sessões 1–4) é a vitrine; o resto do curso segue o player clássico. */
export const AULAS_COM_CICLOS: readonly number[] = [1];
export const usaCiclos = (aula: number): boolean => AULAS_COM_CICLOS.includes(aula);

/** Exercícios por ciclo de teoria e tamanho das séries longas (dias de consolidação). */
export const POR_CICLO_MIN = 2;
export const POR_CICLO_MAX = 4;
/** Ciclo cujos exercícios estão ligados aos seus passos (`passo`): cabe tudo o que treina aqueles passos. */
export const POR_CICLO_MAX_LIGADO = 8;
export const TAMANHO_SERIE = 8;
/** Cartões de vocabulário por tela. */
export const CARTOES_POR_TELA = 8;

type Gramatica = Extract<Bloco, { tipo: 'gramatica' }>;

export type Etapa =
  | { tipo: 'abertura'; titulo: string; objetivo: string | null }
  | { tipo: 'escuta'; indiceBloco: number; itens: Palavra[]; de: number; n: number; primeiro: number; totalPalavras: number }
  | { tipo: 'bloco'; indiceBloco: number; bloco: Bloco }
  | { tipo: 'passo'; indiceBloco: number; gramatica: Gramatica; n: number; de: number; texto: string; contraste: string | null }
  | { tipo: 'apoio'; indiceBloco: number; gramatica: Gramatica }
  | { tipo: 'pratica'; indiceBloco: number; indices: number[]; rotulo: 'ciclo' | 'serie' | 'fala'; n: number; de: number }
  | { tipo: 'respiro'; depois: number; de: number }
  | { tipo: 'fala'; indiceBloco: number; bloco: Extract<Bloco, { tipo: 'producao' }> }
  | { tipo: 'fechamento'; tarefa: string | null };

/** Separa «PASSO 1: … PASSO 2: …» (também PASO e STEP). Sem marcas, devolve a explicação inteira como um passo só. */
export function dividirPassos(texto: string): { abertura: string; passos: string[] } {
  const partes = texto.split(/\s*(?:PASSO|PASO|STEP) \d+:\s*/);
  if (partes.length < 3) return { abertura: '', passos: [texto.trim()] };
  return { abertura: partes[0].trim(), passos: partes.slice(1).map((p) => p.trim()).filter(Boolean) };
}

/** Quanto mais alto, mais difícil: reconhecer < ouvir e escolher < completar < montar a frase < falar ou escrever livre. */
export const DIFICULDADE: Record<Exercicio['tipo'], number> = {
  'multiple-choice': 1, 'audio-recognition': 2, 'fill-gap': 3, 'sentence-ordering': 4, repeat: 5, producao: 5,
};
export const ehFala = (e: Exercicio): boolean => e.tipo === 'repeat' || e.tipo === 'producao';

/** Ordena os índices por dificuldade crescente; empate mantém a ordem do autor (sort estável). */
export function ordenarPorDificuldade(itens: readonly Exercicio[], indices: readonly number[]): number[] {
  return [...indices].sort((a, b) => DIFICULDADE[itens[a].tipo] - DIFICULDADE[itens[b].tipo] || a - b);
}

/** Parte `total` itens em `grupos` fatias contíguas e quase iguais (as primeiras ficam com o excedente). */
export function repartir(total: number, grupos: number): number[] {
  if (grupos <= 0) return [];
  const base = Math.floor(total / grupos), resto = total % grupos;
  return Array.from({ length: grupos }, (_, i) => base + (i < resto ? 1 : 0));
}

const aoVivo = (b: Bloco) => b.tipo === 'palavras' || b.tipo === 'dialogo' || b.tipo === 'alfabeto';

export function montarRoteiro(sessao: SessaoAula): Etapa[] {
  const blocos = sessao.blocos;
  const intro = blocos.find((b): b is Extract<Bloco, { tipo: 'intro' }> => b.tipo === 'intro');
  const revisao = blocos.find((b): b is Extract<Bloco, { tipo: 'revisao' }> => b.tipo === 'revisao');
  const idxEx = blocos.findIndex((b) => b.tipo === 'exercicios');
  const itens: Exercicio[] = idxEx >= 0 ? (blocos[idxEx] as Extract<Bloco, { tipo: 'exercicios' }>).itens : [];
  const todos = itens.map((_, i) => i);
  const corrigiveis = todos.filter((i) => !ehFala(itens[i]));

  // Corpo da aula: tudo menos o que o roteiro trata à parte. A primeira escuta sobe para antes da primeira gramática.
  let corpo = blocos.map((bloco, indice) => ({ bloco, indice }))
    .filter(({ bloco }) => !['intro', 'revisao', 'exercicios', 'producao'].includes(bloco.tipo));
  if (corpo.length && corpo[0].bloco.tipo === 'gramatica') {
    const k = corpo.findIndex((c) => aoVivo(c.bloco));
    if (k > 0) corpo = [corpo[k], ...corpo.slice(0, k), ...corpo.slice(k + 1)];
  }

  // Passos de teoria, na ordem em que aparecem.
  const gramaticas = corpo.filter((c) => c.bloco.tipo === 'gramatica');
  const totalPassos = gramaticas.reduce((n, c) => n + dividirPassos((c.bloco as Gramatica).explicacao).passos.length, 0);

  // Exercícios LIGADOS a um passo (campo opcional `passo`, 1…totalPassos): vão para o ciclo daquele passo, de qualquer tipo
  // (inclusive fala e produção, que treinam o passo logo depois dele). Sem nenhum `passo` válido, vale o fatiamento por ordem.
  const passoValido = (i: number): boolean => { const p = itens[i].passo; return Number.isInteger(p) && (p as number) >= 1 && (p as number) <= totalPassos; };
  const ligados = totalPassos > 0 ? todos.filter(passoValido) : [];
  const modoLigado = ligados.length > 0;
  const soLivres = (lista: number[]): number[] => (modoLigado ? lista.filter((i) => !passoValido(i)) : lista);
  const corrigiveisLivres = soLivres(corrigiveis);
  const falas = soLivres(todos.filter((i) => ehFala(itens[i])));

  // Quantos ciclos (teoria + prática): no máximo 2 passos por ciclo (ideal) e 2 a 4 exercícios cada, com o acervo de exercícios
  // que a aula já tem (os JSON não mudam). Aula com poucos exercícios agrupa mais passos por ciclo; o que sobrar vira série final.
  // Com exercícios ligados, são sempre 2 passos por ciclo e o ciclo leva os exercícios dos seus passos (completados até o mínimo).
  const ciclos = totalPassos > 0 ? (modoLigado ? Math.ceil(totalPassos / 2) : Math.max(1, Math.min(Math.ceil(totalPassos / 2), Math.floor(corrigiveis.length / POR_CICLO_MIN)))) : 0;
  const passosPorCiclo = ciclos ? repartir(totalPassos, ciclos) : [];
  const cicloDoPasso = (p: number): number => { let ate = 0; for (let c = 0; c < ciclos; c++) { ate += passosPorCiclo[c]; if (p <= ate) return c; } return ciclos - 1; };
  const porCiclo = ciclos ? Array.from({ length: ciclos }, () => Math.min(POR_CICLO_MAX, Math.max(POR_CICLO_MIN, Math.floor(corrigiveis.length / ciclos)))) : [];
  let usados = 0;
  const fatias: number[][] = [];
  for (let c = 0; c < ciclos; c++) {
    if (modoLigado) {
      const meus = ligados.filter((i) => cicloDoPasso(itens[i].passo as number) === c);
      const extra = corrigiveisLivres.slice(usados, usados + Math.max(0, POR_CICLO_MIN - meus.length));
      usados += extra.length;
      fatias.push(ordenarPorDificuldade(itens, [...meus, ...extra]));
    } else {
      const q = Math.min(porCiclo[c], corrigiveisLivres.length - usados);
      fatias.push(ordenarPorDificuldade(itens, corrigiveisLivres.slice(usados, usados + q)));
      usados += q;
    }
  }
  const sobra = corrigiveisLivres.slice(usados);

  const etapas: Etapa[] = [{ tipo: 'abertura', titulo: sessao.titulo, objetivo: intro?.texto ?? null }];

  let cicloAtual = 0, passosNoCiclo = 0;
  const fecharCiclo = () => {
    if (cicloAtual < ciclos && passosNoCiclo >= passosPorCiclo[cicloAtual]) {
      if (fatias[cicloAtual].length) etapas.push({ tipo: 'pratica', indiceBloco: idxEx, indices: fatias[cicloAtual], rotulo: 'ciclo', n: cicloAtual + 1, de: ciclos });
      cicloAtual++; passosNoCiclo = 0;
    }
  };

  for (const { bloco, indice } of corpo) {
    if (bloco.tipo === 'palavras') {
      // Sem repetição, na mesma ordem de `palavrasComoExercicios`: a posição aqui é o índice do item na revisão.
      const vistos = new Set<string>();
      const unicas = bloco.itens.filter((p) => !vistos.has(p.ru) && !!vistos.add(p.ru));
      const grupos = Math.max(1, Math.ceil(unicas.length / CARTOES_POR_TELA));
      const tamanhos = repartir(unicas.length, grupos);
      let ini = 0;
      tamanhos.forEach((q, g) => { etapas.push({ tipo: 'escuta', indiceBloco: indice, itens: unicas.slice(ini, ini + q), de: grupos, n: g + 1, primeiro: ini, totalPalavras: unicas.length }); ini += q; });
    } else if (bloco.tipo === 'gramatica') {
      const { abertura, passos } = dividirPassos(bloco.explicacao);
      passos.forEach((texto, k) => {
        etapas.push({ tipo: 'passo', indiceBloco: indice, gramatica: bloco, n: k + 1, de: passos.length, texto: k === 0 && abertura ? `${abertura} ${texto}` : texto, contraste: k === 0 ? bloco.comparacao ?? null : null });
        passosNoCiclo++;
        if (k === passos.length - 1 && (bloco.exemplos?.length || bloco.tabela?.length || bloco.tabelas?.length || bloco.erros?.length)) {
          etapas.push({ tipo: 'apoio', indiceBloco: indice, gramatica: bloco });
        }
        fecharCiclo();
      });
    } else {
      etapas.push({ tipo: 'bloco', indiceBloco: indice, bloco });
    }
  }

  // Série final (o que não coube nos ciclos). Consolidação sem teoria cai aqui inteira, em séries de 8 com respiro.
  if (sobra.length) {
    const series = Math.ceil(sobra.length / TAMANHO_SERIE);
    const tamanhos = repartir(sobra.length, series);
    let ini = 0;
    tamanhos.forEach((q, s) => {
      if (s > 0) etapas.push({ tipo: 'respiro', depois: s, de: series });
      etapas.push({ tipo: 'pratica', indiceBloco: idxEx, indices: ordenarPorDificuldade(itens, sobra.slice(ini, ini + q)), rotulo: 'serie', n: s + 1, de: series });
      ini += q;
    });
  }
  if (falas.length) etapas.push({ tipo: 'pratica', indiceBloco: idxEx, indices: falas, rotulo: 'fala', n: 1, de: 1 });
  const producao = blocos.map((bloco, indice) => ({ bloco, indice })).find((c) => c.bloco.tipo === 'producao');
  if (producao) etapas.push({ tipo: 'fala', indiceBloco: producao.indice, bloco: producao.bloco as Extract<Bloco, { tipo: 'producao' }> });
  etapas.push({ tipo: 'fechamento', tarefa: revisao?.enunciado ?? null });
  return etapas;
}

/** Exercícios cobertos pelo roteiro: todo índice do bloco original aparece exatamente uma vez (invariante testada). */
export function indicesCobertos(etapas: readonly Etapa[]): number[] {
  return etapas.flatMap((e) => (e.tipo === 'pratica' ? e.indices : []));
}

/** Objetivo curto para a abertura: as primeiras frases até ~`max` caracteres; o que sobrar volta como `resto` (a apresentação completa não se perde). */
export function objetivoCurto(texto: string, max = 220): { curto: string; resto: string } {
  const frases = texto.trim().split(/(?<=[.!?])\s+/);
  let curto = '';
  let i = 0;
  for (; i < frases.length; i++) {
    const prox = curto ? `${curto} ${frases[i]}` : frases[i];
    if (curto && prox.length > max) break;
    curto = prox;
  }
  return { curto, resto: frases.slice(i).join(' ') };
}


/** Lote 08: deriva o ponto de retorno da primeira atividade pendente sem perder prática livre. */
export function primeiraEtapaPendente(
  roteiro: Etapa[],
  resultados: { ex: Record<number, boolean>; voc: Record<number, boolean> },
  aberturaOk: boolean,
): number {
  for (let i = 0; i < roteiro.length; i++) {
    const e = roteiro[i];
    if (e.tipo === 'abertura' && !aberturaOk) return i;
    if (e.tipo === 'pratica' && !e.indices.every((idx) => typeof resultados.ex[idx] === 'boolean')) return i;
    if (e.tipo === 'escuta' && e.itens.some((_, k) => typeof resultados.voc[e.primeiro + k] !== 'boolean')) return i;
  }
  return Math.max(0, roteiro.length - 1);
}
