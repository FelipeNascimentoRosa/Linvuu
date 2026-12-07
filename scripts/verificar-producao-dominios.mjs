// Verifica a produção separadamente por domínio (linvuu.com.br e linvuu.com):
// saúde, robots.txt + sitemap.xml, llms.txt, HTML público (lang/canonical/indexação) e /.well-known/assetlinks.json.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DOMINIOS_VALIDOS = ['linvuu.com.br', 'linvuu.com'];
const arg = process.argv[2]?.trim();
if (arg && !DOMINIOS_VALIDOS.includes(arg)) {
  console.error(`Domínio inválido: ${arg}. Use linvuu.com.br ou linvuu.com.`);
  process.exit(2);
}
const dominios = arg ? [arg] : DOMINIOS_VALIDOS;
const robotsBin = process.env.GOOGLE_ROBOTS_BIN?.trim() || '';

async function buscar(url, tentativas = 3) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'Linvuu-Monitor/1.0' },
        signal: AbortSignal.timeout(30000),
      });
      if (res.status >= 500 && i + 1 < tentativas) {
        await new Promise((r) => setTimeout(r, 5000));
        continue;
      }
      return res;
    } catch (err) {
      ultimoErro = err;
      if (i + 1 < tentativas) await new Promise((r) => setTimeout(r, 5000));
    }
  }
  throw ultimoErro;
}

function validarRobotsComBinario(site, corpo) {
  if (!robotsBin) return;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'linvuu-robots-live-'));
  const arq = path.join(dir, 'robots.txt');
  try {
    fs.writeFileSync(arq, corpo, 'utf8');
    const casos = [
      [`${site}/`, true],
      [`${site}/api/gramatica/ru`, true],
      [`${site}/conta`, false],
      [`${site}/api/billing/checkout`, false],
      [`${site}/admin/painel`, false],
    ];
    for (const [url, permitido] of casos) {
      const r = spawnSync(robotsBin, [arq, 'Googlebot', url], { encoding: 'utf8', timeout: 10000 });
      assert.ifError(r.error);
      assert.equal(r.status, permitido ? 0 : 1, `${url}: Googlebot parser retornou ${r.status}`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

for (const dominio of dominios) {
  const site = `https://${dominio}`;
  const lang = dominio === 'linvuu.com' ? 'en' : 'pt-BR';
  const outro = dominio === 'linvuu.com' ? 'https://linvuu.com.br' : 'https://linvuu.com';
  const regexOutro = dominio === 'linvuu.com' ? /https?:\/\/linvuu\.com\.br\b/i : /https?:\/\/linvuu\.com(?!\.br)\b/i;

  // 1. Saúde e prontidão
  for (const rota of ['/healthz', '/readyz']) {
    const r = await buscar(`${site}${rota}`);
    assert.equal(r.status, 200, `${site}${rota} retornou ${r.status}`);
    const j = await r.json();
    assert.equal(j.ok, true, `${site}${rota} sem ok: true`);
  }

  // 2. robots.txt separado por domínio
  const rb = await buscar(`${site}/robots.txt`);
  assert.equal(rb.status, 200, `${site}/robots.txt retornou ${rb.status}`);
  assert.match(rb.headers.get('content-type') ?? '', /^text\/plain/i, `${site}/robots.txt content-type`);
  const rbTexto = await rb.text();
  const sitemaps = [...rbTexto.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  assert.deepEqual(sitemaps, [`${site}/sitemap.xml`], `${site}/robots.txt Sitemap deve ser só o próprio domínio`);
  assert.doesNotMatch(rbTexto, regexOutro, `${site}/robots.txt não deve vazar referência a ${outro}`);
  for (const regra of ['User-agent: *', 'User-agent: Googlebot', 'Allow: /', 'Disallow: /conta$', 'Disallow: /api/', 'Disallow: /admin/']) {
    assert.ok(rbTexto.includes(regra), `${site}/robots.txt falta regra: ${regra}`);
  }
  validarRobotsComBinario(site, rbTexto);

  // 3. sitemap.xml separado por domínio
  const sm = await buscar(`${site}/sitemap.xml`);
  assert.equal(sm.status, 200, `${site}/sitemap.xml retornou ${sm.status}`);
  const smTexto = await sm.text();
  assert.ok(smTexto.includes('xmlns:xhtml='), `${site}/sitemap.xml falta xmlns:xhtml`);
  const locs = [...smTexto.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length > 0, `${site}/sitemap.xml vazio`);
  for (const u of locs) {
    assert.equal(new URL(u).origin, site, `${site}/sitemap.xml contém URL de outro domínio: ${u}`);
  }

  // 4. llms.txt
  const llms = await buscar(`${site}/llms.txt`);
  assert.equal(llms.status, 200, `${site}/llms.txt retornou ${llms.status}`);
  const llmsTexto = await llms.text();
  assert.ok(llmsTexto.trim().length > 0, `${site}/llms.txt vazio`);
  assert.ok(llmsTexto.includes(site), `${site}/llms.txt deve mencionar ${site}`);

  // 5. HTML público da home: lang, canonical e sem noindex
  const home = await buscar(`${site}/`);
  assert.equal(home.status, 200, `${site}/ retornou ${home.status}`);
  const html = await home.text();
  assert.match(html, new RegExp(`<html[^>]+lang="${lang}"`, 'i'), `${site}/ sem lang="${lang}"`);
  assert.match(html, new RegExp(`<link[^>]+rel="canonical"[^>]+href="${site}/?"`, 'i'), `${site}/ canonical incorreto`);
  assert.doesNotMatch(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, `${site}/ não pode ter noindex`);

  // 6. /.well-known/assetlinks.json para App Links do Android
  const al = await buscar(`${site}/.well-known/assetlinks.json`);
  assert.equal(al.status, 200, `${site}/.well-known/assetlinks.json retornou ${al.status}`);
  const alJson = await al.json();
  assert.ok(Array.isArray(alJson) && alJson.length >= 1, `${site}/.well-known/assetlinks.json vazio`);
  for (const item of alJson) {
    assert.ok(Array.isArray(item.relation) && item.relation.includes('delegate_permission/common.handle_all_urls'));
    assert.equal(item.target?.namespace, 'android_app');
    assert.ok(typeof item.target?.package_name === 'string' && item.target.package_name.startsWith('com.linvuu.app'));
    const fps = item.target?.sha256_cert_fingerprints;
    assert.ok(Array.isArray(fps) && fps.length >= 1);
    for (const fp of fps) {
      assert.match(fp, /^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/);
    }
  }

  console.log(`OK ${dominio}: healthz, readyz, robots.txt, sitemap.xml (${locs.length} URLs), llms.txt, HTML (${lang}) e assetlinks.json (${alJson.map((x) => x.target.package_name).join(', ')})`);
}
