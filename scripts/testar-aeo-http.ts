
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import http from 'node:http';
import { chromium } from 'playwright';
import { CENTAVOS, CENTAVOS_USD, PRECOS, precoSchema } from '../src/config/planos.ts';
import { REDES } from '../src/config/social.ts';
import { NOME_LEGAL_LINVUU, NOME_SITE, SITE_GLOBAL_URL, SITE_URL } from '../src/config/site.ts';

type No = Record<string, unknown>;

function objeto(valor: unknown, contexto: string): No {
  assert.ok(valor && typeof valor === 'object' && !Array.isArray(valor), contexto);
  return valor as No;
}

function texto(valor: unknown, contexto: string): string {
  assert.ok(typeof valor === 'string' && valor.trim(), contexto);
  return valor;
}

function nos(valor: unknown, contexto: string): No[] {
  if (Array.isArray(valor)) return valor.flatMap(item => nos(item, contexto));
  if (valor === null || typeof valor !== 'object') return [];
  const no = objeto(valor, contexto);
  if ('@id' in no) assert.equal(new URL(texto(no['@id'], contexto)).protocol, 'https:', contexto);
  if ('@type' in no) texto(no['@type'], contexto);
  return [...('@type' in no ? [no] : []), ...Object.values(no).flatMap(item => nos(item, contexto))];
}

const hosts = [SITE_URL, SITE_GLOBAL_URL];
const livrosNacionais = ['de', 'en', 'es', 'fr', 'it', 'ru'].map(id => '/livros/' + id);
const livroInternacional = '/livros/br';
const orgId = 'https://linvuu.com.br/#organization';
const evidencia: Record<string, unknown> = {};
const totais: Record<string, { paginas: number; faqs: number; produtos: number; ofertas: number }> = {};
const orgReferenciaPorDominio = new Map<string, No>();

process.env.NODE_ENV = 'production';
const { criarApp } = await import('../server/app.ts');
const server = criarApp().listen(0, '127.0.0.1');
await once(server, 'listening');
const endereco = server.address();
assert.ok(endereco && typeof endereco !== 'string');
const porta = endereco.port;

function get(host: string, path: string): Promise<{ status?: number; corpo: string; destino?: string }> {
  return new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port: porta, path, headers: { host } }, (res) => {
      let corpo = '';
      res.setEncoding('utf8');
      res.on('data', parte => { corpo += parte; });
      res.on('error', reject);
      res.on('end', () => resolve({ status: res.statusCode, corpo, destino: res.headers.location }));
    }).on('error', reject);
  });
}

