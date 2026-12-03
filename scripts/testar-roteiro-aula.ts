// Roteiro da aula em ciclos: invariantes do conteúdo REAL da Aula 1 (sessões 1–4, todos os cursos publicados nos dois domínios)
// e o contrato do registro espaçado (bloco perfeito, fala autoavaliada, vocabulário). Sem navegador nem rede.
// Rodar: node --import tsx scripts/testar-roteiro-aula.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Bloco, Exercicio, SessaoAula } from '../src/lib/aulas';
import { DIFICULDADE, POR_CICLO_MAX, POR_CICLO_MAX_LIGADO, TAMANHO_SERIE, CARTOES_POR_TELA, dividirPassos, indicesCobertos, montarRoteiro, objetivoCurto, repartir, usaCiclos, type Etapa } from '../src/lib/aula/roteiro';
import { itensRevisaveis, palavrasComoExercicios } from '../src/lib/aula/itensRevisaveis';
import { registroDaPratica } from '../src/lib/revisaoWeb/pratica';
import { revisaoCompativel } from '../src/lib/revisao/revisaoModelo';
import { validarRegistroBloco } from '../src/lib/revisao/registroBloco';
import { assinaturaExercicios } from '../src/lib/revisao/estudoModelo';

let n = 0;
const ok = (nome: string) => console.log(`  ✓ ${++n}. ${nome}`);
const raiz = path.resolve(import.meta.dirname, '..', 'content', 'idiomas');
const CURSOS = ['br', 'de', 'en', 'es', 'fr', 'it', 'ru'];

const sessoes: { id: string; dia: number; sessao: SessaoAula }[] = [];
for (const c of CURSOS) for (const pasta of [c, `${c}/en`]) for (let d = 1; d <= 4; d++) {
  const f = path.join(raiz, pasta, `dia-00${d}.json`);
  if (!fs.existsSync(f)) continue;
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (j.sessao?.blocos) sessoes.push({ id: pasta, dia: d, sessao: j.sessao as SessaoAula });
}
assert.ok(sessoes.length >= 40, `esperava as sessões 1–4 de todos os cursos, achei ${sessoes.length}`);

// 1. Aula 1 usa o roteiro; as demais seguem o clássico
assert.ok(usaCiclos(1)); assert.ok(!usaCiclos(2)); assert.ok(!usaCiclos(9));
ok('só a Aula 1 usa o roteiro em ciclos');

// 2. funções puras
assert.deepEqual(dividirPassos('Intro. STEP 1: a. STEP 2: b.'), { abertura: 'Intro.', passos: ['a.', 'b.'] });
assert.deepEqual(dividirPassos('PASSO 1: um PASSO 2: dois PASSO 3: três').passos, ['um', 'dois', 'três']);
assert.deepEqual(dividirPassos('sem marcas').passos, ['sem marcas']);
assert.deepEqual(repartir(5, 4), [2, 1, 1, 1]); assert.deepEqual(repartir(12, 2), [6, 6]); assert.deepEqual(repartir(3, 0), []);
const { curto, resto } = objetivoCurto('Primeira frase curta. Segunda frase também. ' + 'Terceira frase bem longa '.repeat(12) + '.', 80);
assert.ok(curto.length <= 80 && curto.startsWith('Primeira') && resto.length > 0, 'objetivo curto corta nas frases e guarda o resto');
ok('dividirPassos, repartir e objetivoCurto');

