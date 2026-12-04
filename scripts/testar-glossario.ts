// Glossário e a trava G12: nenhum idioma vai ao ar sem revisão humana registrada, e editar o conteúdo depois da revisão fecha a página.
// node --import tsx scripts/testar-glossario.ts
//   1. os 7 arquivos têm estrutura válida (pares palavra/tradução, sem vazio, sem emoji) e títulos e descrições nas faixas de SEO;
//   2. a versão do servidor (TypeScript) e a dos scripts (.mjs) dão o mesmo hash e a mesma decisão;
//   3. sem revisão: API/meta/HTML/sitemap tratam o idioma como inexistente (404); só os idiomas com revisão válida são públicos;
//   4. com revisão válida (fixture em pasta temporária): meta 200, HTML sem JavaScript com as palavras, domínio certo, índice;
//   5. qualquer edição depois da revisão invalida: título, descrição, uma palavra, a ordem; revisor curto ou data ruim também;
//   6. content/glossario/revisoes.json do repositório só lista idiomas cujo hash bate com o arquivo (nada publicado por engano).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carregarDadosMeta, metaDaRota, conteudoRota } from '../src/lib/metaRota.ts';
import { IDIOMAS_GLOSSARIO, falaDaPalavra, glossarioNoIdioma, TEXTOS_GLOSSARIO, type Glossario } from '../src/lib/glossario.ts';
import { contarPalavras, glossarioPublico, hashDoGlossario, indiceDosGlossarios, lerGlossario, revisaoValida } from '../src/lib/glossarioServidor.ts';
import { comPerfil } from '../src/i18n/locales.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
import * as gate from './glossario-gate.mjs';

const raiz = process.cwd();
const dirReal = path.join(raiz, 'content', 'glossario');
const dadosReais = carregarDadosMeta(raiz)!;
assert.ok(dadosReais, 'dados de meta carregados');
/** Dados reais do site, só com a raiz trocada: o glossário é lido da pasta temporária e o resto vem do repositório. */
const dadosCom = (r: string) => ({ ...dadosReais, raiz: r });

// 1. Arquivos
for (const id of IDIOMAS_GLOSSARIO) {
  const g = lerGlossario(raiz, id);
  assert.ok(g, `${id}: arquivo existe`);
  assert.equal(g.lang, id, `${id}: lang`);
  assert.ok(g.groups.length >= 5, `${id}: assuntos`);
  for (const s of g.groups) {
    assert.ok(s.cat.trim() && s.words.length > 0, `${id}/${s.cat}: assunto vazio`);
    for (const p of s.words) {
      assert.ok(Array.isArray(p) && p.length === 2 && p[0].trim() && p[1].trim(), `${id}/${s.cat}: par inválido ${JSON.stringify(p)}`);
      assert.ok(!/[❌✅✔⚠\u{1F300}-\u{1FAFF}]/u.test(`${p[0]} ${p[1]}`), `${id}: emoji na palavra ${p[0]}`);
    }
  }
  assert.equal(g.words, contarPalavras(g), `${id}: a contagem declarada (${g.words}) é a real (${contarPalavras(g)})`);
  assert.deepEqual(gate.problemasDeSeo(g), [], `${id}: título/descrição fora das faixas de SEO`);
  assert.ok(!/mais usadas|maior frequência|highest-frequency|most used/i.test(`${g.title} ${g.desc}`), `${id}: afirmação de frequência sem fonte no título/descrição`);
}

// 1b. Áudio por palavra (scripts/gerar-audios-glossario.py): cada palavra publicada tem o MP3 no nome que a página procura.
// Mesmo hash de hashTexto (src/lib/audio.ts), refeito aqui porque aquele módulo depende do ambiente do navegador.
const hashTexto = (t: string) => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t.normalize('NFC').replace(/́/g, '').trim())) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
let comAudio = 0;
for (const id of IDIOMAS_GLOSSARIO) {
  const g = lerGlossario(raiz, id)!;
  const indice = new Set<string>(JSON.parse(fs.readFileSync(path.join(raiz, 'public', 'audio', id, 'index.json'), 'utf8')));
  for (const s of g.groups) for (const [a] of s.words) {
    const h = hashTexto(falaDaPalavra(a));
    assert.ok(indice.has(h) && fs.existsSync(path.join(raiz, 'public', 'audio', id, `${h}.mp3`)), `${id}: sem áudio para «${a}» (rode scripts/gerar-audios-glossario.py --idioma ${id})`);
    comAudio++;
  }
}

