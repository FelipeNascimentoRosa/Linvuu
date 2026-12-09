// Inventário completo de SEO/GEO dos dois sitemaps (Phase 0 / verificação contínua).
// Uso: node --import tsx scripts/inventario-seo.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { comPerfil, urlAbsolutaEm } from '../src/i18n/locales.ts';
import { alternativosDe, aplicarMeta, carregarDadosMeta, metaDaRota } from '../src/lib/metaRota.ts';

const raiz = path.resolve(import.meta.dirname, '..');
const d = carregarDadosMeta(raiz);
if (!d) throw new Error('Falha ao carregar dados de meta.');
const baseHtml = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');

const IDIOMAS_PT = {
  en: ['inglês', 'ingles', 'english'],
  es: ['espanhol', 'spanish'],
  fr: ['francês', 'frances', 'french'],
  it: ['italiano', 'italian'],
  de: ['alemão', 'alemao', 'german'],
  ru: ['russo', 'russa', 'cirílico', 'russian'],
  br: ['português', 'portugues', 'portuguese'],
};
const IDIOMAS_EN = {
  en: ['english'],
  es: ['spanish'],
  fr: ['french'],
  it: ['italian'],
  de: ['german'],
  ru: ['russian'],
  br: ['portuguese'],
};

function parseSitemap(xmlPath) {
  const xml = fs.readFileSync(xmlPath, 'utf8');
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
    const bloco = m[1];
    const loc = bloco.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '';
    const lastmod = bloco.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? '';
    const hreflangs = [...bloco.matchAll(/hreflang="([^"]+)"/g)].map((x) => x[1]);
    return { loc, lastmod, hreflangs };
  });
}

function extrairTiposJsonLd(html) {
  const tipos = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj['@graph']) {
        for (const item of obj['@graph']) if (item['@type']) tipos.push(item['@type']);
      } else if (obj['@type']) {
        tipos.push(obj['@type']);
      }
    } catch { /* ignore */ }
  }
  return [...new Set(tipos)];
}

const DOMINIOS = [
  { nome: 'linvuu.com.br', perfil: 'br', site: 'https://linvuu.com.br', langEsperado: 'pt-BR', xml: path.join(raiz, 'content', 'sitemaps', 'br.xml') },
  { nome: 'linvuu.com', perfil: 'global', site: 'https://linvuu.com', langEsperado: 'en', xml: path.join(raiz, 'content', 'sitemaps', 'com.xml') },
];

const errosPorTipo = new Map();
const somaErro = (tipo) => errosPorTipo.set(tipo, (errosPorTipo.get(tipo) ?? 0) + 1);
const linhasMd = [
  '# Inventário SEO / GEO — Linvuu',
  '',
  `Gerado em ${new Date().toISOString().slice(0, 10)} por \`scripts/inventario-seo.mjs\`.`,
  '',
];

let totalUrls = 0;
const detalhesPorDominio = [];