// 3. invariantes em TODAS as sessões reais da Aula 1
let cartoesMax = 0, serieMax = 0, ciclosVistos = 0;
const pobres: string[] = [];
for (const { id, dia, sessao } of sessoes) {
  const etapas = montarRoteiro(sessao);
  const nome = `${id} dia ${dia}`;
  const blocoEx = sessao.blocos.find((b): b is Extract<Bloco, { tipo: 'exercicios' }> => b.tipo === 'exercicios');
  const itens = blocoEx?.itens ?? [];

  assert.equal(etapas[0].tipo, 'abertura', `${nome}: abre com a abertura`);
  assert.equal(etapas[etapas.length - 1].tipo, 'fechamento', `${nome}: fecha com o fechamento`);

  // cada exercício aparece exatamente uma vez, pelo índice original (a revisão guarda esse índice)
  const cobertos = indicesCobertos(etapas).sort((a, b) => a - b);
  assert.deepEqual(cobertos, itens.map((_, i) => i), `${nome}: todo exercício entra uma única vez`);

  // zero parede de teoria: nenhuma gramática antes da primeira escuta/diálogo/alfabeto, quando existe um
  const iPrimeiraTeoria = etapas.findIndex((e) => e.tipo === 'passo');
  const iPrimeiraEscuta = etapas.findIndex((e) => e.tipo === 'escuta' || (e.tipo === 'bloco' && ['dialogo', 'alfabeto'].includes(e.bloco.tipo)));
  if (iPrimeiraTeoria >= 0 && iPrimeiraEscuta >= 0) assert.ok(iPrimeiraEscuta < iPrimeiraTeoria, `${nome}: a escuta vem antes da primeira teoria`);

  // teoria e prática intercaladas: no máximo 3 passos seguidos antes de exercícios (quando há exercícios para intercalar)
  const corrigiveis = itens.filter((e) => e.tipo !== 'repeat' && e.tipo !== 'producao').length;
  // (aula com menos de 8 exercícios corrigíveis não tem o que intercalar: o roteiro agrupa mais passos por ciclo, e a lista abaixo avisa)
  const totalPassos = etapas.filter((e) => e.tipo === 'passo').length;
  if (totalPassos > corrigiveis) pobres.push(`${nome} (${totalPassos} passos, ${corrigiveis} exercícios corrigíveis)`);
  if (corrigiveis >= 8) {
    let seguidos = 0;
    for (const e of etapas) {
      if (e.tipo === 'passo') { seguidos++; assert.ok(seguidos <= 3, `${nome}: ${seguidos} passos seguidos sem prática`); }
      else if (e.tipo === 'pratica') seguidos = 0;
    }
  }

  for (const e of etapas) {
    if (e.tipo === 'escuta') { cartoesMax = Math.max(cartoesMax, e.itens.length); assert.ok(e.itens.length <= CARTOES_POR_TELA, `${nome}: cartões por tela`); }
    if (e.tipo !== 'pratica') continue;
    // dificuldade crescente dentro de cada prática
    const ranks = e.indices.map((i) => DIFICULDADE[itens[i].tipo]);
    assert.deepEqual([...ranks].sort((a, b) => a - b), ranks, `${nome}: ${e.rotulo} ${e.n} em ordem crescente de dificuldade`);
    if (e.rotulo === 'ciclo') {
      ciclosVistos++;
      const ligado = e.indices.some((i) => Number.isInteger(itens[i].passo));
      assert.ok(e.indices.length <= (ligado ? POR_CICLO_MAX_LIGADO : POR_CICLO_MAX), `${nome}: ciclo com no máximo ${ligado ? POR_CICLO_MAX_LIGADO : POR_CICLO_MAX}`);
    }
    if (e.rotulo === 'serie') { serieMax = Math.max(serieMax, e.indices.length); assert.ok(e.indices.length <= TAMANHO_SERIE, `${nome}: série com no máximo ${TAMANHO_SERIE}`); }
  }
  // respiro só entre séries
  etapas.forEach((e, i) => { if (e.tipo === 'respiro') { assert.equal(etapas[i - 1].tipo, 'pratica'); assert.equal(etapas[i + 1].tipo, 'pratica'); } });
}
ok(`${sessoes.length} sessões reais: abertura/fechamento, cobertura única, escuta antes da teoria, ≤3 passos sem prática, dificuldade crescente`);
assert.ok(ciclosVistos > 0 && serieMax > 0, 'o conteúdo real exercita ciclos e séries');
if (pobres.length) console.log(`  ! conteúdo com mais passos de teoria do que exercícios (${pobres.length}): ${pobres.join('; ')}`);
ok(`ciclos de até ${POR_CICLO_MAX} exercícios (${ciclosVistos} vistos), séries ≤ ${TAMANHO_SERIE} (maior: ${serieMax}), cartões ≤ ${CARTOES_POR_TELA} (maior: ${cartoesMax})`);

