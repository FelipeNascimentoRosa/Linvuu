import { praticas } from '../src/lib/guiasPratica.ts';
import { perguntasDaHome } from '../src/lib/perguntasHome.ts';
// Validação em CI do Lote 3 (GEO fundacional):
// - GEO-07 / GEO-08: /llms.txt e /llms-full.txt versionados, com política estrita de livros por domínio
//   (.com só /livros/br; .com.br só os 6 livros em português);
// - GEO-10: política explícita de bots de busca e IA no /robots.txt dos dois domínios;
// - GEO-13 / GEO-14: bloco citável autocontido em /llms.txt e no HTML servido de /;
// - GEO-22: consenso de preços entre src/config/planos.ts, /llms.txt, HTML servido e JSON-LD.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import http from 'node:http';
import {
  CENTAVOS,
  CENTAVOS_USD,
  FUNDADORES,
  PRECOS,
  PRECO_ANUAL,
  PRECO_ANUAL_PIX,
  PRECO_MENSAL,
  PRECO_PLUS,
  precoSchema,
} from '../src/config/planos.ts';
import { SITE_GLOBAL_URL, SITE_URL } from '../src/config/site.ts';

const BOTS_ESPERADOS = [
  '*',
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Google-Extended',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot-Extended',
] as const;

const LIVROS_BR = ['de', 'en', 'es', 'fr', 'it', 'ru'] as const;
const PRECOS_LEGADOS = [/R\$\s*139\b/, /R\$\s*417\b/, /R\$\s*291\b/];

process.env.NODE_ENV = 'production';
const { criarApp } = await import('../server/app.ts');
const server = criarApp().listen(0, '127.0.0.1');
await once(server, 'listening');
const endereco = server.address();
assert.ok(endereco && typeof endereco !== 'string');
const porta = endereco.port;

function get(host: string, rota: string): Promise<{ status?: number; corpo: string; contentType: string }> {
  return new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port: porta, path: rota, headers: { host } }, (res) => {
      let corpo = '';
      res.setEncoding('utf8');
      res.on('data', (parte) => { corpo += parte; });
      res.on('error', reject);
      res.on('end', () => resolve({
        status: res.statusCode,
        corpo,
        contentType: String(res.headers['content-type'] ?? ''),
      }));
    }).on('error', reject);
  });
}

function secao(texto: string, titulo: string): string {
  const m = texto.match(new RegExp(`## ${titulo}\\r?\\n([\\s\\S]*?)(?:\\r?\\n## |$)`));
  assert.ok(m, `seção "## ${titulo}" presente`);
  return m[1].trim();
}

function ofertasDeJsonLd(html: string): { price?: string | number; priceCurrency?: string }[] {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0, 'HTML contém JSON-LD');
  const achadas: { price?: string | number; priceCurrency?: string }[] = [];
  const percorrer = (v: unknown): void => {
    if (Array.isArray(v)) { v.forEach(percorrer); return; }
    if (!v || typeof v !== 'object') return;
    const obj = v as Record<string, unknown>;
    if (obj['@type'] === 'Offer') achadas.push({ price: obj.price as string | number | undefined, priceCurrency: obj.priceCurrency as string | undefined });
    Object.values(obj).forEach(percorrer);
  };
  for (const bloco of scripts) percorrer(JSON.parse(bloco));
  return achadas;
}

