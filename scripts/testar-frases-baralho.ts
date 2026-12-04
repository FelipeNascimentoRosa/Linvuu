// Baralho de frases de ouro: montagem a partir dos guias, fila do dia, cota de novas, FSRS em dias, armazém e fusão.
// node --import tsx scripts/testar-frases-baralho.ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { baralhoDoIdioma } from '../src/lib/gramaticaGuiasServidor.ts';
import { idFrase, hashFrase, type Baralho } from '../src/lib/gramaticaBaralho.ts';
import { avaliarCartao, contagens, cotaDeNovas, estadoVazio, estreiasHoje, fundirEstados, montarFila, normalizarEstado, previsaoDosDias, previsoes, vencidas, vencidasGravadas, vencidos, NOVAS_POR_DIA, LIMITE_REGISTRO } from '../src/lib/frases/baralhoModelo.ts';
import { criarArmazemFrases } from '../src/lib/frases/armazemFrases.ts';
import { diaCivil } from '../src/lib/revisao/fsrsAdaptador.ts';
import { curvaDeEsquecimento, FILTROS, lembranca, linhasDoBaralho, painelDoBaralho } from '../src/lib/frases/painelBaralho.ts';

const raiz = process.cwd();
const DIA = 86_400_000;
// Instante absoluto (10:00 em São Paulo): o fuzz do FSRS é semeado pelo instante, então o resultado é o mesmo em qualquer fuso.
const T0 = Date.UTC(2026, 11, 3, 13, 0);

// 1. Baralho real, montado dos guias publicados
const esperado: Record<string, boolean> = { en: false, es: false, fr: false, it: false, de: false, ru: false };
let total = 0;
const ids = new Set<string>();
for (const [idioma, emIngles] of Object.entries(esperado)) {
  const b = baralhoDoIdioma(raiz, idioma);
  assert.ok(b, `${idioma}: baralho existe`);
  assert.equal(b.emIngles, emIngles, `${idioma}: língua do baralho`);
  assert.ok(b.cartoes.length >= 40, `${idioma}: ${b.cartoes.length} cartões`);
  assert.ok(b.unidades.length >= 5, `${idioma}: unidades`);
  for (const c of b.cartoes) {
    assert.ok(c.alvo && c.pt, `${idioma}/${c.slug}: cartão sem frase ou sem tradução`);
    assert.equal(c.id, idFrase(c.slug, c.alvo), `${c.id}: id estável`);
    assert.ok(!ids.has(`${idioma}|${c.id}`), `${idioma}: id repetido ${c.id}`); ids.add(`${idioma}|${c.id}`);
    assert.ok(b.unidades.some((u) => u.slug === c.slug), `${c.id}: unidade existe`);
  }
  assert.equal(new Set(b.cartoes.map((c) => c.alvo.toLocaleLowerCase())).size, b.cartoes.length, `${idioma}: frases repetidas`);
  for (const u of b.unidades) assert.ok(u.em30.length <= 3, `${u.slug}: em30 no máximo 3 itens`);
  const json = JSON.stringify(b);
  for (const proibido of ['"pratica"', '"chave"', '"glossario"', '"retorno"']) assert.ok(!json.includes(proibido), `${idioma}: ${proibido} é conteúdo pago`);
  total += b.cartoes.length;
}
const doIndice = (JSON.parse(fs.readFileSync(path.join(raiz, 'content', 'gramatica-paginas', 'indice.json'), 'utf8')) as { idioma: string; frases: number }[]).reduce((n, x) => n + x.frases, 0);
assert.ok(total <= doIndice && doIndice - total <= 10, `o baralho tem uma carta por frase de ouro publicada, menos as repetidas entre capítulos (${doIndice} publicadas, ${total} cartas)`);
assert.ok(total >= 700, `${total} frases`);
assert.equal(baralhoDoIdioma(raiz, 'br'), null, 'curso br: os guias ainda não têm frases de ouro alinhadas (pendência registrada em docs/GRAMATICA-PAGINAS.md)');
assert.ok(baralhoDoIdioma(raiz, 'ru')!.cartoes.every((c) => /[Ѐ-ӿ]/.test(c.alvo) && !/[Ѐ-ӿ]/.test(c.pt)), 'russo: frente em cirílico e verso em português (tabelas RUSSO | TRADUÇÃO do livro)');
assert.equal(baralhoDoIdioma(raiz, '../x'), null, 'idioma inválido');
assert.equal(hashFrase('Ça va ?'), hashFrase('Ça va ?'.normalize('NFD')), 'NFC e NFD dão o mesmo hash');
assert.notEqual(idFrase('a', 'x'), idFrase('b', 'x'));