for (const dom of DOMINIOS) {
  const entries = parseSitemap(dom.xml);
  const titulosVistos = new Map();
  const descsVistas = new Map();
  const rows = [];

  comPerfil(dom.perfil, () => {
    for (const entry of entries) {
      totalUrls++;
      const u = new URL(entry.loc);
      const pathname = u.pathname;
      const m = metaDaRota(pathname, d);
      const html = aplicarMeta(baseHtml, m, dom.site, d);

      const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
      const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? '';
      const htmlLang = html.match(/<html[^>]*\slang="([^"]*)"/)?.[1] ?? '';
      const altHtml = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)"/g)].map((x) => x[1]);
      const tiposLd = extrairTiposJsonLd(html);

      const decod = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const tText = decod(titulo);
      const dText = decod(desc);

      const errs = [];
      if (m.status !== 200) errs.push(`status=${m.status}`);
      if (m.semIndice) errs.push('noindex');
      if (tText.length > 60) errs.push(`title>60(${tText.length})`);
      if (tText.length < 35) errs.push(`title<35(${tText.length})`);
      if (dText.length < 130 || dText.length > 155) errs.push(`desc!=130-155(${dText.length})`);
      const temReticencias = /…|\.\.\./.test(dText);
      if (temReticencias) errs.push('desc_reticencias');
      if (/^(Ao final|By the end)\b/i.test(dText)) errs.push('desc_template_aula');

      // Nome do idioma ensinado no title para cursos e guias
      const matchGuiaCurso = pathname.match(/^\/(?:curso|gramatica)\/([a-z]{2})(?:\/([a-z0-9-]+))?$/);
      if (matchGuiaCurso) {
        const idCurso = matchGuiaCurso[1];
        const mapa = dom.perfil === 'br' ? IDIOMAS_PT : IDIOMAS_EN;
        const termos = mapa[idCurso] ?? [];
        const tLower = tText.toLowerCase();
        if (termos.length && !termos.some((w) => tLower.includes(w))) {
          errs.push(`title_sem_idioma(${idCurso})`);
        }
      }

      // Mistura de idioma por domínio
      if (htmlLang !== dom.langEsperado) errs.push(`lang=${htmlLang}`);
      if (dom.perfil === 'global') {
        if (/\b(português|inglês|espanhol|francês|italiano|alemão|russo|explicados|grátis|aulas|capítulos|vocabulário)\b/i.test(`${tText} ${dText}`)) {
          errs.push('pt_em_com');
        }
      } else {
        if (/\b(the|and|which)\b.{0,40}\b(is|are|you)\b/i.test(`${tText} ${dText}`) || /\bBrazilian Portuguese\b/i.test(`${tText} ${dText}`)) {
          errs.push('en_em_br');
        }
      }

      if (!entry.lastmod) errs.push('sem_lastmod');

      if (canonical !== entry.loc) errs.push(`canonical!=loc`);

      // Duplicatas
      if (titulosVistos.has(tText)) errs.push(`title_dup(${titulosVistos.get(tText)})`);
      else titulosVistos.set(tText, pathname);

      if (descsVistas.has(dText)) errs.push(`desc_dup(${descsVistas.get(dText)})`);
      else descsVistas.set(dText, pathname);

      for (const e of errs) {
        const chave = e.replace(/\([^)]*\)/g, '');
        somaErro(chave);
      }

      rows.push({
        url: entry.loc,
        tLen: tText.length,
        tText,
        dLen: dText.length,
        temReticencias,
        dText,
        canonical,
        hreflang: altHtml.join(', ') || '—',
        htmlLang,
        tiposLd: tiposLd.join(', ') || '—',
        lastmod: entry.lastmod || '—',
        emSitemap: 'sim',
        errs,
      });
    }
  });

  detalhesPorDominio.push({ dom, rows });
}

const totalErros = [...errosPorTipo.values()].reduce((a, b) => a + b, 0);
linhasMd.push('## Resumo de erros', '');
linhasMd.push(`- URLs nos sitemaps: **${totalUrls}** (${detalhesPorDominio.map((x) => `${x.dom.nome}: ${x.rows.length}`).join(' · ')})`);
linhasMd.push(`- Total de ocorrências de erro: **${totalErros}**`, '');
if (errosPorTipo.size) {
  linhasMd.push('| Tipo de erro | Ocorrências |', '|---|---|');
  for (const [k, v] of [...errosPorTipo.entries()].sort((a, b) => b[1] - a[1])) {
    linhasMd.push(`| \`${k}\` | ${v} |`);
  }
  linhasMd.push('');
}

const escMd = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

for (const { dom, rows } of detalhesPorDominio) {
  linhasMd.push(`## ${dom.nome} (${rows.length} URLs)`, '');
  linhasMd.push('| URL | Title (chars) | Desc (chars) | "…" | Canonical | Hreflang | lang | JSON-LD | lastmod | Sitemap | Erros |');
  linhasMd.push('|---|---:|---:|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const uPath = new URL(r.url).pathname;
    linhasMd.push(`| \`${uPath}\` | ${r.tLen} — ${escMd(r.tText)} | ${r.dLen} — ${escMd(r.dText)} | ${r.temReticencias ? 'sim' : 'não'} | ${r.canonical === r.url ? 'self' : escMd(r.canonical)} | ${escMd(r.hreflang)} | ${r.htmlLang} | ${escMd(r.tiposLd)} | ${r.lastmod} | ${r.emSitemap} | ${r.errs.length ? escMd(r.errs.join(', ')) : 'OK'} |`);
  }
  linhasMd.push('');
}

fs.writeFileSync(path.join(raiz, 'seo-inventario.md'), linhasMd.join('\n'), 'utf8');
console.log(`Inventário salvo em seo-inventario.md (${totalUrls} URLs, ${totalErros} erros):`);
for (const [k, v] of [...errosPorTipo.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  - ${k}: ${v}`);
}
if (process.argv.includes('--check') && totalErros > 0) process.exit(1);