try {
  const brHost = new URL(SITE_URL).hostname;
  const comHost = new URL(SITE_GLOBAL_URL).hostname;

  for (const [host, site, ehGlobal] of [[brHost, SITE_URL, false], [comHost, SITE_GLOBAL_URL, true]] as const) {
    // GEO-10: robots.txt explícito para busca e bots de IA.
    const rb = await get(host, '/robots.txt');
    assert.equal(rb.status, 200, `${host}/robots.txt`);
    assert.match(rb.contentType, /text\/plain/);
    for (const bot of BOTS_ESPERADOS) {
      assert.ok(rb.corpo.includes(`User-agent: ${bot}`), `${host}/robots.txt declara ${bot}`);
    }
    for (const linha of ['Allow: /', 'Allow: /llms.txt', 'Allow: /llms-full.txt', 'Allow: /api/gramatica/', 'Allow: /api/glossario', 'Disallow: /conta$', 'Disallow: /api/', 'Disallow: /admin/']) {
      assert.ok(rb.corpo.includes(linha), `${host}/robots.txt contém "${linha}"`);
    }
    const sitemaps = [...rb.corpo.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    assert.deepEqual(sitemaps, [`${site}/sitemap.xml`], `${host}/robots.txt aponta só para o sitemap canônico`);

    // GEO-07 / GEO-08 / GEO-13 / GEO-14: llms.txt e llms-full.txt versionados e isolados por domínio.
    const llms = await get(host, '/llms.txt');
    const llmsFull = await get(host, '/llms-full.txt');
    assert.equal(llms.status, 200, `${host}/llms.txt`);
    assert.equal(llmsFull.status, 200, `${host}/llms-full.txt`);
    for (const mapa of [llms.corpo,llmsFull.corpo]) {
      assert.ok(mapa.includes('2026-12-22'));
      for (const [q,a] of perguntasDaHome(ehGlobal?'en':'pt-BR')) assert.ok(mapa.includes('['+q+']('+site+'/#faq) '+a),q);
    }
    for (const [chave,p] of Object.entries(praticas)) {
      assert.ok(p);
      const local = chave.startsWith('br/') === ehGlobal;
      const url = site+'/gramatica/'+chave;
      assert.equal(llms.corpo.includes(url+')'),local,chave);
      assert.equal(llmsFull.corpo.includes(p.resposta),local,chave);
      for (const [i,[q,a]] of p.faq.entries()) {
        assert.equal(llmsFull.corpo.includes('['+q+']('+url+'#faq-'+(i+1)+') '+a),local,q);
      }
    }
    assert.ok(llms.corpo.includes(`${site}/llms-full.txt`), `${host}/llms.txt aponta para llms-full.txt`);

    const tituloResumo = ehGlobal ? 'Citable summary' : 'Resumo citável';
    const resumo = secao(llms.corpo, tituloResumo);
    const palavrasResumo = resumo.split(/\s+/).filter(Boolean).length;
    assert.ok(palavrasResumo >= 35 && palavrasResumo <= 95, `${host}: resumo citável autocontido (${palavrasResumo} palavras)`);

    for (const padraoLegado of PRECOS_LEGADOS) {
      assert.ok(!padraoLegado.test(llms.corpo + llmsFull.corpo), `${host}/llms*: sem preço legado`);
    }

    if (!ehGlobal) {
      assert.ok(!llms.corpo.includes('/livros/br') && !llmsFull.corpo.includes('/livros/br'), 'linvuu.com.br/llms* nunca lista /livros/br');
      for (const id of LIVROS_BR) {
        assert.ok(llms.corpo.includes(`${site}/livros/${id}`), `linvuu.com.br/llms.txt lista /livros/${id}`);
        assert.ok(llms.corpo.includes(`${site}/livros/${id}/capitulo/1`), `linvuu.com.br/llms.txt lista capítulo 1 de ${id}`);
        assert.ok(llms.corpo.includes(`${site}/livros/${id}/capitulo/2`), `linvuu.com.br/llms.txt lista capítulo 2 de ${id}`);
      }
      for (const textoPreco of [PRECO_MENSAL, PRECO_ANUAL, PRECO_ANUAL_PIX, PRECO_PLUS, FUNDADORES!.codigo, FUNDADORES!.precoMes]) {
        assert.ok(llms.corpo.includes(textoPreco), `linvuu.com.br/llms.txt confere "${textoPreco}" de planos.ts`);
        assert.ok(llmsFull.corpo.includes(textoPreco), `linvuu.com.br/llms-full.txt confere "${textoPreco}" de planos.ts`);
      }
      assert.ok(!/US\$\s*(?:19\.99|149)/.test(llms.corpo + llmsFull.corpo), 'linvuu.com.br/llms* não vaza USD');
    } else {
      assert.ok(llms.corpo.includes(`${site}/livros/br`), 'linvuu.com/llms.txt lista /livros/br');
      assert.ok(llms.corpo.includes(`${site}/livros/br/capitulo/1`) && llms.corpo.includes(`${site}/livros/br/capitulo/2`), 'linvuu.com/llms.txt lista capítulos grátis do Olá Portuguese');
      for (const id of LIVROS_BR) {
        assert.ok(!new RegExp(`/livros/${id}\\b`).test(llms.corpo + llmsFull.corpo), `linvuu.com/llms* não lista /livros/${id}`);
      }
      for (const textoPreco of [PRECOS.en.mensal, PRECOS.en.anual]) {
        assert.ok(llms.corpo.includes(textoPreco), `linvuu.com/llms.txt confere "${textoPreco}" de planos.ts`);
        assert.ok(llmsFull.corpo.includes(textoPreco), `linvuu.com/llms-full.txt confere "${textoPreco}" de planos.ts`);
      }
      assert.ok(!/(?:R\$\s*\d|FUNDADORES|\bPix\b|Linvuu Plus)/i.test(llms.corpo), 'linvuu.com/llms.txt não vaza BRL, Pix, Plus nem FUNDADORES');
      assert.ok(!/(?:R\$\s*\d|FUNDADORES|no Pix|Linvuu Plus)/i.test(llmsFull.corpo), 'linvuu.com/llms-full.txt não vaza BRL, no Pix, Plus nem FUNDADORES');
    }

    // GEO-13 / GEO-22: autoria e resumo institucional em /sobre + consenso de preços no HTML e JSON-LD (/ e /assinatura).
    const home = await get(host, '/');
    const assinatura = await get(host, '/assinatura');
    const sobre = await get(host, '/sobre');
    assert.equal(home.status, 200, `${host}/`);
    assert.equal(assinatura.status, 200, `${host}/assinatura`);
    assert.equal(sobre.status, 200, `${host}/sobre`);
    assert.ok(sobre.corpo.includes('Felipe Nascimento Rosa') && sobre.corpo.includes('Luiza Nascimento Rosa'), `${host}/sobre apresenta autoria completa`);

    for (const [rota, pagina] of [['/', home.corpo], ['/assinatura', assinatura.corpo]] as const) {
      for (const padraoLegado of PRECOS_LEGADOS) {
        assert.ok(!padraoLegado.test(pagina), `${host}${rota}: sem preço legado`);
      }
      const ofertas = ofertasDeJsonLd(pagina);
      if (rota === '/assinatura') {
        assert.ok(ofertas.length >= 1, `${host}${rota}: contém Offer no JSON-LD`);
      }
      const esperadosSchema = new Set(Object.values(ehGlobal ? CENTAVOS_USD : CENTAVOS).map(precoSchema));
      const moeda = PRECOS[ehGlobal ? 'en' : 'pt-BR'].moeda;
      for (const oferta of ofertas) {
        assert.equal(oferta.priceCurrency, moeda, `${host}${rota}: moeda do JSON-LD`);
        assert.ok(esperadosSchema.has(String(oferta.price)), `${host}${rota}: Offer.price (${oferta.price}) bate com planos.ts`);
      }
      if (!ehGlobal) {
        for (const textoPreco of [PRECO_MENSAL, PRECO_ANUAL, PRECO_ANUAL_PIX, PRECO_PLUS]) {
          assert.ok(pagina.includes(textoPreco), `${host}${rota}: HTML exibe ${textoPreco}`);
        }
        assert.ok(!/US\$\s*(?:19\.99|149)/.test(pagina), `${host}${rota}: sem vazamento de USD`);
      } else {
        for (const textoPreco of [PRECOS.en.mensal, PRECOS.en.anual]) {
          assert.ok(pagina.includes(textoPreco), `${host}${rota}: HTML exibe ${textoPreco}`);
        }
        assert.ok(!/(?:R\$\s*(?:59,90|598,80|500|179|29,95)|FUNDADORES|\bPix\b|Linvuu Plus)/i.test(pagina), `${host}${rota}: sem vazamento de BRL/Pix/Plus/FUNDADORES`);
      }
    }
  }

  console.log('GEO e consenso de preços validados nos dois domínios (/robots.txt, /llms.txt, /llms-full.txt, HTML e JSON-LD).');
} finally {
  server.close();
}
