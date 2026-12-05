// Guia de bolso e a trava G12: nenhuma situação vai ao ar sem revisão humana registrada, e editar depois da revisão fecha a página.
// node --import tsx scripts/testar-guia-bolso.ts
//   1. os arquivos têm estrutura válida, sem emoji, títulos e descrições nas faixas de SEO, slugs e ordens únicos;
//   2. toda frase (blocos, diálogo e palavras) tem MP3 publicado no índice de áudio do idioma;
//   3. o hash do servidor (TypeScript) e o dos scripts (.mjs) coincidem; revisoes.json do repositório só lista o que bate;
//   4. sem revisão: meta 404 no hub, no idioma e nas situações; nada no sitemap;
//   5. com revisão (pasta temporária): meta 200, HTML sem JavaScript com as frases, JSON-LD, links entre situações; .com é 404;
//   6. qualquer edição depois da revisão invalida a situação.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carregarDadosMeta, metaDaRota, conteudoRota } from '../src/lib/metaRota.ts';
import { caminhoBolso, contarFrases, IDIOMAS_BOLSO, type SituacaoBolso } from '../src/lib/guiaBolso.ts';
import { hashDaSituacao, indiceDoGuia, lerSituacoes, revisaoBolsoValida, situacoesPublicas } from '../src/lib/guiaBolsoServidor.ts';
import { falaDaPalavra } from '../src/lib/glossario.ts';
import { comPerfil } from '../src/i18n/locales.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
import * as gate from './guia-bolso-gate.mjs';

const raiz = process.cwd();
const dirReal = path.join(raiz, 'content', 'guia-bolso');
const dadosReais = carregarDadosMeta(raiz)!;
assert.ok(dadosReais, 'dados de meta carregados');
const dadosCom = (r: string) => ({ ...dadosReais, raiz: r });
const IDS = Object.keys(IDIOMAS_BOLSO);
const hashTexto = (t: string) => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t.normalize('NFC').replace(/́/g, '').trim())) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

// 1 e 2. Arquivos e áudio
let frases = 0; let audios = 0;
for (const id of IDS) {
  const lista = lerSituacoes(raiz, id);
  assert.ok(lista.length >= 10, `${id}: ao menos 10 situações`);
  assert.equal(new Set(lista.map((s) => s.slug)).size, lista.length, `${id}: slugs únicos`);
  assert.equal(new Set(lista.map((s) => s.ordem)).size, lista.length, `${id}: ordens únicas`);
  const indice = new Set<string>(JSON.parse(fs.readFileSync(path.join(raiz, 'public', 'audio', id, 'index.json'), 'utf8')));
  for (const s of lista) {
    assert.equal(s.idioma, id, `${s.slug}: idioma`);
    assert.match(s.slug, /^[a-z0-9-]+$/, `${s.slug}: slug`);
    assert.deepEqual(gate.problemasDeSeo(s), [], `${s.slug}: faixas de SEO`);
    assert.ok(s.h1.trim() && s.intro.trim() && s.nome.trim() && s.armadilha.titulo.trim() && s.armadilha.texto.trim(), `${s.slug}: textos obrigatórios`);
    assert.ok(s.dialogo.length >= 4 && s.palavras.length >= 6, `${s.slug}: diálogo e palavras`);
    const pares = [...s.blocos.flatMap((b) => b.frases), ...s.palavras];
    for (const p of pares) assert.ok(Array.isArray(p) && p.length === 2 && p[0].trim() && p[1].trim(), `${s.slug}: par inválido ${JSON.stringify(p)}`);
    const tudo = JSON.stringify(s);
    assert.ok(!/[❌✅✔⚠\u{1F300}-\u{1FAFF}]/u.test(tudo), `${s.slug}: emoji`);
    assert.ok(!/MEC|milhares de alunos|garantid/i.test(tudo), `${s.slug}: afirmação proibida`);
    for (const t of [...pares.map((p) => p[0]), ...s.dialogo.map((f) => f.alvo)]) {
      const h = hashTexto(falaDaPalavra(t));
      assert.ok(indice.has(h) && fs.existsSync(path.join(raiz, 'public', 'audio', id, `${h}.mp3`)), `${s.slug}: sem áudio para «${t}» (python scripts/gerar-audios-glossario.py --idioma ${id} --fonte bolso)`);
      audios++;
    }
    frases += contarFrases(s);
  }
}

// 3. Servidor × scripts e estado real
for (const id of IDS) for (const s of lerSituacoes(raiz, id)) assert.equal(hashDaSituacao(s), gate.hashDaSituacao(s), `${s.slug}: hash igual nos dois lados`);
const revReal = (JSON.parse(fs.readFileSync(path.join(dirReal, 'revisoes.json'), 'utf8')) as { revisoes: Record<string, { revisor: string; data: string; hash: string }> }).revisoes;
for (const [k, r] of Object.entries(revReal)) {
  const [id, slug] = k.split('/');
  const s = lerSituacoes(raiz, id).find((x) => x.slug === slug);
  assert.ok(s && revisaoBolsoValida(s, r), `revisoes.json: ${k} não bate com o conteúdo atual (edite e revise de novo)`);
}
assert.deepEqual(indiceDoGuia(raiz).map((x) => `${x.idioma}/${x.slug}`), gate.situacoesPublicadas(raiz).map((s: SituacaoBolso) => `${s.idioma}/${s.slug}`), 'servidor e scripts concordam sobre o que está publicado');

