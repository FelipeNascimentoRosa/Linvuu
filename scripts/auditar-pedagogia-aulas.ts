// Auditor pedagógico determinístico: mede TODOS os `dia-*.json` publicados (.com.br e .com) contra a régua de qualidade.
// Só lê arquivos; não altera nada. Mesma entrada, mesma saída (sem rede, sem modelo de linguagem, sem aleatoriedade).
//
//   node --import tsx scripts/auditar-pedagogia-aulas.ts                 resumo por curso + 20 piores (dias 1–5 primeiro)
//   node --import tsx scripts/auditar-pedagogia-aulas.ts --dias=1-5      só os dias 1 a 5 de cada curso
//   node --import tsx scripts/auditar-pedagogia-aulas.ts --json=saida.json   grava o relatório completo (todas as aulas)
//   node --import tsx scripts/auditar-pedagogia-aulas.ts --detalhe=ru/en:3   achados de uma aula
//   node --import tsx scripts/auditar-pedagogia-aulas.ts --falhar        exit 1 se algum dia auditado reprovar
//
// Régua. Cada achado tem gravidade:
//   CRÍTICO  0 exercícios corrigíveis · mais passos de teoria do que exercícios corrigíveis
//   REPROVA  passo/explicação > 900 caracteres (parede de texto) · menos de 10 exercícios corrigíveis · menos de 2 exercícios
//            corrigíveis por bloco de gramática · vocabulário sem tradução · áudio sem MP3 · exercício sem gabarito ·
//            `producao`/`repeat` sem resposta-modelo
//   ALERTA   não reprova: passo fora de 350–750 caracteres (ideal) · vocabulário fora de 8–15 (sem vocabulário em dia
//            que ensina, ou > 20) · bloco `revisao` vazio/genérico
// Aula REPROVADA = tem ao menos um achado CRÍTICO ou REPROVA. ALERTA entra na tabela, mas não reprova.
// Exercício «corrigível» = o que a máquina corrige (tudo, menos `repeat` e `producao`, que são autoavaliados).
import fs from 'node:fs';
import path from 'node:path';
import type { Bloco, Exercicio } from '../src/lib/aulas';

/** Separa «PASSO 1: … PASSO 2: …» (também PASO e STEP), como o player. Sem marcas, a explicação inteira é um passo só. */
export function dividirPassos(texto: string): { abertura: string; passos: string[] } {
  const partes = texto.split(/\s*(?:PASSO|PASO|STEP) \d+:\s*/);
  if (partes.length < 3) return { abertura: '', passos: [texto.trim()] };
  return { abertura: partes[0].trim(), passos: partes.slice(1).map((p) => p.trim()).filter(Boolean) };
}

/** Hash FNV-1a (8 hex) do texto NFC sem acento tônico: o nome do MP3. Igual a src/lib/audio.ts e scripts/aulas.mjs. */
export const hashTexto = (t: string): string => {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(t.normalize('NFC').replaceAll('́', '').trim())) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
};