// 2. Fila, cota e intercalação em um baralho pequeno e conhecido
const mk = (n: number, slug = 'u1'): Baralho['cartoes'] => Array.from({ length: n }, (_, i) => ({ id: idFrase(slug, `frase ${slug} ${i}`), alvo: `frase ${slug} ${i}`, pt: `tradução ${i}`, slug }));
const pequeno: Baralho = { idioma: 'xx', lang: 'xx', emIngles: false, nome: 'X', unidades: [{ slug: 'u1', num: 1, titulo: 'U1', nivel: 'A1', em30: [] }, { slug: 'u2', num: 2, titulo: 'U2', nivel: 'A1', em30: [] }], cartoes: [...mk(10, 'u1'), ...mk(6, 'u2')] };
let e = estadoVazio();
let fila = montarFila(pequeno, e, T0);
assert.equal(fila.length, NOVAS_POR_DIA, 'sem revisões: só a cota de novas');
assert.deepEqual(fila.map((f) => f.id), pequeno.cartoes.slice(0, 3).map((c) => c.id), 'novas na ordem natural do livro');
assert.ok(fila.every((f) => f.nova && !f.reforco));
assert.equal(cotaDeNovas(e, T0), 3);

// estreia as 3: a cota do dia zera, mesmo recarregando (fila refeita do mesmo estado)
for (const f of fila) e = avaliarCartao(e, f.id, 'good', T0);
assert.equal(estreiasHoje(e, T0), 3);
assert.equal(cotaDeNovas(e, T0 + 3600_000), 0, 'cota esgotada hoje');
assert.equal(montarFila(pequeno, e, T0 + 3600_000).length, 0, 'recarregar não reabre a cota');
assert.equal(cotaDeNovas(e, T0 + DIA), 3, 'no dia seguinte a cota volta');
assert.equal(estreiasHoje(e, T0 + DIA), 0);

// 3. Intervalos reais do motor em dias (medidos, não os do rascunho: Bom novo = 3 d; De novo = 1 d)
const id = pequeno.cartoes[0].id;
const p0 = previsoes(estadoVazio(), id, T0);
assert.deepEqual(['again', 'hard', 'good', 'easy'].map((n) => p0[n as 'good'].rotulo), ['1d', '2d', '3d', '10d'], 'cartão novo: 1d / 2d / 3d / 10d (com fuzz, no instante T0)');
// O rótulo do botão é o vencimento gravado: previsão e avaliação no mesmo instante dão o mesmo dia, nas 4 notas e em vários instantes.
for (const t of [T0, T0 + 37_000, T0 + 5 * DIA + 12_345]) for (const n of ['again', 'hard', 'good', 'easy'] as const) {
  const pr = previsoes(estadoVazio(), id, t)[n];
  assert.equal(avaliarCartao(estadoVazio(), id, n, t).cartoes[id].due, pr.due, `rótulo «${pr.rotulo}» = vencimento gravado (${n})`);
}
const dueBom = new Date(e.cartoes[id].due);
assert.equal(dueBom.getHours() + dueBom.getMinutes(), 0, 'vence à meia-noite local');
assert.equal(diaCivil(dueBom.getTime()) - diaCivil(T0), 3, 'Bom na estreia: volta em 3 dias civis');
// revisão no dia certo: Bom de novo cresce bem além de 3 dias, e Difícil < Bom < Fácil
const t3 = dueBom.getTime() + 9 * 3600_000;
const p1 = previsoes(e, id, t3);
const dias = (n: 'again' | 'hard' | 'good' | 'easy') => diaCivil(Date.parse(p1[n].due)) - diaCivil(t3);
assert.ok(dias('again') === 1 && dias('hard') < dias('good') && dias('good') < dias('easy'), `ordem dos botões: ${JSON.stringify(p1)}`);
assert.ok(dias('good') >= 8 && dias('good') <= 25, `Bom na 2ª revisão ≈ 15 d (deu ${dias('good')})`);
e = avaliarCartao(e, id, 'again', t3);
assert.equal(e.cartoes[id].lapses, 1, 'De novo conta lapso');
assert.equal(diaCivil(Date.parse(e.cartoes[id].due)) - diaCivil(t3), 1, 'De novo volta amanhã');
assert.equal(e.registro.at(-1)!.nova, false, 'só a primeira avaliação é estreia');