let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  for (const dominio of hosts) {
    const host = new URL(dominio).hostname;
    const en = dominio === SITE_GLOBAL_URL;
    const moeda = PRECOS[en ? 'en' : 'pt-BR'].moeda;
    const mensal = en ? CENTAVOS_USD.mensal : CENTAVOS.mensal;
    const precos = en
      ? { Monthly: CENTAVOS_USD.mensal, Annual: CENTAVOS_USD.anual }
      : { Mensal: CENTAVOS.mensal, 'Anual cartão ou boleto': CENTAVOS.anual, 'Anual Pix': CENTAVOS['anual-pix'], 'Linvuu Plus': CENTAVOS.plus };

    const sitemap = await get(host, '/sitemap.xml');
    assert.equal(sitemap.status, 200, dominio);
    const urls = [...sitemap.corpo.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
    assert.ok(urls.length, dominio);
    const livrosNoSitemap = urls.map(url => url.pathname).filter(rota => /^\/livros\/[a-z]{2}$/.test(rota));
    assert.deepEqual(livrosNoSitemap.sort(), en ? [livroInternacional] : livrosNacionais, dominio);
    const stats = { paginas: 0, faqs: 0, produtos: 0, ofertas: 0 };
    totais[host] = stats;
    for (const url of urls) {
      assert.equal(url.origin, dominio);
      const rota = url.pathname;
      const id = url.href;
      const resposta = await get(host, rota);
      assert.equal(resposta.status, 200, id);
      // Analisa a resposta HTTP em documento inerte. Nenhum script do site é executado.
      const { blocos, faqVisivel, fonteReal, nomeLegalVisivel } = await page.evaluate(({ html, rota, nomeLegal }) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const textos = {
          normalizar(valor: string | null | undefined) { return (valor ?? '').replace(/\s+/g, ' ').trim(); },
          par(pergunta: Element | null, resposta: Element | null) {
            return [this.normalizar(pergunta?.textContent), this.normalizar(resposta?.textContent)];
          },
        };
        const seletor = rota.startsWith('/gramatica/') ? '#guia-faq h3'
          : rota === '/assinatura' ? '[aria-labelledby="faq-assinatura"] h3'
          : rota === '/russo-online' ? '.lvr-artigo h3'
          : '[aria-labelledby="curso-perguntas"] h3';
        if (rota.startsWith('/gramatica/')) {
          doc.querySelectorAll(seletor).forEach((h,i)=>{
            const id = 'faq-'+(i+1);
            if (!doc.getElementById(id)?.contains(h) || h.querySelector('a')?.getAttribute('href') !== '#'+id) {
              throw Error(rota+'#'+id);
            }
          });
        }
        const faqVisivel = rota === '/'
          ? [...doc.querySelectorAll('#faq details')].map(item => textos.par(item.querySelector('summary'), item.querySelector('p')))
          : [...doc.querySelectorAll(seletor)].map(titulo => textos.par(titulo, titulo.nextElementSibling));
        const blocos = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(script => script.textContent ?? '');
        return { blocos, faqVisivel, fonteReal: !doc.querySelector('main[data-prerender]'), nomeLegalVisivel: doc.querySelector('footer')?.textContent?.includes(nomeLegal) ?? false };
      }, { html: resposta.corpo, rota, nomeLegal: NOME_LEGAL_LINVUU });

      assert.ok(blocos.length, id);
      const dados = blocos.map(bloco => {
        const no = objeto(JSON.parse(bloco), id);
        assert.equal(no['@context'], 'https://schema.org', id);
        assert.ok(no['@type'] || (Array.isArray(no['@graph']) && no['@graph'].length), id);
        return no;
      });
      const raizes = dados.flatMap(dado => (Array.isArray(dado['@graph']) ? dado['@graph'].map(no => objeto(no, id)) : [dado]));
      const todos = raizes.flatMap(no => nos(no, id));
      const organizacoes = raizes.filter(no => no['@type'] === 'EducationalOrganization' || no['@type'] === 'Organization');
      assert.equal(organizacoes.length, 1, id);
      const [org] = organizacoes;
      assert.equal(org['@id'], orgId, id);
      assert.equal(org.name, NOME_SITE, id);
      assert.equal(org.legalName, NOME_LEGAL_LINVUU, id);
      assert.equal(org.url, dominio, id);
      assert.equal(org.logo, dominio + '/brand/linvuu-logo.png', id);
      assert.deepEqual(org.sameAs, [en ? SITE_URL : SITE_GLOBAL_URL, ...REDES.map(rede => rede.url).filter(Boolean)], id);
      if (!orgReferenciaPorDominio.has(dominio)) orgReferenciaPorDominio.set(dominio, org);
      assert.deepEqual(org, orgReferenciaPorDominio.get(dominio), id);

      const faqs = raizes.filter(no => no['@type'] === 'FAQPage');
      assert.equal(faqs.length, faqVisivel.length ? 1 : 0, id);
      if (rota === '/' || rota === '/assinatura') {
        assert.ok(fonteReal && nomeLegalVisivel, id);
        assert.equal(faqVisivel.length, rota === '/assinatura' ? (en ? 8 : 5) : en ? 9 : 10, id);
      }
      for (const faq of faqs) {
        assert.ok(Array.isArray(faq.mainEntity), id);
        const pares = faq.mainEntity.map(item => {
          const pergunta = objeto(item, id);
          assert.equal(pergunta['@type'], 'Question', id);
          const resposta = objeto(pergunta.acceptedAnswer, id);
          assert.equal(resposta['@type'], 'Answer', id);
          return [texto(pergunta.name, id), texto(resposta.text, id)].map(valor => valor.replace(/\s+/g, ' ').trim());
        });
        assert.deepEqual(pares, faqVisivel, id);
        assert.equal(new Set(pares.map(([pergunta]) => pergunta)).size, pares.length, id);
        stats.faqs++;
      }

      for (const oferta of todos.filter(no => no['@type'] === 'Offer')) {
        const nome = typeof oferta.name === 'string' ? oferta.name : '';
        const centavos = Object.entries(precos).find(([chave]) => chave === nome)?.[1]
          ?? (oferta.category === 'Subscription' ? mensal : undefined);
        assert.notEqual(centavos, undefined, id + ' Offer desconhecida');
        assert.equal(oferta.priceCurrency, moeda, id);
        assert.match(String(oferta.price), /^\d+(?:\.\d{1,2})?$/, id);
        assert.equal(Number(oferta.price), centavos! / 100, id);
        assert.equal(oferta.url, dominio + '/assinatura', id);
        stats.ofertas++;
      }
      const produtos = todos.filter(no => no['@type'] === 'Product');
      assert.equal(produtos.length, rota === '/assinatura' || /^\/livros\/[a-z]{2}$/.test(rota) ? 1 : 0, id);
      if (/^\/livros\/[a-z]{2}$/.test(rota)) {
        const livros = raizes.filter(no => no['@type'] === 'Book');
        assert.equal(livros.length, 1, id);
        assert.equal(livros[0].bookFormat, 'https://schema.org/EBook', id);
      }
      for (const produto of produtos) {
        texto(produto.name, id);
        texto(produto.description, id);
        assert.equal(new URL(texto(produto.image, id)).protocol, 'https:', id);
        assert.equal(produto.url, id, id);
        assert.equal(produto['@id'], id + '#produto', id);
        assert.ok(!('aggregateRating' in produto) && !('review' in produto), id);
        const entrega = objeto(produto.additionalProperty, id);
        assert.equal(entrega['@type'], 'PropertyValue', id);
        assert.match(texto(entrega.value, id), /online/i, id);
        assert.ok(Array.isArray(produto.offers), id);
        assert.deepEqual(produto.offers.map(item => {
          const oferta = objeto(item, id);
          assert.equal(oferta['@type'], 'Offer', id);
          assert.ok(!('shippingDetails' in oferta), id);
          const politica = objeto(oferta.hasMerchantReturnPolicy, id);
          assert.equal(politica['@type'], 'MerchantReturnPolicy', id);
          assert.equal(politica.returnPolicyCategory, 'https://schema.org/MerchantReturnFiniteReturnWindow', id);
          assert.equal(politica.merchantReturnDays, 7, id);
          assert.equal(politica.refundType, 'https://schema.org/FullRefund', id);
          assert.equal(politica.returnFees, 'https://schema.org/FreeReturn', id);
          assert.equal(politica.merchantReturnLink, dominio + '/termos', id);
          assert.ok(!('returnMethod' in politica), id);
          return [oferta.name, oferta.price];
        }), Object.entries(precos).map(([nome, centavos]) => [nome, precoSchema(centavos)]), id);
        stats.produtos++;
      }

      if (['/', '/assinatura', '/livros/br', '/livros/ru'].includes(rota)) {
        evidencia[id] = { status: resposta.status, faqVisivel, jsonld: dados };
      }
      stats.paginas++;
    }
    assert.equal(stats.produtos, livrosNoSitemap.length + 1, dominio); // livros locais e assinatura.
    assert.ok(stats.faqs >= 2 && stats.ofertas >= stats.produtos, dominio);
  }
  const redirecionamentosDeLivros: Record<string, { status: number; location: string }> = {};
  for (const rota of livrosNacionais) {
    const resposta = await get(new URL(SITE_GLOBAL_URL).hostname, rota);
    assert.equal(resposta.status, 301, rota);
    assert.equal(resposta.destino, SITE_URL + rota, rota);
    redirecionamentosDeLivros[SITE_GLOBAL_URL + rota] = { status: resposta.status, location: resposta.destino };
  }
  const livroBr = await get(new URL(SITE_URL).hostname, livroInternacional);
  assert.equal(livroBr.status, 301);
  assert.equal(livroBr.destino, SITE_GLOBAL_URL + '/livros/br');
  assert.ok(evidencia[livroBr.destino], 'livro publicado no .com');
  redirecionamentosDeLivros[SITE_URL + livroInternacional] = { status: livroBr.status, location: livroBr.destino };
  Object.assign(evidencia, redirecionamentosDeLivros);
  if (process.env.AEO_EVIDENCIA) await writeFile(process.env.AEO_EVIDENCIA, JSON.stringify(evidencia, null, 2) + '\n');
  console.log(JSON.stringify({ totais, resultado: 'JSON-LD e FAQ conferidos no HTML servido' }, null, 2));
} finally {
  await browser?.close();
  server.close();
}