// Pasta temporária com cópia, para testar a trava sem mexer no repositório
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guia-bolso-'));
let n = 0;
const raizNova = (rev: Record<string, unknown>, editar?: (s: SituacaoBolso) => void) => {
  const r = path.join(tmp, `r${n++}`);
  fs.cpSync(dirReal, path.join(r, 'content', 'guia-bolso'), { recursive: true });
  fs.writeFileSync(path.join(r, 'content', 'guia-bolso', 'revisoes.json'), JSON.stringify({ revisoes: rev }));
  if (editar) for (const id of IDS) for (const f of fs.readdirSync(path.join(r, 'content', 'guia-bolso', id))) {
    const arq = path.join(r, 'content', 'guia-bolso', id, f); const s = JSON.parse(fs.readFileSync(arq, 'utf8')) as SituacaoBolso; editar(s); fs.writeFileSync(arq, JSON.stringify(s));
  }
  return r;
};
const rev = (s: SituacaoBolso) => ({ revisor: 'Revisora de Teste', data: '2026-12-10', hash: hashDaSituacao(s) });
const en = lerSituacoes(raiz, 'en');
const [a, b] = en;

// 4. Sem revisão
{
  const r = raizNova({});
  assert.deepEqual(indiceDoGuia(r), []);
  const d = dadosCom(r);
  comPerfil('br', () => { for (const p of ['/guia-de-bolso', '/guia-de-bolso/ingles', caminhoBolso('en', a.slug)]) assert.equal(metaDaRota(p, d).status, 404, `${p}: 404 sem revisão`); });
  assert.deepEqual(gate.situacoesPublicadas(r), []);
}

// 5. Com revisão de duas situações
{
  const r = raizNova({ [`en/${a.slug}`]: rev(a), [`en/${b.slug}`]: rev(b) });
  assert.deepEqual(situacoesPublicas(r, 'en').map((s) => s.slug), [a.slug, b.slug]);
  const d = dadosCom(r);
  comPerfil('br', () => {
    const m = metaDaRota(caminhoBolso('en', a.slug), d);
    assert.equal(m.status, 200); assert.equal(m.titulo, a.titulo); assert.deepEqual(m.em, ['pt-BR']);
    assert.match(JSON.stringify(m.jsonld), /LearningResource/); assert.match(JSON.stringify(m.jsonld), /BreadcrumbList/);
    const html = conteudoRota(m, d, m.locale!);
    assert.ok(html.includes(a.blocos[0].frases[0][0].replace(/'/g, '&#39;')) || html.includes(a.blocos[0].frases[0][0]), 'a primeira frase está no HTML');
    assert.ok(html.includes('lang="en"'), 'frases marcadas com lang');
    assert.ok(html.includes(caminhoBolso('en', b.slug)), 'liga a outra situação publicada');
    assert.equal((html.match(/<h1>/g) ?? []).length, 1, 'um único h1');
    assert.equal(metaDaRota(caminhoBolso('en', en[2].slug), d).status, 404, 'situação sem revisão segue 404');
    const hub = metaDaRota('/guia-de-bolso', d); const lingua = metaDaRota('/guia-de-bolso/ingles', d);
    assert.equal(hub.status, 200); assert.equal(lingua.status, 200);
    assert.ok(conteudoRota(hub, d, hub.locale!).includes(caminhoBolso('en', a.slug)), 'o hub lista a situação');
    assert.equal(metaDaRota('/guia-de-bolso/frances', d).status, 404, 'idioma inexistente');
  });
  comPerfil('global', () => { assert.equal(metaDaRota(caminhoBolso('en', a.slug), d).status, 404, 'o guia em português não existe no .com'); });
  assert.equal(indisponivelNoDominio('global', '/guia-de-bolso/ingles/aeroporto'), true);
  assert.equal(indisponivelNoDominio('br', '/guia-de-bolso/ingles/aeroporto'), false);
  assert.deepEqual(gate.situacoesPublicadas(r).map((s: SituacaoBolso) => s.slug), [a.slug, b.slug]);
}

// 6. Edição depois da revisão invalida
{
  const edicoes: [string, (s: SituacaoBolso) => void][] = [
    ['título', (s) => { s.titulo += ' '; }], ['uma frase', (s) => { s.blocos[0].frases[0][1] += 'x'; }],
    ['o diálogo', (s) => { s.dialogo[0].alvo += '!'; }], ['a armadilha', (s) => { s.armadilha.texto += '.'; }],
    ['uma palavra', (s) => { s.palavras.push(['new', 'novo']); }],
  ];
  for (const [nome, editar] of edicoes) {
    const r = raizNova({ [`en/${a.slug}`]: rev(a) }, editar);
    assert.deepEqual(situacoesPublicas(r, 'en'), [], `editar ${nome} depois da revisão tira a página do ar`);
  }
  const ruim = raizNova({ [`en/${a.slug}`]: { ...rev(a), revisor: 'ab' } });
  assert.deepEqual(situacoesPublicas(ruim, 'en'), [], 'revisor curto não vale');
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`OK: guia de bolso com trava G12: ${IDS.map((id) => `${id} ${lerSituacoes(raiz, id).length} situações`).join(', ')}, ${frases} frases, ${audios} textos com áudio; publicadas: ${indiceDoGuia(raiz).length}.`);
