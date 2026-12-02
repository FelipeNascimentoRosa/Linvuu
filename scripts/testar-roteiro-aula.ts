// Roteiro da aula em ciclos: invariantes do conteúdo REAL da Aula 1 (sessões 1–4, todos os cursos publicados nos dois domínios)
// e o contrato do registro espaçado (bloco perfeito, fala autoavaliada, vocabulário). Sem navegador nem rede.
// Rodar: node --import tsx scripts/testar-roteiro-aula.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { Bloco, Exercicio, SessaoAula } from '../src/lib/aulas';
import { DIFICULDADE, POR_CICLO_MAX, TAMANHO_SERIE, CARTOES_POR_TELA, dividirPassos, indicesCobertos, montarRoteiro, objetivoCurto, repartir, usaCiclos, type Etapa } from '../src/lib/aula/roteiro';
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
    if (e.rotulo === 'ciclo') { ciclosVistos++; assert.ok(e.indices.length <= POR_CICLO_MAX, `${nome}: ciclo com no máximo ${POR_CICLO_MAX}`); }
    if (e.rotulo === 'serie') { serieMax = Math.max(serieMax, e.indices.length); assert.ok(e.indices.length <= TAMANHO_SERIE, `${nome}: série com no máximo ${TAMANHO_SERIE}`); }
  }
  // respiro só entre séries
  etapas.forEach((e, i) => { if (e.tipo === 'respiro') { assert.equal(etapas[i - 1].tipo, 'pratica'); assert.equal(etapas[i + 1].tipo, 'pratica'); } });
}
ok(`${sessoes.length} sessões reais: abertura/fechamento, cobertura única, escuta antes da teoria, ≤3 passos sem prática, dificuldade crescente`);
assert.ok(ciclosVistos > 0 && serieMax > 0, 'o conteúdo real exercita ciclos e séries');
if (pobres.length) console.log(`  ! conteúdo com mais passos de teoria do que exercícios (${pobres.length}): ${pobres.join('; ')}`);
ok(`ciclos de até ${POR_CICLO_MAX} exercícios (${ciclosVistos} vistos), séries ≤ ${TAMANHO_SERIE} (maior: ${serieMax}), cartões ≤ ${CARTOES_POR_TELA} (maior: ${cartoesMax})`);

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