// 4. Fila do dia com vencidos + novas intercaladas (1 nova a cada 3 revisões), atrasados primeiro
let f2 = estadoVazio();
const ordem = pequeno.cartoes.slice(0, 7);
ordem.forEach((c, i) => { f2 = avaliarCartao(f2, c.id, 'good', T0 - (30 - i) * DIA); });
const agora = T0 + 40 * DIA;
const venc = vencidos(pequeno, f2, agora);
assert.equal(venc.length, 7);
for (let i = 1; i < venc.length; i++) assert.ok(Date.parse(f2.cartoes[venc[i - 1].id].due) <= Date.parse(f2.cartoes[venc[i].id].due), 'mais atrasadas primeiro');
fila = montarFila(pequeno, f2, agora);
assert.equal(fila.length, 7 + 3, '7 vencidas + 3 novas (as estreias de 30 dias atrás não pesam hoje)');
assert.deepEqual(fila.map((x) => (x.nova ? 'N' : 'R')).join(''), 'RRRNRRRNRRN'.replace('RRRNRRRNRRN', 'RRRNRRRNRN') , 'intercalação 3 revisões : 1 nova');
// com uma unidade pedida pelo guia: todas as frases daquela unidade, sem cota
fila = montarFila(pequeno, estadoVazio(), T0, { unidade: 'u2' });
assert.equal(fila.length, 6, 'unidade escolhida ignora a cota do dia');
assert.ok(fila.every((x) => x.id.startsWith('u2:')));

// 5. Contagens e previsão
e = estadoVazio();
for (const c of pequeno.cartoes.slice(0, 4)) e = avaliarCartao(e, c.id, 'easy', T0);
const cn = contagens(pequeno, e, T0);
assert.deepEqual({ t: cn.total, n: cn.novos, es: cn.emEstudo, v: cn.vencidas }, { t: 16, n: 12, es: 4, v: 0 });
const prev = previsaoDosDias(pequeno, e, T0 + 20 * DIA, 7);
assert.equal(prev[0], 4, 'tudo que já venceu entra em «hoje»');
assert.equal(prev.length, 7);

// 6. Armazém: disco corrompido, limites, fusão visitante → conta
const mem = new Map<string, string>();
const disco = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } };
let dono = 'visitante';
const arm = criarArmazemFrases(disco, () => dono);
assert.deepEqual(arm.ler('en'), estadoVazio());
mem.set('linvuu:frases:v1:visitante:en', '{{não é json');
assert.deepEqual(arm.ler('en'), estadoVazio(), 'JSON quebrado vira estado vazio, sem exceção');
mem.set('linvuu:frases:v1:visitante:en', JSON.stringify({ versao: 1, cartoes: { 'u1:abc': { due: 'ontem' }, 'ruim id': {} }, registro: [{ id: 1 }] }));
assert.deepEqual(arm.ler('en'), estadoVazio(), 'cartões e marcas inválidos são descartados');
assert.equal(arm.gravar('../x', estadoVazio()), false, 'idioma inválido não grava');
let visit = avaliarCartao(estadoVazio(), id, 'good', T0);
assert.ok(arm.gravar('en', visit));
assert.equal(arm.ler('en').cartoes[id].reps, 1);
dono = 'uid-123';
assert.equal(arm.ler('en').registro.length, 0, 'a conta começa vazia');
let conta = avaliarCartao(estadoVazio(), pequeno.cartoes[1].id, 'good', T0 + 3600_000);
conta = avaliarCartao(conta, id, 'hard', T0 - 10 * DIA);   // mais antigo que o do visitante: o visitante vence
assert.ok(arm.gravar('en', conta));
assert.ok(arm.adotarVisitante('en'));
const fundido = arm.ler('en');
assert.equal(Object.keys(fundido.cartoes).length, 2, 'cada cartão uma vez');
assert.equal(Date.parse(fundido.cartoes[id].last_review), T0, 'vale a revisão mais recente');
assert.equal(mem.has('linvuu:frases:v1:visitante:en'), false, 'arquivo do visitante removido');
assert.equal(arm.adotarVisitante('en'), false, 'idempotente');
assert.equal(fundirEstados(fundido, fundido).registro.length, fundido.registro.length, 'fundir consigo mesmo não duplica marcas');
assert.equal(arm.vencidas('en', T0 + 100 * DIA), 2);
assert.equal(vencidasGravadas(estadoVazio(), T0), 0);
// registro com teto
let cheio = estadoVazio();
for (let i = 0; i < LIMITE_REGISTRO + 5; i++) cheio = avaliarCartao(cheio, id, 'good', T0 + i * 1000);
assert.equal(cheio.registro.length, LIMITE_REGISTRO, 'o registro não cresce sem fim');
assert.equal(normalizarEstado(JSON.parse(JSON.stringify(cheio))).registro.length, LIMITE_REGISTRO);
// armazenamento cheio/bloqueado: gravar devolve false em vez de lançar
const bloqueado = criarArmazemFrases({ getItem: () => null, setItem: () => { throw new Error('cota'); }, removeItem: () => {} }, () => 'visitante');
assert.equal(bloqueado.gravar('en', estadoVazio()), false);