// 3b. exercícios ligados a um passo (`passo`): a prática vem DEPOIS do passo que ela treina, e nenhum índice se perde
let ligadosVistosTotal = 0;
{
  let ligadosVistos = 0;
  for (const { id, dia, sessao } of sessoes) {
    const itens = (sessao.blocos.find((b): b is Extract<Bloco, { tipo: 'exercicios' }> => b.tipo === 'exercicios')?.itens) ?? [];
    let passosVistos = 0;
    for (const e of montarRoteiro(sessao)) {
      if (e.tipo === 'passo') passosVistos++;
      if (e.tipo === 'pratica' && e.rotulo === 'ciclo') for (const i of e.indices) {
        const p = itens[i].passo;
        if (Number.isInteger(p)) { ligadosVistos++; assert.ok((p as number) <= passosVistos, `${id} dia ${dia}: exercício ${itens[i].id} (passo ${p}) aparece antes do passo`); }
      }
    }
  }
  assert.ok(ligadosVistos > 0, 'o conteúdo real da Aula 1 tem exercícios ligados a passos');
  ligadosVistosTotal = ligadosVistos;
  // sintético: 4 passos, ciclos de 2 passos; o exercício do passo 3 entra no 2º ciclo e o do passo 1 no 1º, mesmo vindo antes/depois na lista
  const g = (k: number): Bloco => ({ tipo: 'gramatica', min: 1, titulo: 'g' + k, explicacao: 'STEP 1: a STEP 2: b' });
  const mc = (id: string, passo?: number): Exercicio => ({ id, tipo: 'multiple-choice', enunciado: id, opcoes: ['a', 'b'], gabarito: 'a', ...(passo ? { passo } : {}) });
  const rep = (id: string, passo?: number): Exercicio => ({ id, tipo: 'repeat', enunciado: id, respostaEsperada: 'x', audio: 'x', ...(passo ? { passo } : {}) });
  const s: SessaoAula = { sessao: 'S1', titulo: 't', duracaoMin: 30, blocos: [g(1), g(2), { tipo: 'exercicios', min: 5, itens: [mc('a3', 3), mc('a1', 1), mc('livre1'), mc('livre2'), rep('r2', 2), rep('rlivre'), mc('a4', 4), mc('a1b', 1)] }] };
  const et = montarRoteiro(s);
  const ciclos = et.filter((e): e is Extract<Etapa, { tipo: 'pratica' }> => e.tipo === 'pratica' && e.rotulo === 'ciclo');
  const ids = (e: Extract<Etapa, { tipo: 'pratica' }>) => e.indices.map((i) => (s.blocos[2] as Extract<Bloco, { tipo: 'exercicios' }>).itens[i].id);
  assert.equal(ciclos.length, 2, 'dois ciclos de dois passos');
  assert.deepEqual(ids(ciclos[0]).sort(), ['a1', 'a1b', 'r2'].sort(), 'ciclo 1: passos 1 e 2 (a fala do passo 2 treina logo depois dele)');
  assert.deepEqual(ids(ciclos[1]).sort(), ['a3', 'a4'], 'ciclo 2: passos 3 e 4');
  const serie = et.filter((e): e is Extract<Etapa, { tipo: 'pratica' }> => e.tipo === 'pratica' && e.rotulo === 'serie');
  assert.deepEqual(serie.flatMap(ids).sort(), ['livre1', 'livre2'], 'os corrigíveis sem passo vão para a série final');
  assert.deepEqual(indicesCobertos(et).sort((x, y) => x - y), [0, 1, 2, 3, 4, 5, 6, 7], 'todo índice entra uma só vez');
  const fala = et.filter((e): e is Extract<Etapa, { tipo: 'pratica' }> => e.tipo === 'pratica' && e.rotulo === 'fala');
  assert.deepEqual(fala.flatMap(ids), ['rlivre'], 'só a fala sem passo vai para a etapa final de fala');
  // sem nenhum `passo`: comportamento antigo, sem mudar nada
  const semPasso: SessaoAula = { ...s, blocos: [s.blocos[0], s.blocos[1], { tipo: 'exercicios', min: 5, itens: (s.blocos[2] as Extract<Bloco, { tipo: 'exercicios' }>).itens.map(({ passo, ...r }) => r) }] };
  assert.deepEqual(indicesCobertos(montarRoteiro(semPasso)).sort((x, y) => x - y), [0, 1, 2, 3, 4, 5, 6, 7]);
  // `passo` fora do intervalo é ignorado (não perde exercício)
  const invalido: SessaoAula = { ...s, blocos: [s.blocos[0], s.blocos[1], { tipo: 'exercicios', min: 5, itens: [mc('x', 99), mc('y', 0), mc('z'), mc('w')] }] };
  assert.deepEqual(indicesCobertos(montarRoteiro(invalido)).sort((x, y) => x - y), [0, 1, 2, 3]);
}
ok(`exercícios ligados ao passo: prática depois do passo (${ligadosVistosTotal} ligados nas sessões reais), ciclo certo, fala ligada no ciclo, passo inválido ignorado`);

// 4. dias de consolidação: o bloco longo vira séries curtas com respiro
{
  const longas = sessoes.filter(({ sessao }) => { const b = sessao.blocos.find((x) => x.tipo === 'exercicios'); return b?.tipo === 'exercicios' && b.itens.length > TAMANHO_SERIE * 2; });
  assert.ok(longas.length > 0, 'há dia de consolidação com mais de 16 itens na Aula 1');
  for (const { id, dia, sessao } of longas) {
    const etapas = montarRoteiro(sessao);
    const series = etapas.filter((e): e is Extract<Etapa, { tipo: 'pratica' }> => e.tipo === 'pratica' && e.rotulo === 'serie');
    const praticas = etapas.filter((e) => e.tipo === 'pratica').length;
    assert.ok(praticas >= 3, `${id} dia ${dia}: bloco longo partido em ao menos 3 telas de prática (${praticas})`);
    assert.equal(etapas.filter((e) => e.tipo === 'respiro').length, Math.max(0, series.length - 1), `${id} dia ${dia}: respiro entre as séries`);
  }
}
ok('dias 4/8: bloco longo dividido em séries curtas com respiro entre elas');