/** Texto lido por cada botão de áudio da sessão, no mesmo critério de src/components/Sessao.tsx. */
export function textosDeAudio(sessao: { blocos: Bloco[] }): { origem: string; texto: string }[] {
  const out: { origem: string; texto: string }[] = [];
  const add = (origem: string, t: unknown) => { if (typeof t === 'string' && t.trim()) out.push({ origem, texto: t }); };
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

const raiz = path.resolve(import.meta.dirname, '..');
const dirIdiomas = path.join(raiz, 'content', 'idiomas');

export type Gravidade = 'CRÍTICO' | 'REPROVA' | 'ALERTA';
export interface Achado { gravidade: Gravidade; regra: string; detalhe: string }
export interface Aula {
  curso: string; dia: number; arquivo: string; titulo: string;
  passos: number; blocosGramatica: number; maiorPasso: number; passosCurtos: number; passosLongos: number; paredes: number;
  corrigiveis: number; fala: number; vocabulario: number; botoesAudio: number; audioSemMp3: number;
  achados: Achado[]; reprovada: boolean; pontos: number;
}

export const LIMITES = { ideal: [350, 750] as const, parede: 900, minExercicios: 10, porBloco: 2, vocabIdeal: [8, 15] as const, vocabMax: 20 };
const PESO: Record<Gravidade, number> = { CRÍTICO: 100, REPROVA: 10, ALERTA: 1 };

const lerLista = (f: string) => (fs.existsSync(f) ? new Set<string>(JSON.parse(fs.readFileSync(f, 'utf8'))) : new Set<string>());
const caches = new Map<string, { v1: Set<string>; v2: Set<string>; pago: Set<string> }>();
const manifesto = fs.existsSync(path.join(dirIdiomas, '..', 'audio-privado-manifesto.json')) ? JSON.parse(fs.readFileSync(path.join(dirIdiomas, '..', 'audio-privado-manifesto.json'), 'utf8')).idiomas as Record<string, string[]> : {};
function inventario(idioma: string) {
  if (!caches.has(idioma)) caches.set(idioma, { v1: lerLista(path.join(raiz, 'public/audio', idioma, 'index.json')), v2: lerLista(path.join(raiz, 'public/audio/v2', idioma, 'index.json')), pago: new Set(manifesto[idioma] ?? []) });
  return caches.get(idioma)!;
}
/** O MP3 existe no disco (público) ou consta do inventário validado do áudio pago. */
function temMp3(idioma: string, h: string): boolean {
  const i = inventario(idioma);
  if (i.v2.has(h) && fs.existsSync(path.join(raiz, 'public/audio/v2', idioma, `${h}.mp3`))) return true;
  if (i.v1.has(h) && fs.existsSync(path.join(raiz, 'public/audio', idioma, `${h}.mp3`))) return true;
  return i.pago.has(h);
}

const ehFala = (e: Exercicio) => e.tipo === 'repeat' || e.tipo === 'producao';
const vazio = (s: unknown) => typeof s !== 'string' || !s.trim();

export function auditarSessao(curso: string, dia: number, arquivo: string, j: { titulo?: string; sessao?: { blocos?: Bloco[] } }): Aula {
  const idiomaAudio = curso.split('/')[0];
  const blocos: Bloco[] = j.sessao?.blocos ?? [];
  const achados: Achado[] = [];
  const add = (gravidade: Gravidade, regra: string, detalhe: string) => achados.push({ gravidade, regra, detalhe });

  // 1. densidade da teoria: cada passo STEP (ou a explicação inteira, se não houver marcas)
  const gram = blocos.filter((b): b is Extract<Bloco, { tipo: 'gramatica' }> => b.tipo === 'gramatica');
  const tamanhos: { n: number; bloco: string }[] = [];
  for (const g of gram) for (const p of dividirPassos(g.explicacao ?? '').passos) tamanhos.push({ n: p.length, bloco: g.titulo });
  const paredes = tamanhos.filter((t) => t.n > LIMITES.parede);
  const longos = tamanhos.filter((t) => t.n > LIMITES.ideal[1] && t.n <= LIMITES.parede);
  const curtos = tamanhos.filter((t) => t.n < LIMITES.ideal[0]);
  for (const t of paredes) add('REPROVA', 'parede-de-texto', `passo de ${t.n} caracteres (limite ${LIMITES.parede}) em «${t.bloco.slice(0, 50)}»`);
  if (longos.length) add('ALERTA', 'passo-longo', `${longos.length} passo(s) entre ${LIMITES.ideal[1]} e ${LIMITES.parede} caracteres`);
  if (curtos.length > 0 && curtos.length === tamanhos.length) add('ALERTA', 'passos-curtos', `todos os ${curtos.length} passos têm menos de ${LIMITES.ideal[0]} caracteres (ideal ${LIMITES.ideal.join('–')})`);

  // 2. teoria × prática
  const exercicios = blocos.flatMap((b) => (b.tipo === 'exercicios' ? b.itens : []));
  const corrigiveis = exercicios.filter((e) => !ehFala(e));
  const fala = exercicios.filter(ehFala);
  const passos = tamanhos.length;
  if (corrigiveis.length === 0) add('CRÍTICO', 'sem-exercicios', 'nenhum exercício corrigível');
  else if (passos > corrigiveis.length) add('CRÍTICO', 'mais-teoria-que-pratica', `${passos} passos de teoria para ${corrigiveis.length} exercícios corrigíveis`);
  if (corrigiveis.length > 0 && corrigiveis.length < LIMITES.minExercicios) add('REPROVA', 'poucos-exercicios', `${corrigiveis.length} exercícios corrigíveis (mínimo ${LIMITES.minExercicios})`);
  if (gram.length && corrigiveis.length < LIMITES.porBloco * gram.length) add('REPROVA', 'exercicios-por-bloco', `${corrigiveis.length} exercícios para ${gram.length} bloco(s) de gramática (mínimo ${LIMITES.porBloco} por bloco)`);

  // 3. vocabulário
  const palavras = blocos.flatMap((b) => (b.tipo === 'palavras' ? b.itens : []));
  const unicas = [...new Map(palavras.map((p) => [p.ru, p])).values()];
  const semTraducao = unicas.filter((p) => vazio(p.pt));
  if (semTraducao.length) add('REPROVA', 'vocabulario-sem-traducao', `${semTraducao.length} palavra(s) sem tradução: ${semTraducao.slice(0, 3).map((p) => p.ru).join(', ')}`);
  const consolidacao = blocos.length > 0 && blocos.every((b) => ['exercicios', 'producao', 'revisao', 'intro'].includes(b.tipo));
  if (unicas.length === 0 && !consolidacao) add('ALERTA', 'sem-vocabulario', 'a aula não tem lista de vocabulário');
  else if (unicas.length > LIMITES.vocabMax) add('ALERTA', 'vocabulario-em-excesso', `${unicas.length} palavras (ideal ${LIMITES.vocabIdeal.join('–')}, máximo ${LIMITES.vocabMax})`);
  else if (unicas.length > 0 && (unicas.length < LIMITES.vocabIdeal[0] || unicas.length > LIMITES.vocabIdeal[1])) add('ALERTA', 'vocabulario-fora-do-ideal', `${unicas.length} palavras (ideal ${LIMITES.vocabIdeal.join('–')})`);

  // 4. áudio: cada botão que o player renderiza precisa de MP3 (disco ou inventário validado)
  const botoes: { origem: string; texto: string }[] = textosDeAudio({ blocos });
  const semMp3 = new Map<string, string>();
  for (const b of botoes) { const h = hashTexto(b.texto); if (!temMp3(idiomaAudio, h)) semMp3.set(h, b.texto); }
  if (semMp3.size) add('REPROVA', 'audio-sem-mp3', `${semMp3.size} texto(s) de áudio sem MP3: ${[...semMp3.values()].slice(0, 3).map((t) => `«${t.slice(0, 30)}»`).join(', ')}`);

  // 5. blocos rasos ou quebrados
  const semGabarito = corrigiveis.filter((e) => {
    if (e.tipo === 'sentence-ordering') return vazio(e.gabarito);
    if (e.opcoes && e.opcoes.length) return vazio(e.gabarito) || !e.opcoes.includes(e.gabarito as string);
    return vazio(e.respostaEsperada);
  });
  if (semGabarito.length) add('REPROVA', 'exercicio-sem-gabarito', `${semGabarito.length} exercício(s) sem gabarito válido: ${semGabarito.slice(0, 3).map((e) => e.id).join(', ')}`);
  const falaSemModelo = fala.filter((e) => vazio(e.respostaEsperada));
  if (falaSemModelo.length) add('REPROVA', 'fala-sem-resposta-modelo', `${falaSemModelo.length} exercício(s) repeat/producao sem resposta-modelo: ${falaSemModelo.slice(0, 3).map((e) => e.id).join(', ')}`);
  for (const b of blocos) {
    if (b.tipo === 'producao' && vazio(b.exemplo)) add('REPROVA', 'producao-sem-resposta-modelo', 'bloco `producao` sem `exemplo` (resposta-modelo)');
    if (b.tipo === 'revisao') {
      const t = (b.enunciado ?? '').trim();
      if (t.length < 40 || !/[«"“0-9]/.test(t)) add('ALERTA', 'revisao-generica', `bloco de revisão de ${t.length} caracteres${t.length < 40 ? ' (curto demais)' : ' sem exemplo concreto (nenhuma «frase» ou número)'}`);
    }
  }

  const pontos = achados.reduce((n, a) => n + PESO[a.gravidade], 0);
  return {
    curso, dia, arquivo, titulo: j.titulo ?? '', passos, blocosGramatica: gram.length,
    maiorPasso: tamanhos.reduce((m, t) => Math.max(m, t.n), 0), passosCurtos: curtos.length, passosLongos: longos.length, paredes: paredes.length,
    corrigiveis: corrigiveis.length, fala: fala.length, vocabulario: unicas.length, botoesAudio: botoes.length, audioSemMp3: semMp3.size,
    achados, reprovada: achados.some((a) => a.gravidade !== 'ALERTA'), pontos,
  };
}

/** Pastas de curso publicadas: as 7 com explicação em português/curso base e as 5 com explicação em inglês (<curso>/en). */
export function cursosPublicados(): string[] {
  const out: string[] = [];
  for (const c of fs.readdirSync(dirIdiomas).sort()) {
    const p = path.join(dirIdiomas, c);
    if (!fs.statSync(p).isDirectory()) continue;
    if (fs.readdirSync(p).some((f) => /^dia-\d+\.json$/.test(f))) out.push(c);
    if (fs.existsSync(path.join(p, 'en')) && fs.readdirSync(path.join(p, 'en')).some((f) => /^dia-\d+\.json$/.test(f))) out.push(`${c}/en`);
  }
  return out;
}

export function auditarTudo(filtroDias?: [number, number]): Aula[] {
  const out: Aula[] = [];
  for (const curso of cursosPublicados()) {
    const dir = path.join(dirIdiomas, curso);
    for (const f of fs.readdirSync(dir).filter((x) => /^dia-\d+\.json$/.test(x)).sort()) {
      const dia = Number(/\d+/.exec(f)![0]);
      if (filtroDias && (dia < filtroDias[0] || dia > filtroDias[1])) continue;
      out.push(auditarSessao(curso, dia, path.relative(raiz, path.join(dir, f)).replaceAll('\\', '/'), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
    }
  }
  return out;
}

export function resumoPorCurso(aulas: Aula[]) {
  const por = new Map<string, Aula[]>();
  for (const a of aulas) por.set(a.curso, [...(por.get(a.curso) ?? []), a]);
  return [...por].map(([curso, l]) => ({
    curso, aulas: l.length, passaram: l.filter((a) => !a.reprovada).length, reprovaram: l.filter((a) => a.reprovada).length,
    criticas: l.filter((a) => a.achados.some((x) => x.gravidade === 'CRÍTICO')).length, comAlerta: l.filter((a) => a.achados.some((x) => x.gravidade === 'ALERTA')).length,
  }));
}

/** Piores primeiro; empate resolve pelos dias de entrada (1–5) e depois pelo curso/dia, para a ordem ser estável. */
export function piores(aulas: Aula[], n = 20): Aula[] {
  return [...aulas].filter((a) => a.reprovada)
    .sort((a, b) => b.pontos - a.pontos || Number(b.dia <= 5) - Number(a.dia <= 5) || a.curso.localeCompare(b.curso) || a.dia - b.dia)
    .slice(0, n);
}

const pad = (s: string | number, n: number) => String(s).padEnd(n);
const padL = (s: string | number, n: number) => String(s).padStart(n);

export function tabelaResumo(aulas: Aula[], titulo: string): string {
  const linhas = resumoPorCurso(aulas);
  const tot = linhas.reduce((t, l) => ({ aulas: t.aulas + l.aulas, passaram: t.passaram + l.passaram, reprovaram: t.reprovaram + l.reprovaram, criticas: t.criticas + l.criticas, comAlerta: t.comAlerta + l.comAlerta }), { aulas: 0, passaram: 0, reprovaram: 0, criticas: 0, comAlerta: 0 });
  const cab = `${pad('curso', 8)} ${padL('aulas', 6)} ${padL('passaram', 9)} ${padL('reprovaram', 11)} ${padL('críticas', 9)} ${padL('c/ alerta', 10)}`;
  return [titulo, cab, '-'.repeat(cab.length), ...linhas.map((l) => `${pad(l.curso, 8)} ${padL(l.aulas, 6)} ${padL(l.passaram, 9)} ${padL(l.reprovaram, 11)} ${padL(l.criticas, 9)} ${padL(l.comAlerta, 10)}`), '-'.repeat(cab.length), `${pad('TOTAL', 8)} ${padL(tot.aulas, 6)} ${padL(tot.passaram, 9)} ${padL(tot.reprovaram, 11)} ${padL(tot.criticas, 9)} ${padL(tot.comAlerta, 10)}`].join('\n');
}

export function tabelaPiores(aulas: Aula[]): string {
  const l = piores(aulas, 20);
  return ['Top 20 piores aulas (pontos: CRÍTICO 100, REPROVA 10, ALERTA 1)', `${padL('#', 2)} ${pad('aula', 12)} ${padL('pts', 4)} ${padL('passos', 6)} ${padL('exerc.', 6)} ${padL('vocab', 5)}  principais achados`,
    ...l.map((a, i) => `${padL(i + 1, 2)} ${pad(`${a.curso} d${a.dia}`, 12)} ${padL(a.pontos, 4)} ${padL(a.passos, 6)} ${padL(a.corrigiveis, 6)} ${padL(a.vocabulario, 5)}  ${[...new Set(a.achados.filter((x) => x.gravidade !== 'ALERTA').map((x) => x.regra))].slice(0, 3).join(', ')}`)].join('\n');
}

// ---- linha de comando ----
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]).replaceAll('\\', '/'))) {
  const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
  const faixa = arg('dias')?.split('-').map(Number);
  const filtro = faixa && faixa.length === 2 ? ([faixa[0], faixa[1]] as [number, number]) : undefined;
  const todas = auditarTudo();
  const alvo = filtro ? todas.filter((a) => a.dia >= filtro[0] && a.dia <= filtro[1]) : todas;
  const det = arg('detalhe');
  if (det) {
    const [c, d] = det.split(':');
    const a = todas.find((x) => x.curso === c && x.dia === Number(d));
    console.log(a ? JSON.stringify(a, null, 1) : 'aula não encontrada');
  } else {
    console.log(tabelaResumo(alvo, filtro ? `Dias ${filtro[0]}–${filtro[1]} de cada curso` : 'Todos os dias de todos os cursos publicados'));
    if (!filtro) console.log(`\n${tabelaResumo(todas.filter((a) => a.dia <= 5), 'Só os dias 1–5 (aulas de entrada e retenção inicial)')}`);
    console.log(`\n${tabelaPiores(filtro ? alvo : todas)}`);
  }
  const json = arg('json');
  if (json) fs.writeFileSync(json, JSON.stringify({ limites: LIMITES, resumo: resumoPorCurso(todas), aulas: todas }, null, 1));
  if (process.argv.includes('--falhar') && alvo.some((a) => a.reprovada)) process.exit(1);
}