// 2. Servidor × scripts
for (const id of IDIOMAS_GLOSSARIO) {
  const g = lerGlossario(raiz, id)!;
  assert.equal(hashDoGlossario(g), gate.hashDoGlossario(g), `${id}: o hash do servidor e o dos scripts coincidem`);
}

// 3. Estado real do repositório
const revReal = (JSON.parse(fs.readFileSync(path.join(dirReal, 'revisoes.json'), 'utf8')) as { revisoes: Record<string, { revisor: string; data: string; hash: string }> }).revisoes;
for (const [id, r] of Object.entries(revReal)) {
  assert.ok((IDIOMAS_GLOSSARIO as readonly string[]).includes(id), `revisoes.json: idioma desconhecido ${id}`);
  assert.ok(revisaoValida(lerGlossario(raiz, id)!, r), `revisoes.json: a revisão de ${id} não bate com o conteúdo atual (edite e revise de novo)`);
}
const publicadosReais = indiceDosGlossarios(raiz).map((x) => x.idioma);
assert.deepEqual(publicadosReais, gate.glossariosPublicados(raiz), 'servidor e scripts concordam sobre o que está publicado');
assert.deepEqual(publicadosReais, IDIOMAS_GLOSSARIO.filter((id) => revReal[id]), 'só os idiomas com revisão registrada são públicos');

// Pasta temporária com cópia dos arquivos, para testar a trava sem mexer no repositório
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'glossario-'));
fs.mkdirSync(path.join(tmp, 'content', 'glossario'), { recursive: true });
for (const id of IDIOMAS_GLOSSARIO) fs.copyFileSync(path.join(dirReal, `${id}.json`), path.join(tmp, 'content', 'glossario', `${id}.json`));
const gravar = (rev: Record<string, unknown>) => fs.writeFileSync(path.join(tmp, 'content', 'glossario', 'revisoes.json'), JSON.stringify({ revisoes: rev }));
// Cada chamada com uma raiz nova, porque o servidor guarda a leitura em memória por pasta
let n = 0;
const raizNova = (rev: Record<string, unknown>, editar?: (id: string, g: Glossario) => void) => {
  const r = path.join(tmp, `r${n++}`);
  fs.cpSync(path.join(tmp, 'content'), path.join(r, 'content'), { recursive: true });
  fs.writeFileSync(path.join(r, 'content', 'glossario', 'revisoes.json'), JSON.stringify({ revisoes: rev }));
  if (editar) for (const id of IDIOMAS_GLOSSARIO) { const f = path.join(r, 'content', 'glossario', `${id}.json`); const g = JSON.parse(fs.readFileSync(f, 'utf8')) as Glossario; editar(id, g); fs.writeFileSync(f, JSON.stringify(g)); }
  return r;
};
gravar({});
const rev = (id: string, extra: Record<string, unknown> = {}) => ({ revisor: 'Revisora de Teste', data: '2026-12-10', hash: hashDoGlossario(lerGlossario(tmp, id)!), ...extra });

// 3b. Sem revisão: tudo é 404
{
  const r = raizNova({});
  assert.deepEqual(indiceDosGlossarios(r), []);
  for (const id of IDIOMAS_GLOSSARIO) assert.equal(glossarioPublico(r, id), null, `${id}: sem revisão não é público`);
  const d = dadosCom(r);
  for (const perfil of ['br', 'global'] as const) comPerfil(perfil, () => { for (const p of ['/glossario', ...IDIOMAS_GLOSSARIO.map((i) => `/glossario/${i}`)]) assert.equal(metaDaRota(p, d).status, 404, `${p} (${perfil}): 404 sem revisão`); });
}

