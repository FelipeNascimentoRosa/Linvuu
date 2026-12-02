import assert from 'node:assert/strict';
import { redirecionamentoDeDominio } from '../server/dominio.ts';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { alternativosDe, carregarDadosMeta, metaDaRota } from '../src/lib/metaRota.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
import { LOCALES_POR_PERFIL, caminhoEm, comPerfil, urlAbsolutaEm, type Perfil } from '../src/i18n/locales.ts';

const entidades: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodificar = (text: string) => text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, chave: string) =>
  chave.startsWith('#') ? String.fromCodePoint(Number(chave.replace(/^#x/i, '0x').replace(/^#/, ''))) : entidades[chave.toLowerCase()]);
const textoVisivel = (html: string) => decodificar(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
const atributos = (tag: string) => Object.fromEntries(
  [...tag.matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(([, nome, aspasDuplas, aspasSimples]) => [nome.toLowerCase(), decodificar(aspasDuplas ?? aspasSimples)]),
);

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
  // Os 26 legados do relatório mais as variantes de assinatura. O destino esperado é explícito.
  for (const [prefixo, caminhos] of [
    ['en', ['', '/cadastro', '/curso/br', '/curso/de', '/curso/en', '/curso/es', '/curso/fr', '/curso/it', '/curso/ru', '/portugues', '/privacidade', '/termos', '/assinatura', '/assinatura?plano=anual']],
    ['es', ['', '/cadastro', '/curso/br', '/curso/de', '/curso/de/dia/1', '/curso/en', '/curso/es', '/curso/fr', '/curso/it', '/curso/ru', '/curso/ru/dia/1', '/portugues', '/privacidade', '/termos']],
  ] as const) {
    for (const caminho of caminhos) {
      const vaiAoCom = caminho === '/portugues' || caminho === '/curso/br' || (prefixo === 'en' && caminho !== '/curso/en');
      const destino = caminho === '/portugues' ? '/curso/br' : caminho || '/';
      regras.push(['linvuu.com.br', `/${prefixo}${caminho}`, `https://${vaiAoCom ? HOST.global : HOST.br}${destino}`]);
    }
  }
  regras.push(
    [HOST.global, '/curso/en', `https://${HOST.br}/curso/en`],
    [HOST.br, '/en/curso/en?origem=legado', `https://${HOST.br}/curso/en?origem=legado`],
    [HOST.global, '/livros/ru', `https://${HOST.br}/livros/ru`],
    [HOST.global, '/materiais-gratuitos/alfabeto-russo', `https://${HOST.br}/materiais-gratuitos/alfabeto-russo`],
    [HOST.global, '/gramatica/en/present-perfect', `https://${HOST.br}/gramatica/en/present-perfect`],
  );
  for (const [host, p, destino] of regras) {
    const r = await get(host, p);
    assert.equal(r.status, 301, `${host}${p}`);
    assert.equal(r.headers.get('location'), destino, `${host}${p}`);
    await r.arrayBuffer();
    const url = new URL(destino);
    const final = await get(url.hostname, url.pathname + url.search);
    assert.equal(final.status, 200, `${host}${p}: destino final sem novo salto`);
    await final.arrayBuffer();
    redirecionados++;
  }
  // Um sitemap por dominio, so em /sitemap.xml: cada Host recebe o proprio e nenhum nome auxiliar existe.
  const sitemapPorUrl = new Map<string, string[]>();
  const origensPorUrl = new Map<string, Set<string>>();
  for (const host of ['linvuu.com', 'linvuu.com.br']) {
    const nome = 'sitemap.xml';
    const r = await get(host, `/${nome}`);
    assert.equal(r.status, 200, `${host}/${nome}`);
    assert.match(r.headers.get('content-type') ?? '', /application\/xml/);
    const sm = await r.text();
    const mapas = [...sm.matchAll(/<url><loc>(.*?)<\/loc>([\s\S]*?)<\/url>/g)];
    assert.equal(mapas.length, host === HOST.br ? 57 : 30, `${host}: tamanho do sitemap`);
    const urls = new Set(mapas.map(([, url]) => url));
    assert.equal(urls.size, mapas.length, `${host}: sitemap sem duplicatas`);
    for (const [, alvo, anotacoes] of mapas) {
      const url = new URL(alvo);
      assert.equal(url.origin, `https://${host}`);
      const resposta = await get(host, url.pathname);
      assert.equal(resposta.status, 200, `${alvo}: URL indexável deve responder 200`);
      const html = await resposta.text();
      const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
      const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => atributos(tag));
      const diretrizes = metas.filter(x => /^(robots|googlebot)$/i.test(x.name)).map(x => x.content);
      diretrizes.push(resposta.headers.get('x-robots-tag') ?? '');
      assert.ok(diretrizes.every(x => !/\bnoindex\b/i.test(x)), `URL indexável: ${alvo}`);
      const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => atributos(tag));
      const canonicas = links.filter(x => x.rel?.toLowerCase().split(/\s+/).includes('canonical')).map(x => x.href);
      assert.deepEqual(canonicas, [alvo], `${alvo}: canonical absoluto e único`);
      const xml = [...anotacoes.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => `${lang}=${href}`).sort();
      const servido = links.filter(x => x.rel === 'alternate' && 'hreflang' in x)
        .map(x => `${x.hreflang}=${x.href}`).sort();
      const perfil = host === HOST.br ? 'br' : 'global';
      const esperado = comPerfil(perfil, () => alternativosDe(metaDaRota(url.pathname, d), url.origin, d))
        .map(x => `${x.hreflang}=${x.href}`).sort();
      assert.deepEqual(servido, esperado, `${alvo}: alternates somente onde há equivalência`);
      assert.deepEqual(xml, servido, `${alvo}: hreflang XML e HTML`);
      sitemapPorUrl.set(alvo, xml);
      for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
        const href = atributos(tag).href;
        if (!href) continue;
        const destino = new URL(href, alvo);
        destino.hash = '';
        destino.search = '';
        if (destino.href === alvo || !urls.has(destino.href)) continue;
        const origens = origensPorUrl.get(destino.href) ?? new Set<string>();
        origens.add(alvo);
        origensPorUrl.set(destino.href, origens);
      }
    }
    for (const interno of ['/robots-global.txt', '/robots-global.txt.br', '/llms-global.txt', '/llms-global.txt.br', '/llms-full-global.txt', '/llms-full-global.txt.br', '/prerender/br/index.html', '/prerender/global/index.html', '/prerender/%67lobal/index.html', '/%73itemap.xml', '/%72obots.txt', '/%6clms.txt']) {
      assert.equal((await get(host, interno)).status, 404, `${host}: artefato auxiliar bloqueado ${interno}`);
    }
    const legado = await get(host, '/sitemap.xml');
    assert.equal(legado.status, 200, `${host}: endereco historico continua disponivel`);
    assert.match(legado.headers.get('content-type') ?? '', /application\/xml/);
    assert.equal(await legado.text(), sm, `${host}: sitemap historico e exclusivo identicos`);
    const rb = await (await get(host, '/robots.txt')).text();
    const mapasDeclarados = [...rb.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    assert.deepEqual(mapasDeclarados, [`https://${host}/sitemap.xml`], `${host}: robots aponta apenas para o sitemap canônico`);
  }
  let exclusivos = 0;
  let membrosDosPares = 0;
  for (const [url, alternates] of sitemapPorUrl) {
    assert.ok((origensPorUrl.get(url)?.size ?? 0) >= 3, `${url}: mínimo de 3 páginas de origem no mesmo domínio`);
    if (!alternates.length) { exclusivos++; continue; }
    membrosDosPares++;
    const cluster = new Map(alternates.map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
    assert.equal(alternates.length, 3, `${url}: pt-BR, en e x-default`);
    assert.equal(cluster.get('x-default'), cluster.get('en'), `${url}: x-default internacional`);
    for (const idioma of ['pt-BR', 'en']) {
      const destino = cluster.get(idioma);
      assert.ok(destino, `${url}: falta ${idioma}`);
      const host = idioma === 'pt-BR' ? HOST.br : HOST.global;
      assert.equal(destino, `https://${host}${new URL(url).pathname}`, `${url}: equivalente real em ${idioma}`);
      assert.deepEqual(sitemapPorUrl.get(destino), alternates, `${url}: cluster recíproco para ${destino}`);
    }
  }
  assert.equal(membrosDosPares, 48, '24 pares reais de hreflang');
  assert.equal(exclusivos, 39, '39 URLs exclusivas sem alternates');
  console.log('Sitemaps HTTP: 87 canônicas, 24 pares recíprocos, 39 exclusivas e ≥ 3 origens por URL.');
  for (const [idioma, slug, dia] of [['de', 'der-die-das', 9], ['es', 'falsos-amigos', 31], ['en', 'present-perfect', 117]] as const) {
    const p = `/gramatica/${idioma}/${slug}`;
    const html = await (await get(HOST.br, p)).text();
    assert.ok(/<a\b[^>]*\bhref="\/assinatura"[^>]*>Ver planos de assinatura<\/a>/.test(html), `${p}: CTA público no HTML servido`);
    assert.ok(!html.includes(`href="/curso/${idioma}/dia/${dia}"`), `${p}: sem href pago no HTML servido`);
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
  // FAQ da home com as condições comerciais: contagem, texto e ordem idênticos ao FAQPage, com os valores do domínio.
  for (const [host, total, esperado] of [['linvuu.com.br', 10, ['R$ 598,80', 'R$ 49,90', 'R$ 500', 'R$ 59,90', 'R$ 179', 'FUNDADORES', 'R$ 29,95', '7 dias']], ['linvuu.com', 9, ['US$149.00', 'US$19.99', '7 days']]] as const) {
    const home = await (await get(host, '/')).text();
    const faq = home.match(/<section\b[^>]*\bid="faq"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
    const visiveis = [...faq.matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
      .map(([, pergunta, resposta]) => [textoVisivel(pergunta), textoVisivel(resposta)]);
    assert.equal(visiveis.length, total, `${host}: contagem do FAQ visível`);
    for (const v of esperado) assert.ok(faq.includes(v), `${host}: o FAQ cita ${v}`);
    const ld = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).flat();
    const faqs = ld.filter(n => n['@type'] === 'FAQPage');
    assert.equal(faqs.length, 1, `${host}: um FAQPage na home`);
    const estruturadas = faqs[0].mainEntity.map((p: { name: string; acceptedAnswer: { text: string } }) =>
      [textoVisivel(p.name), textoVisivel(p.acceptedAnswer.text)]);
    assert.deepEqual(estruturadas, visiveis, `${host}: texto e ordem do FAQPage iguais ao FAQ visível`);
    console.log(`${host}: ${total}/${total} pares de pergunta e resposta na ordem do HTML servido.`);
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