// 9. Painel do baralho (seções Baralho e Previsão)
{
  const bp = baralhoDoIdioma(raiz, 'en')!;
  const vazio = estadoVazio();
  assert.deepEqual(painelDoBaralho(bp, vazio, T0), { total: bp.cartoes.length, novas: bp.cartoes.length, vencidas: 0, aprendendo: 0, firmes: 0, recallMedio: null, estabilidadeMedia: null }, 'painel vazio');
  assert.equal(curvaDeEsquecimento(bp, vazio, T0), null, 'sem frases vistas não há curva');
  let est = estadoVazio();
  est = avaliarCartao(est, bp.cartoes[0].id, 'good', T0);
  est = avaliarCartao(est, bp.cartoes[1].id, 'again', T0);
  est = avaliarCartao(est, bp.cartoes[2].id, 'easy', T0);
  const p = painelDoBaralho(bp, est, T0);
  assert.equal(p.novas, bp.cartoes.length - 3); assert.equal(p.total, bp.cartoes.length);
  assert.ok(p.recallMedio !== null && p.recallMedio > 0.99 && p.recallMedio <= 1, `recall logo depois de rever: ${p.recallMedio}`);
  assert.ok(p.estabilidadeMedia !== null && p.estabilidadeMedia > 0);
  // Definição do FSRS: passado um intervalo igual à estabilidade, a chance de lembrar é 90%.
  const f0 = est.cartoes[bp.cartoes[0].id];
  assert.equal(lembranca(f0, Date.parse(f0.last_review)), 1, 'no instante da revisão a lembrança é 1');
  assert.ok(Math.abs(lembranca(f0, Date.parse(f0.last_review) + f0.stability * DIA) - 0.9) < 1e-9, 'R(S) = 90%');
  const curva = curvaDeEsquecimento(bp, est, T0, 30)!;
  assert.equal(curva.length, 31); assert.ok(Math.abs(curva[0] - p.recallMedio!) < 1e-9, 'a curva começa no recall de hoje');
  for (let i = 1; i < curva.length; i++) assert.ok(curva[i] <= curva[i - 1] + 1e-12, `a curva não sobe sem revisar (dia ${i})`);
  assert.ok(curva[30] < curva[0] && curva[30] > 0 && curva[30] < 1);
  // Filtros: cobrem o baralho todo, sem sobra
  assert.equal(linhasDoBaralho(bp, est, T0).length, bp.cartoes.length);
  assert.equal(linhasDoBaralho(bp, est, T0, '', 'novas').length, bp.cartoes.length - 3);
  assert.equal(linhasDoBaralho(bp, est, T0, '', 'aprendendo').length + linhasDoBaralho(bp, est, T0, '', 'revisao').length, 3);
  assert.deepEqual(FILTROS, ['todos', 'novas', 'aprendendo', 'revisao', 'firmes']);
  const l0 = linhasDoBaralho(bp, est, T0).find((l) => l.cartao.id === bp.cartoes[0].id)!;
  assert.ok(l0.dias !== null && l0.dias >= 1 && l0.estabilidade! > 0 && l0.dificuldade! >= 1, 'a linha traz dias, estabilidade e dificuldade');
  // Busca sem acento e sem diferença de maiúsculas, na tradução
  const comAcento = bp.cartoes.find((c) => /[áéíóúãõçâêô]/i.test(c.pt.slice(0, 20)))!;
  const q = comAcento.pt.slice(0, 14).normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
  assert.ok(linhasDoBaralho(bp, est, T0, q).some((l) => l.cartao.id === comAcento.id), 'busca sem acento acha a frase');
  assert.equal(linhasDoBaralho(bp, est, T0, 'zzzzqqqq').length, 0);
}

console.log(`OK: ${total} frases em 6 baralhos, fila/cota/intercalação, FSRS em dias (1d·2d·3d·10d na estreia, rótulo = vencimento), armazém e fusão visitante→conta, painel do baralho (curva FSRS-6: R(S)=90%, filtros e busca).`);
