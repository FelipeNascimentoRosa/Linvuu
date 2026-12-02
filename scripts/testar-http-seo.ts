import assert from 'node:assert/strict';
import { redirecionamentoDeDominio } from '../server/dominio.ts';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { carregarDadosMeta, metaDaRota } from '../src/lib/metaRota.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
import { LOCALES_POR_PERFIL, caminhoEm, comPerfil, urlAbsolutaEm, type Perfil } from '../src/i18n/locales.ts';

const HOST: Record<Perfil, string> = { br: 'linvuu.com.br', global: 'linvuu.com' };

// Servidor local sem credenciais de produção. Somente GET de páginas, nunca pagamento ou gravação.
const port = '3937';
const origin = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], {
  env: { ...process.env, NODE_ENV: 'production', PORT: port }, stdio: ['ignore', 'ignore', 'pipe'],
});
let log = '';
child.stderr.on('data', b => { log = (log + String(b)).slice(-2000); });
const d = carregarDadosMeta(process.cwd());
assert.ok(d);
let verificados = 0, redirecionados = 0;
try {
  let pronto = false;
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(origin + '/healthz')).ok) { pronto = true; break; } } catch { /* servidor iniciando */ }
    await new Promise(r => setTimeout(r, 100));
  }
  assert.ok(pronto, log);
  // Cada idioma é verificado no domínio onde mora, com o Host real (o servidor decide o perfil pelo Host).
  const alvos: { host: string; p: string; perfil: Perfil; codigo: string }[] = [];
  for (const [perfil, loc] of LOCALES_POR_PERFIL) comPerfil(perfil, () => {
    const cam = (r: string) => alvos.push({ host: HOST[perfil], p: caminhoEm(loc.codigo, r), perfil, codigo: loc.codigo });
    for (const c of d.cursos) {
      cam(`/curso/${c.id}`);
      for (let n = 1; n <= d.indice[c.id].total; n++) cam(`/curso/${c.id}/dia/${n}`);
      cam(`/curso/${c.id}/dia/0`); cam(`/curso/${c.id}/dia/${d.indice[c.id].total + 1}`);
    }
    for (const r of ['/', '/cursos', '/assinatura', '/entrar', '/cadastro', '/livros', '/sobre', '/contato', '/ex-alunos-udemy', '/privacidade', '/termos', '/livro/gramatica-ru', '/materiais-gratuitos', '/materiais-gratuitos/alfabeto-russo', '/materiais-gratuitos/alfabeto-alemao', '/materiais-gratuitos/alfabeto-frances', '/materiais-gratuitos/alfabeto-italiano', '/materiais-gratuitos/alfabeto-espanhol', '/materiais-gratuitos/alfabeto-klingon', '/nao-existe-auditoria']) cam(r);
    for (const [id, book] of Object.entries(d.livros)) {
      cam(`/livros/${id}`);
      for (const n of Object.keys(book.caps)) cam(`/livros/${id}/capitulo/${n}`);
    }
  });
  // fetch() ignora o cabeçalho Host; http.request o envia de verdade (é ele que escolhe o domínio no servidor).
  const get = (host: string, p: string) => new Promise<{ status: number; headers: { get: (k: string) => string | null }; text: () => Promise<string>; arrayBuffer: () => Promise<void> }>((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: Number(port), path: p, headers: { host } }, (res) => {
      const partes: Buffer[] = [];
      res.on('data', (b) => partes.push(b));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: { get: (k) => { const v = res.headers[k.toLowerCase()]; return Array.isArray(v) ? v.join(', ') : v ?? null; } }, text: async () => Buffer.concat(partes).toString('utf8'), arrayBuffer: async () => undefined }));
    }).on('error', reject);
  });
  let cursor = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (cursor < alvos.length) {
      const { host, p, perfil, codigo } = alvos[cursor++];
      const r = await get(host, p);
      if (indisponivelNoDominio(perfil, p)) {
        // Conteúdo do outro domínio: um único 301 para o endereço certo; sem destino, 404.
        const destino = redirecionamentoDeDominio(host, p.split('?')[0], p.split('?')[1] ?? '');
        assert.equal(r.status, destino ? 301 : 404, `${host}${p}`);
        assert.equal(r.headers.get('location'), destino, `${host}${p}: destino do redirecionamento`);
        await r.arrayBuffer();
      } else {
        const m = comPerfil(perfil, () => metaDaRota(p, d));
        assert.equal(r.status, m.status, `${host}${p}`);
        assert.ok(r.headers.get('content-type')?.includes('text/html'), p);
        const body = await r.text();
        assert.equal(body.includes('name="robots" content="noindex"'), !!m.semIndice, `${host}${p} semIndice=${m.semIndice} status=${r.status}`);
        assert.ok(body.includes(`rel="canonical" href="${urlAbsolutaEm(m.locale!.codigo, m.caminho)}"`), `${host}${p}`);
        assert.equal(m.locale!.codigo, codigo, `${host}${p}: o idioma vem do endereço`);
        // no .com não sobra nenhum link para a estrutura antiga /en
        if (perfil === 'global') assert.ok(!/rel="canonical" href="https:\/\/linvuu\.com\/en(\/|")/.test(body), `${host}${p}`);
      }
      verificados++;
    }
  }));
  // Estrutura antiga e variantes de host: redirecionamento permanente e sem cadeia
  const regras: [string, string, string][] = [
    ['linvuu.com', '/en', 'https://linvuu.com/'], ['linvuu.com', '/en/cursos', 'https://linvuu.com/cursos'],
    ['www.linvuu.com', '/curso/ru', 'https://linvuu.com/curso/ru'], ['www.linvuu.com.br', '/cursos', 'https://linvuu.com.br/cursos'],
  ];
  for (const [host, p, destino] of regras) {
    const r = await get(host, p);
    assert.equal(r.status, 301, `${host}${p}`);
    assert.equal(r.headers.get('location'), destino, `${host}${p}`);
    await r.arrayBuffer(); redirecionados++;
  }
  // Um sitemap por dominio, so em /sitemap.xml: cada Host recebe o proprio e nenhum nome auxiliar existe.
  for (const host of ['linvuu.com', 'linvuu.com.br']) {
    const nome = 'sitemap.xml';
    const r = await get(host, `/${nome}`);
    assert.equal(r.status, 200, `${host}/${nome}`);
    assert.match(r.headers.get('content-type') ?? '', /application\/xml/);
    const sm = await r.text();
    const locs = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => new URL(x[1]).hostname);
    assert.ok(locs.length >= 10, `${host}: sitemap com ${locs.length} URLs`);
    assert.ok(locs.every((h) => h === host), `${host}: sitemap so com URLs do proprio dominio`);
    for (const [, alvo] of sm.matchAll(/<xhtml:link[^>]*href="([^"]+)"/g)) {
      const url = new URL(alvo);
      assert.ok(['linvuu.com', 'linvuu.com.br'].includes(url.hostname));
      const resposta = await get(url.hostname, url.pathname);
      assert.equal(resposta.status, 200, `alternativa deve responder 200: ${alvo}`);
      const html = await resposta.text();
      assert.ok(!html.includes('name="robots" content="noindex"'), `alternativa indexável: ${alvo}`);
      assert.ok(html.includes(`rel="canonical" href="${alvo}"`), `canonical da alternativa: ${alvo}`);
    }
    for (const interno of ['/robots-global.txt', '/robots-global.txt.br', '/llms-global.txt', '/llms-global.txt.br', '/llms-full-global.txt', '/llms-full-global.txt.br', '/prerender/br/index.html', '/prerender/global/index.html', '/prerender/%67lobal/index.html', '/%73itemap.xml', '/%72obots.txt', '/%6clms.txt']) {
      assert.equal((await get(host, interno)).status, 404, `${host}: artefato auxiliar bloqueado ${interno}`);
    }
    const legado = await get(host, '/sitemap.xml');
    assert.equal(legado.status, 200, `${host}: endereco historico continua disponivel`);
    assert.match(legado.headers.get('content-type') ?? '', /application\/xml/);
    assert.equal(await legado.text(), sm, `${host}: sitemap historico e exclusivo identicos`);
    const rb = await (await get(host, '/robots.txt')).text();
    for (const rota of ['/entrar', '/cadastro']) {
      assert.ok(!rb.split(/\r?\n/).includes(`Disallow: ${rota}`), `${host}: Googlebot pode ler o noindex de ${rota}`);
      assert.ok(!sm.includes(`<loc>https://${host}${rota}`), `${host}: autenticação fora do sitemap`);
      for (const sufixo of ['', '?proximo=/gramatica/fr']) {
        const resposta = await get(host, rota + sufixo);
        assert.equal(resposta.status, 200, `${host}${rota}${sufixo}: autenticação disponível`);
        assert.match(await resposta.text(), /<meta name="robots" content="noindex"/, `${host}${rota}${sufixo}: noindex no HTML servido`);
      }
    }
    const mapasDeclarados = [...rb.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    assert.deepEqual(mapasDeclarados, [`https://${host}/sitemap.xml`], `${host}: robots aponta apenas para o sitemap canônico`);
  }
  // llms.txt: cada domínio entrega o seu e só lista URLs do próprio domínio
  for (const [host, outro] of [['linvuu.com', 'linvuu.com.br'], ['linvuu.com.br', 'linvuu.com']]) {
    const completo = await get(host, '/llms-full.txt');
    assert.equal(completo.status, 200, `${host}/llms-full.txt`);
    assert.match(completo.headers.get('content-type') ?? '', /text\/plain/);
    const textoCompleto = await completo.text();
    assert.ok(textoCompleto.includes(host === 'linvuu.com' ? '# Course syllabuses' : '# Ementas dos cursos'));
    const r = await get(host, '/llms.txt');
    assert.equal(r.status, 200, `${host}/llms.txt`);
    const t = await r.text();
    assert.ok(t.includes(`https://${host}/`), `${host}: llms.txt cita o próprio domínio`);
    const proprias = [...t.matchAll(/https:\/\/(linvuu\.com(?:\.br)?)\//g)].filter((x) => x[1] === host).length;
    assert.ok(proprias >= 5, `${host}: llms.txt com links próprios`);
    // Desde 13/11/2026 o llms.txt é gerado das mesmas listas do sitemap: o .com lista espanhol e alemão (completos em inglês)
    // e não lista o italiano (0 de 248 explicadas em inglês). Links em Markdown, como pede a regra llms-txt do Lighthouse.
    if (host === 'linvuu.com') { assert.ok(!/\/curso\/it\b/.test(t), 'linvuu.com/llms.txt não lista o italiano'); assert.ok(/\/curso\/es\b/.test(t) && /\/curso\/de\b/.test(t), 'linvuu.com/llms.txt lista espanhol e alemão'); }
    assert.ok(/\[[^\]]+\]\(https:\/\/[^)]+\)/.test(t), `${host}: llms.txt com links em Markdown`);
  }
  for (const [p, target] of [['/preco', '/assinatura'], ['/metodo', '/#metodo']]) {
    const r = await get('linvuu.com.br', p);
    assert.equal(r.status, 301, p);
    assert.equal(r.headers.get('location'), target, p);
    await r.arrayBuffer();
  }
  // Dados estruturados de leitura por máquina: Product, Article e ItemList, por domínio, sem vazar idioma nem moeda.
  const contagem: Record<Perfil, Record<string, number>> = { br: { Product: 0, Article: 0, ItemList: 0 }, global: { Product: 0, Article: 0, ItemList: 0 } };
  for (const perfil of ['br', 'global'] as const) {
    const host = HOST[perfil], moeda = perfil === 'br' ? 'BRL' : 'USD', lingua = perfil === 'br' ? 'pt-BR' : 'en';
    const sm = await (await get(host, '/sitemap.xml')).text();
    for (const [, loc] of sm.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)) {
      const html = await (await get(host, loc || '/')).text();
      const blocos = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));
      const nos = blocos.flatMap(b => (b['@graph'] ?? [b]) as Record<string, any>[]);
      const tipos = new Set(nos.map(n => n['@type']));
      for (const t of ['Product', 'Article', 'ItemList']) if (tipos.has(t)) contagem[perfil][t]++;
      for (const n of nos) {
        if (n['@type'] === 'Article') {
          assert.equal(n.inLanguage, lingua, `${host}${loc}: Article com idioma do domínio`);
          assert.ok(n.headline && n.description && n.publisher && n.author?.length && n.mainEntityOfPage?.['@id']?.startsWith(`https://${host}`), `${host}${loc}: Article completo`);
          if (n.dateModified) assert.match(n.dateModified, /^\d{4}-\d{2}-\d{2}$/, `${host}${loc}: dateModified válido`);
        }
        if (n['@type'] === 'Product') for (const o of n.offers) assert.equal(o.priceCurrency, moeda, `${host}${loc}: moeda do domínio`);
        if (n['@type'] === 'ItemList') for (const it of n.itemListElement) assert.ok(String(it.url ?? it.item?.url).startsWith(`https://${host}`), `${host}${loc}: item da lista no domínio`);
      }
    }
    assert.ok(contagem[perfil].Product >= 2 && contagem[perfil].Article >= 8 && contagem[perfil].ItemList >= 3, `${host}: Product/Article/ItemList presentes`);
  }
  // FAQ da home com as condições comerciais: de 8 a 10 perguntas, todas também no FAQPage do JSON-LD, com os valores do domínio.
  for (const [host, minimo, esperado] of [['linvuu.com.br', 10, ['R$ 598,80', 'R$ 49,90', 'R$ 500', 'R$ 59,90', 'R$ 179', 'FUNDADORES', 'R$ 29,95', '7 dias']], ['linvuu.com', 9, ['US$149.00', 'US$19.99', '7 days']]] as const) {
    const home = await (await get(host, '/')).text();
    const faq = home.slice(home.indexOf('id="faq"'));
    const detalhes = (faq.match(/<details/g) ?? []).length;
    assert.ok(detalhes >= 8 && detalhes <= minimo, `${host}: FAQ com ${detalhes} perguntas (esperado 8 a ${minimo})`);
    for (const v of esperado) assert.ok(faq.includes(v), `${host}: o FAQ cita ${v}`);
    const ld = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).flat();
    const perguntas = ld.find((n) => n['@type'] === 'FAQPage')?.mainEntity ?? [];
    assert.equal(perguntas.length, detalhes, `${host}: FAQPage com a mesma contagem do FAQ visível`);
  }
  // Home no HTML servido (auditoria de 01/12/2026): nomes nativos preenchidos nos seis cards, nenhum passo do diagnóstico gravado
  // no pré-render e nenhum link de aulas de russo ao vivo na seção do comparativo (o idioma inicial da home não é o russo).
  for (const host of ['linvuu.com.br', 'linvuu.com']) {
    const home = await (await get(host, '/')).text();
    const nativos = [...home.matchAll(/<span class="lv-nativo"[^>]*>([\s\S]*?)<\/span>/g)].map((m) => m[1].replace(/&nbsp;|\u00a0/g, '').trim());
    if (host === 'linvuu.com.br') assert.ok(nativos.length === 6 && nativos.every(Boolean), `${host}: seis nomes nativos preenchidos (achou ${JSON.stringify(nativos)})`);
    assert.ok(!/(Passo|Step) \d de? ?\d/.test(home), `${host}: o pré-render não grava passo do diagnóstico`);
    assert.ok(!/90-second check|Diagnóstico rápido ·/.test(home), `${host}: o diálogo fechado não entra no HTML`);
    // O link das aulas de russo ao vivo fica só na linha do card de russo (contexto certo), não na seção do comparativo.
    const russo = [...home.matchAll(/href="\/russo-online"/g)].map((m) => m.index ?? 0);
    assert.equal(russo.length, 1, `${host}: um único link para /russo-online na home`);
    assert.ok(home.slice(Math.max(0, russo[0] - 300), russo[0]).includes('catalogo-livro'), `${host}: o link de russo ao vivo está na linha do card de russo`);
  }
  console.log(JSON.stringify({ paginasHttp: verificados, redirecionados, aliases: 2, schemaPorDominio: contagem, resultado: 'conforme' }));
} finally {
  child.kill();
}