// 5. vocabulário: índices da escuta = índices dos itens de revisão (sem repetição)
{
  const s: SessaoAula = { sessao: 'S1', titulo: 't', duracaoMin: 30, blocos: [{ tipo: 'palavras', min: 4, itens: ['a', 'b', 'a', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((ru) => ({ ru, translit: ru, pt: `sig-${ru}` })) }] };
  const escutas = montarRoteiro(s).filter((e): e is Extract<Etapa, { tipo: 'escuta' }> => e.tipo === 'escuta');
  const nomes = escutas.flatMap((e) => e.itens.map((p) => p.ru));
  assert.deepEqual(nomes, palavrasComoExercicios((s.blocos[0] as Extract<Bloco, { tipo: 'palavras' }>).itens).map((x) => x.enunciado));
  assert.equal(escutas[0].totalPalavras, 9); assert.deepEqual(escutas.map((e) => e.primeiro), [0, 5]);
  assert.equal(itensRevisaveis(s.blocos[0])!.length, 9);
  assert.equal(itensRevisaveis({ tipo: 'intro', min: 1, texto: 'x' }), null);
}
ok('vocabulário: sem repetição, na mesma ordem dos itens de revisão');

// 6. revisão espaçada: tudo entra (perfeito, fala autoavaliada, vocabulário)
{
  const AGORA = new Date('2026-12-02T12:00:00.000Z');
  const ponto = { idioma: 'ru', aula: 1, sessao: 1, bloco: 5 };
  const itens: Exercicio[] = [
    { id: 'x-1', tipo: 'multiple-choice', enunciado: 'a', opcoes: ['1', '2'], gabarito: '1' },
    { id: 'x-2', tipo: 'fill-gap', enunciado: 'b', respostaEsperada: 'b' },
    { id: 'x-3', tipo: 'repeat', enunciado: 'Repita', respostaEsperada: 'y', audio: 'y' },
  ];
  assert.equal(registroDaPratica(ponto, itens, { 0: true }, AGORA), null, 'incompleto não vira registro');
  const semFala = registroDaPratica(ponto, itens, { 0: true, 1: true }, AGORA)!;
  assert.equal(semFala.pratica.total, 2, 'fala sem autoavaliação não conta');
  const perfeito = registroDaPratica(ponto, itens, { 0: true, 1: true, 2: true }, AGORA)!;
  assert.equal(perfeito.pratica.total, 3, 'fala autoavaliada conta');
  assert.ok(validarRegistroBloco(perfeito) && revisaoCompativel(perfeito.revisao, itens, perfeito.revisao!.origem, true), 'perfeito é aceito pelo servidor e pela revisão');
  const comFalaErrada = registroDaPratica(ponto, itens, { 0: true, 1: true, 2: false }, AGORA)!;
  assert.deepEqual(comFalaErrada.revisao!.origem, [2], '«Preciso revisar» na fala volta para a revisão');
  assert.ok(validarRegistroBloco(comFalaErrada) && revisaoCompativel(comFalaErrada.revisao, itens, [2], true), 'revisão aceita item de fala');
  assert.equal(revisaoCompativel(comFalaErrada.revisao, itens, [2]), false, 'o APK segue recusando fala na origem');
  // vocabulário
  const voc = palavrasComoExercicios([{ ru: 'мама', translit: 'MAH-mah', pt: 'mom', audio: 'мама' }, { ru: 'кот', translit: 'koht', pt: 'cat' }]);
  assert.equal(voc[0].tipo, 'repeat'); assert.equal(voc[0].audio, 'мама'); assert.equal(voc[1].respostaEsperada, 'cat');
  assert.equal(assinaturaExercicios(voc), assinaturaExercicios(palavrasComoExercicios([{ ru: 'мама', translit: 'MAH-mah', pt: 'mom', audio: 'мама' }, { ru: 'кот', translit: 'koht', pt: 'cat' }])), 'assinatura determinística');
  const regVoc = registroDaPratica({ ...ponto, bloco: 3 }, voc, { 0: true, 1: false }, AGORA)!;
  assert.ok(validarRegistroBloco(regVoc)); assert.deepEqual(regVoc.revisao!.origem, [1]);
}
ok('registro: perfeito, fala autoavaliada («Preciso revisar» volta) e vocabulário viram registros válidos');

console.log(`roteiro da aula: ${n} cenários verdes.`);