// 4. Com revisão válida do inglês (.com.br) e do `br` (.com)
{
  const r = raizNova({ en: rev('en'), br: rev('br') });
  assert.deepEqual(indiceDosGlossarios(r).map((x) => x.idioma), ['en', 'br']);
  assert.ok(indiceDosGlossarios(r).every((x) => x.palavras > 300), 'o índice traz a contagem real');
  const d = dadosCom(r);
  comPerfil('br', () => {
    const pt = metaDaRota('/glossario/en', d); const hub = metaDaRota('/glossario', d); const outro = metaDaRota('/glossario/es', d);
    assert.equal(pt.status, 200); assert.equal(pt.titulo, lerGlossario(r, 'en')!.title); assert.equal(hub.status, 200); assert.equal(outro.status, 404, 'es sem revisão segue 404');
    assert.equal(metaDaRota('/glossario/br', d).status, 404, 'o glossário do curso br não existe no .com.br');
    assert.match(JSON.stringify(pt.jsonld), /DefinedTermSet/); assert.deepEqual(pt.em, ['pt-BR'], 'só o próprio idioma');
    const html = conteudoRota(pt, d, pt.locale!);
    assert.ok(html.includes('<table') && html.includes('lang="en"') && html.includes('assunto-1'), 'HTML sem JavaScript com as palavras');
    assert.ok(html.includes(lerGlossario(r, 'en')!.groups[0].words[0][0]), 'a primeira palavra está no HTML');
    assert.equal((html.match(/<h1>/g) ?? []).length, 1, 'um único h1');
    assert.ok(conteudoRota(hub, d, hub.locale!).includes('/glossario/en'), 'o hub linka o idioma publicado');
  });
  comPerfil('global', () => {
    const m = metaDaRota('/glossario/br', d); const hub = metaDaRota('/glossario', d);
    assert.equal(m.status, 200); assert.deepEqual(m.em, ['en']); assert.equal(hub.status, 200);
    assert.equal(metaDaRota('/glossario/en', d).status, 404, 'o glossário em português não existe no .com');
    assert.ok(conteudoRota(m, d, m.locale!).includes('lang="pt-BR"'), 'palavras do curso br marcadas como pt-BR');
  });
  // domínios: português só no .com.br, o `br` só no .com
  assert.equal(glossarioNoIdioma('en', 'pt-BR'), true); assert.equal(glossarioNoIdioma('en', 'en'), false); assert.equal(glossarioNoIdioma('br', 'en'), true); assert.equal(glossarioNoIdioma('br', 'pt-BR'), false);
  assert.equal(indisponivelNoDominio('br', '/glossario/br'), true); assert.equal(indisponivelNoDominio('br', '/glossario/en'), false);
  assert.equal(indisponivelNoDominio('global', '/glossario/en'), true); assert.equal(indisponivelNoDominio('global', '/glossario/br'), false);
  assert.equal(indisponivelNoDominio('global', '/glossario'), false); assert.equal(indisponivelNoDominio('br', '/glossario'), false);
  assert.deepEqual(gate.glossariosPublicados(r), ['en', 'br']);
  assert.ok(TEXTOS_GLOSSARIO['pt-BR'].hubTitulo.length + 9 >= 35 && TEXTOS_GLOSSARIO.en.hubTitulo.length + 9 <= 60);
}

// 5. Edição depois da revisão invalida; revisão mal formada não vale
{
  const edicoes: [string, (g: Glossario) => void][] = [
    ['título', (g) => { g.title += ' '; }], ['descrição', (g) => { g.desc += '.'; }],
    ['uma palavra', (g) => { g.groups[0].words[0][1] += 'x'; }], ['a ordem', (g) => { g.groups[0].words.reverse(); }],
    ['um assunto', (g) => { g.groups[0].cat += 's'; }], ['uma palavra a mais', (g) => { g.groups[0].words.push(['nova', 'new']); }],
  ];
  for (const [nome, editar] of edicoes) {
    const r = raizNova({ en: rev('en') }, (id, g) => { if (id === 'en') editar(g); });
    assert.equal(glossarioPublico(r, 'en'), null, `editar ${nome} depois da revisão fecha a página`);
    assert.deepEqual(gate.glossariosPublicados(r), [], `editar ${nome}: os scripts também fecham`);
  }
  for (const [nome, extra] of [['revisor curto', { revisor: 'ab' }], ['sem revisor', { revisor: '' }], ['data ruim', { data: '10/12/2026' }], ['hash errado', { hash: 'x'.repeat(64) }], ['sem hash', { hash: undefined }]] as [string, Record<string, unknown>][]) {
    const r = raizNova({ en: rev('en', extra) });
    assert.equal(glossarioPublico(r, 'en'), null, `${nome}: não vale`);
    assert.deepEqual(gate.glossariosPublicados(r), [], `${nome}: os scripts também não aceitam`);
  }
  // A revisão de um idioma não vale para outro (o hash inclui o idioma)
  const r = raizNova({ es: rev('en') });
  assert.equal(glossarioPublico(r, 'es'), null, 'a revisão do inglês não publica o espanhol');
}

fs.rmSync(tmp, { recursive: true, force: true });
const total = IDIOMAS_GLOSSARIO.reduce((s, id) => s + contarPalavras(lerGlossario(raiz, id)!), 0);
console.log(`OK: glossário com trava G12: ${IDIOMAS_GLOSSARIO.length} idiomas, ${total} palavras (${comAudio} com áudio), publicados no repositório: ${publicadosReais.length ? publicadosReais.join(', ') : 'nenhum (todos aguardam revisão humana)'}; sem revisão tudo é 404, edição depois da revisão fecha a página.`);
