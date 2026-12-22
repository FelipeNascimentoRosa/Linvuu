// Montagem do app Express da Linvuu, sem arranque.
//
// Este ficheiro é a única montagem do servidor: `server.ts` (longa duração, local)
// arranca-o com `app.listen`, e `api/index.ts` (Vercel) exporta-o como handler da função.
// Nada aqui faz `listen`, importa o Vite ou lê `process.env.PORT` para servir — o Vite só
// existe no arranque de desenvolvimento (`server.ts`) e nunca é empacotado na função.
//
// Ordem preservada do `server.ts` original: o webhook do Stripe é registado ANTES do
// `express.json()` global, porque a assinatura depende dos bytes originais do corpo.
import './env.ts';
import express, { type Express } from 'express';
import compression from 'compression';
import type { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { registrarCobranca, registrarLivroProtegido, registrarNotificacoesCobranca } from './billing';
import { registrarProgresso } from './progresso';
import { registrarRevisao } from './revisao';
import { LIMITE_CORPO_REVISAO } from '../src/lib/revisao/registroBloco';
import { registrarMedicao } from './medicao';
import { registrarVisitas } from './visitas';
import { registrarCtas } from './ctas';
import { registrarNewsletter } from './newsletter';
import { registrarAvaliacoes } from './avaliacoes';
import { registrarExclusao } from './exclusao';
import { registrarErroCliente } from './erro-cliente';
import { credencialConfigurada } from './firebase-admin';
import { fecharApi, registrarErros, registrarSeguranca } from './seguranca';
import { registrarProntidao } from './prontidao';
import { registrarAssetLinks } from './assetlinks';
import { aplicarMeta, carregarDadosMeta, metaDaRota, metaParaNavegador } from '../src/lib/metaRota.ts';
import { SITE_URL } from '../src/config/site.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
import { baseDaRequisicao, noPerfilDe, perfilDaRequisicao, registrarDominio } from './dominio';
import { raizDoProjeto } from './caminhos';
import { cfAssetGet, cfMemGet, ehCloudflareWorker } from './cf-fs';

const ROBOTS_PREVIEW = 'noindex, nofollow';

function ehPreview(req: Request): boolean {
  const alvo = process.env.VERCEL_TARGET_ENV || process.env.VERCEL_ENV;
  const h = (req.hostname || '').toLowerCase();
  return (!!alvo && alvo !== 'production') || h.endsWith('.vercel.app') || h.endsWith('.workers.dev');
}

/** Cria o app Express completo, pronto a servir (ou a ser exportado como handler). */
export function criarApp(): Express {
  const app = express();

  // Porta: usa process.env.PORT ou 3000 em desenvolvimento. Na Vercel não tem efeito;
  // só é usada aqui para a URL base de desenvolvimento no checkout.
  const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  const producao = process.env.NODE_ENV === 'production' || ehCloudflareWorker();
  if (producao && !credencialConfigurada()) console.error('[Linvuu] ATENÇÃO: Firebase Admin sem credencial. Login no servidor, progresso e áreas pagas ficam indisponíveis até definir FIREBASE_SERVICE_ACCOUNT_JSON.');
  registrarSeguranca(app, producao);
  app.use((req, res, next) => {
    if (ehPreview(req)) res.set('X-Robots-Tag', ROBOTS_PREVIEW);
    next();
  });
  // Domínios: www → apex, .com.br/en|es → .com, .com/en → raiz (antes de qualquer rota de página).
  registrarDominio(app);
  app.use((req, res, next) => {
    if ((req.method === 'GET' || req.method === 'HEAD') && indisponivelNoDominio(perfilDaRequisicao(req), req.path)) {
      res.set('X-Robots-Tag', 'noindex').status(404).type('text/plain').send(perfilDaRequisicao(req) === 'global' ? 'This content is not available for English speakers.' : 'Este conteúdo não está disponível para falantes de português.');
      return;
    }
    next();
  });
  // HTML, JS, CSS e JSON comprimidos (o pacote principal cai para cerca de um quarto). MP3 já vem comprimido e fica de fora.
  if (!ehCloudflareWorker()) app.use(compression({ filter: (req, res) => !/\.mp3$/.test(req.path) && compression.filter(req, res) }));
  registrarNotificacoesCobranca(app);
  // Só a revisão aceita corpo grande (lote de até 50 blocos); o resto da API continua em 10 kB. Este parser vem antes do global.
  app.use('/api/progresso/revisao', express.json({ limit: LIMITE_CORPO_REVISAO }));
  // Relatório de erro do navegador: corpo de no máximo 4 kB, parser próprio antes do global.
  app.use('/api/erro', express.json({ limit: '4kb' }));
  app.use(express.json({ limit: '10kb' }));

  // Saúde do serviço (para monitoramento).
  app.get('/healthz', (_req: Request, res: Response) => { res.json({ ok: true }); });
  registrarProntidao(app);
  registrarAssetLinks(app);

  registrarCobranca(app, (req) => baseDaRequisicao(req, process.env.APP_URL || (producao ? SITE_URL : `http://localhost:${PORT}`)));
  registrarLivroProtegido(app);
  registrarProgresso(app);
  registrarRevisao(app);
  registrarMedicao(app);
  // Visitas por rota, contadas no servidor: registrado antes das rotas de página para pegar todo HTML 200.
  registrarVisitas(app);
  registrarCtas(app); // POST /api/cta: clique de botão contado sem cookie e sem IP (lote 6)
  registrarNewsletter(app);
  registrarAvaliacoes(app);
  registrarExclusao(app);
  registrarErroCliente(app); // POST /api/erro: erro do navegador vira uma linha de log, sem PII
  // Metadados de cada rota (título, descrição, hreflang, conteúdo pré-renderizado): a mesma fonte para o HTML e para /api/meta.
  const raiz = raizDoProjeto();
  const dadosMeta = process.env.NODE_ENV === 'production' ? carregarDadosMeta(raiz) : null;
  // Navegação dentro do site: o navegador pede ao servidor o título, robots, canonical e hreflang da nova rota,
  // em vez de calcular os seus — uma fonte só, igual ao HTML que o Google recebe nessa URL.
  app.get('/api/meta', (req: Request, res: Response) => {
    const p = String(req.query.p ?? '');
    if (!p.startsWith('/') || p.length > 300 || p.startsWith('//')) { res.status(400).json({ error: 'Caminho inválido.' }); return; }
    const preview = ehPreview(req);
    const meta = noPerfilDe(req, () => metaParaNavegador(metaDaRota(p, dadosMeta), SITE_URL, dadosMeta));
    res.set('Cache-Control', preview ? 'no-store' : 'public, max-age=300').set('Vary', 'Host')
      .set('X-Robots-Tag', preview ? ROBOTS_PREVIEW : 'noindex')
      .json(preview ? { ...meta, noindex: true, nofollow: true } : meta);
  });
  fecharApi(app);

  // -------------------------------------------------------------
  // Estáticos e páginas (só em produção; em dev o Vite serve a SPA)
  // -------------------------------------------------------------
  if (producao) {
    const distDir = path.resolve(raiz, 'dist');
    // Na Vercel, os ficheiros por Host e os ficheiros internos não vivem em dist/ (o CDN
    // servi-los-ia antes da função — ver docs/infra/VERCEL.md): o passo de build
    // `scripts/mover-arquivos-servidor.mjs` move-os para `server-files/`, de onde a função
    // os lê via `includeFiles`. No local continuam em dist/ — excepto depois
    // de um `build:vercel` local, em que o passo já os tirou de dist/; nesse caso o
    // servidor local também os lê de `server-files/` (é o layout que o build deixou).
    const dirServerFiles = path.resolve(raiz, 'server-files');
    const dirArquivos = process.env.VERCEL || !fs.existsSync(path.join(distDir, 'index.html')) ? dirServerFiles : distDir;
    // /index.html é o modelo da SPA, não uma página: 301 para a raiz (antes respondia 200 com outro título e sem h1).
    app.get('/index.html', (req: Request, res: Response) => { const q = req.originalUrl.indexOf('?'); res.redirect(301, '/' + (q >= 0 ? req.originalUrl.slice(q) : '')); });
    // sitemap.xml e robots.txt: rota explícita ANTES do express.static e do catch-all. Saem do dist como arquivo puro, com o tipo certo, e nunca
    // viram o HTML da SPA (o Search Console recusa um sitemap que chega como text/html).
    const arquivoEstatico = (nome: string, tipo: string) => async (_req: Request, res: Response) => {
      if (ehCloudflareWorker()) {
        const txt = await cfAssetGet(nome);
        if (txt === null) { res.status(404).type('text/plain; charset=utf-8').send('Not found'); return; }
        res.set({ 'Content-Type': tipo, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' }).send(txt);
        return;
      }
      const arq = path.resolve(dirArquivos, nome);
      if (!fs.existsSync(arq)) { res.status(404).type('text/plain; charset=utf-8').send('Not found'); return; }
      res.set({ 'Content-Type': tipo, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' }).send(fs.readFileSync(arq));
    };
    app.get('/sw.js', arquivoEstatico('sw.js', 'application/javascript; charset=utf-8'));
    app.get('/linvuu.webmanifest', arquivoEstatico('linvuu.webmanifest', 'application/manifest+json; charset=utf-8'));
    // Um sitemap por dominio (content/sitemaps/br.xml e com.xml, fora de public/), entregue so em /sitemap.xml conforme o Host.
    const sitemapDe = (nome: string) => (_req: Request, res: Response) => {
      if (ehCloudflareWorker()) {
        const xml = cfMemGet(`content/sitemaps/${nome}`);
        if (xml === null) { res.status(404).type('text/plain; charset=utf-8').send('Not found'); return; }
        res.set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' }).send(xml);
        return;
      }
      const arq = path.resolve(raiz, 'content', 'sitemaps', nome);
      if (!fs.existsSync(arq)) { res.status(404).type('text/plain; charset=utf-8').send('Not found'); return; }
      res.set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' }).send(fs.readFileSync(arq));
    };
    const sitemapBr = sitemapDe('br.xml');
    const sitemapGlobal = sitemapDe('com.xml');
    const robotsBr = arquivoEstatico('robots.txt', 'text/plain; charset=utf-8');
    const robotsGlobal = arquivoEstatico('robots-global.txt', 'text/plain; charset=utf-8');
    const eGlobal = (req: Request) => perfilDaRequisicao(req) === 'global';
    // Recortes do mesmo XML canônico, sem inventar datas ou misturar idiomas.
    for(const secao of ['glossario','gramatica','guia-de-bolso']){
      app.get('/'+secao+'.xml',(req:Request,res:Response)=>{
        const nome=eGlobal(req)?'com.xml':'br.xml';
        const rel='content/sitemaps/'+nome;
        const origem=ehCloudflareWorker()?cfMemGet(rel):fs.readFileSync(path.resolve(raiz,rel),'utf8');
        if(!origem){res.sendStatus(404);return}
        const urls=Array.from(origem.matchAll(/<url>[\s\S]*?<\/url>/g),m=>m[0])
          .filter(item=>{const loc=item.match(/<loc>([^<]+)<\/loc>/)?.[1];if(!loc)return false;
            const p=new URL(loc).pathname;return p==='/'+secao||p.startsWith('/'+secao+'/')});
        res.vary('Host');
        if(!urls.length){res.sendStatus(404);return}
        res.set({'Cache-Control':'public, max-age=3600','Content-Type':'application/xml; charset=utf-8'})
          .send(origem.slice(0,origem.indexOf('<url>'))+urls.join('\n')+'\n</urlset>\n');
      });
    }
    // Sitemap principal: /sitemap.xml, com o XML do proprio Host (e o que o Search Console tem enviado nos dois dominios).
    app.get('/sitemap.xml', (req: Request, res: Response) => { res.vary('Host'); (eGlobal(req) ? sitemapGlobal : sitemapBr)(req, res); });
    // Arquivos auxiliares internos e sidecars .br nao sao paginas publicas.
    // Sem esta guarda, o middleware Brotli/express.static abaixo expoe a mesma
    // lista internacional atraves de um .br no dominio brasileiro.
    // /prerender contem FRAGMENTOS por idioma, nao paginas HTML independentes.
    app.use((req: Request, res: Response, next) => {
      // Express.static decodifica %XX ao procurar no filesystem: a guarda deve
      // comparar o MESMO caminho decodificado para evitar bypass por %73itemap.
      let p: string;
      try { p = decodeURIComponent(req.path).toLowerCase(); }
      catch { res.status(400).type('text/plain').send('Invalid path'); return; }
      const publicas = new Set(['/sitemap.xml', '/robots.txt', '/llms.txt', '/llms-full.txt']);
      if ((publicas.has(p) && req.path.toLowerCase() !== p)
        || p === '/robots-global.txt' || p === '/llms-global.txt' || p === '/llms-full-global.txt'
        || p === '/prerender' || p.startsWith('/prerender/')
        || /\.(?:xml|txt)\.br$/.test(p)) {
        res.status(404).type('text/plain').send('Not found');
        return;
      }
      next();
    });
    app.get('/robots.txt', (req: Request, res: Response) => { res.vary('Host'); (eGlobal(req) ? robotsGlobal : robotsBr)(req, res); });
    // llms.txt: mapa curto do site para buscadores de IA; cada domínio entrega o seu (a versão do .com lista só o que existe em inglês).
    const llmsBr = arquivoEstatico('llms.txt', 'text/plain; charset=utf-8'), llmsGlobal = arquivoEstatico('llms-global.txt', 'text/plain; charset=utf-8');
    app.get('/llms.txt', (req: Request, res: Response) => { res.vary('Host'); (perfilDaRequisicao(req) === 'global' ? llmsGlobal : llmsBr)(req, res); });
    const llmsFullBr = arquivoEstatico('llms-full.txt', 'text/plain; charset=utf-8'), llmsFullGlobal = arquivoEstatico('llms-full-global.txt', 'text/plain; charset=utf-8');
    app.get('/llms-full.txt', (req: Request, res: Response) => { res.vary('Host'); (eGlobal(req) ? llmsFullGlobal : llmsFullBr)(req, res); });
    // Regras de cache dos estáticos: as mesmas para o express.static e para o Brotli pré-comprimido abaixo,
    // para o mesmo arquivo ter sempre a mesma política, comprimido ou não.
    const cabecalhosCache = (res: Response, arquivo: string) => {
      // Apenas arquivos com fingerprint de conteúdo, direto em dist/assets (saída do Vite), são imutáveis. Subpastas (ex.: assets/catalogo/...) são arte pública
      // com nome escolhido à mão: um nome como «logo.svg» casaria por acaso com o padrão de hash e ficaria um ano em cache.
      if (path.dirname(arquivo).endsWith(`${path.sep}assets`) && /-[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+$/.test(path.basename(arquivo))) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      else if (arquivo.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      // O nome do MP3 deriva do texto, não do conteúdo: uma regravação pode reutilizar o nome.
      else if (arquivo.endsWith('.mp3')) res.setHeader('Cache-Control', 'public, max-age=86400');
      else if (arquivo.includes(`${path.sep}audio${path.sep}`) && arquivo.endsWith('index.json')) res.setHeader('Cache-Control', 'public, max-age=300');
      else if (/\.(webp|png|jpe?g|svg|woff2?)$/.test(arquivo)) res.setHeader('Cache-Control', 'public, max-age=2592000');
      // sitemap e robots: o Google relê com frequência; uma hora de cache basta
      else if (/(sitemap\.xml|robots\.txt|llms(-global)?\.txt)$/.test(arquivo)) res.setHeader('Cache-Control', 'public, max-age=3600');
    };
    // Brotli pré-comprimido: o build gera «<arquivo>.br» ao lado dos estáticos de texto (scripts/comprimir.mjs).
    // Quem aceita Brotli recebe o .br pronto, sem custo de CPU por pedido; quem não aceita segue para o
    // express.static e para o gzip dinâmico do middleware compression. Como o Content-Encoding é definido
    // aqui, o compression não volta a comprimir a resposta (ele salta respostas já codificadas).
    // Só estáticos: pedidos parciais (Range), métodos que não GET/HEAD e URLs fora de dist/ passam adiante.
    // Na Vercel dist/ não está na função (o CDN serve os estáticos); o middleware fica sem efeito aí.
    const tiposPreComprimidos: Record<string, string> = {
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.html': 'text/html; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.txt': 'text/plain; charset=utf-8',
    };
    const aceitaBrotli = (req: Request): boolean => {
      const bruto = req.headers['accept-encoding'];
      if (!bruto) return false;
      return bruto.split(',').some((parte) => {
        const [cod, ...params] = parte.split(';').map((p) => p.trim());
        if (cod.toLowerCase() !== 'br') return false;
        const q = params.find((p) => p.startsWith('q='));
        return !q || Number.parseFloat(q.slice(2)) > 0;
      });
    };
    if (!ehCloudflareWorker()) app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (req.headers.range) return next();
      const tipo = tiposPreComprimidos[path.extname(req.path).toLowerCase()];
      if (!tipo || !aceitaBrotli(req)) return next();
      let relativo = req.path;
      try { relativo = decodeURIComponent(req.path); } catch { return next(); }
      const arquivo = path.resolve(distDir, `.${relativo}`);
      if (!arquivo.startsWith(distDir + path.sep)) return next();
      const preComprimido = `${arquivo}.br`;
      let tamanhoBr: number;
      try {
        if (!fs.statSync(arquivo).isFile()) return next();
        tamanhoBr = fs.statSync(preComprimido).size;
      } catch { return next(); }
      res.setHeader('Content-Type', tipo);
      res.setHeader('Content-Encoding', 'br');
      const vary = res.getHeader('Vary');
      if (!vary) res.setHeader('Vary', 'Accept-Encoding');
      else if (!String(vary).split(',').map((v) => v.trim()).includes('Accept-Encoding')) res.setHeader('Vary', `${vary}, Accept-Encoding`);
      cabecalhosCache(res, arquivo);
      res.setHeader('Content-Length', tamanhoBr);
      if (req.method === 'HEAD') { res.end(); return; }
      fs.createReadStream(preComprimido)
        .on('error', () => { if (!res.headersSent) next(); else res.destroy(); })
        .pipe(res);
    });
    // index: false — a página inicial também passa pelo catch-all abaixo, que coloca as metatags (sem isso, «/» saía sem hreflang).
    if (!ehCloudflareWorker()) app.use(express.static(distDir, {
      redirect: false, // /livros é também uma pasta de capas em dist/: sem isto o express responderia 301 para /livros/
      index: false,
      setHeaders: cabecalhosCache,
    }));
    // Cada rota recebe o HTML com título, descrição e endereço próprios (prévia de compartilhamento correta) e o status certo (404 de verdade).
    let htmlBase: string | null = null;
    // A página de cada rota é carregada sob demanda (React.lazy): sem aviso, o navegador só descobre o módulo dela depois
    // de baixar e executar o JS principal. Aqui o HTML já pede esses módulos (modulepreload), em paralelo.
    let manifesto: Record<string, { file: string; imports?: string[]; isEntry?: boolean }> | null = ehCloudflareWorker() ? null : (() => { try { return JSON.parse(fs.readFileSync(path.join(dirArquivos, '.vite', 'manifest.json'), 'utf8')) as Record<string, { file: string; imports?: string[]; isEntry?: boolean }>; } catch { return null; } })();
    let manifestoTentado = !ehCloudflareWorker();
    const PAGINAS: [RegExp, string][] = [
      [/^\/gramatica\/[a-z]{2}\/[a-z0-9-]+$/, 'src/pages/Duvida.tsx'],
      [/^\/materiais-gratuitos(?:\/[a-z0-9-]+)?$/, 'src/pages/MateriaisGratuitos.tsx'],
      [/^\/curso\/[a-z]{2}$/, 'src/plataforma/website/Curso.tsx'],
      [/^\/curso\/[a-z]{2}\/dia\/\d+$/, 'src/plataforma/website/Dia.tsx'],
      [/^\/assinatura$/, 'src/plataforma/website/Assinatura.tsx'],
      [/^\/gramatica(\/[a-z]{2})?$/, 'src/pages/Gramatica.tsx'],
      [/^\/livros(\/.*)?$/, 'src/pages/Livros.tsx'],
      [/^\/(termos|privacidade)$/, 'src/plataforma/website/Legal.tsx'],
      [/^\/sobre$/, 'src/pages/Sobre.tsx'], [/^\/por-que-linvuu$/, 'src/pages/PorQue.tsx'], [/^\/contato$/, 'src/pages/Contato.tsx'],
    ];
    const preloadCache = new Map<string, string>();
    const comPreloadDaRota = (html: string, caminho: string) => {
      if (!manifesto) return html;
      const semIdioma = caminho.replace(/^\/(en|es)(?=\/|$)/, '') || '/';
      const chave = PAGINAS.find(([re]) => re.test(semIdioma))?.[1];
      if (!chave || !manifesto[chave]) return html;
      let links = preloadCache.get(chave);
      if (links === undefined) {
        const visto = new Set<string>(), arquivos: string[] = [];
        const juntar = (k: string) => { const c = manifesto?.[k]; if (!c || visto.has(k) || c.isEntry) return; visto.add(k); arquivos.push(c.file); (c.imports ?? []).forEach(juntar); };
        juntar(chave);
        links = arquivos.filter((f) => !html.includes(`/${f}"`)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`).join('');
        preloadCache.set(chave, links);
      }
      return links ? html.replace('</head>', `${links}</head>`) : html;
    };
    // Arquivo de /assets que não existe mais (aba aberta antes de um deploy) deve dar 404 de verdade, não o HTML do site.
    app.get('/assets/*arquivo', (_req: Request, res: Response) => { res.status(404).type('text/plain').send('Not found'); });
    // Endereços que mudaram de lugar: redirecionamento permanente (o Google transfere a relevância).
    app.get(['/brazilian-portuguese', '/en/brazilian-portuguese', '/es/brazilian-portuguese'], (_req: Request, res: Response) => { res.redirect(301, '/curso/br'); });
    // Endereços antigos ou digitados à mão que davam 404.
    app.get('/metodo', (_req: Request, res: Response) => { res.redirect(301, '/#metodo'); });
    app.get('/preco', (_req: Request, res: Response) => { res.redirect(301, '/assinatura'); });
    // Variante com barra no fim (/cursos/): redireciona para o endereço canônico em vez de servir uma cópia.
    app.get(/^\/.+\/$/, (req: Request, res: Response) => {
      const q = req.originalUrl.indexOf('?');
      res.redirect(301, req.path.replace(/\/+$/, '') + (q >= 0 ? req.originalUrl.slice(q) : ''));
    });
    const cachePreRender = new Map<string, string | null>();
    const paginaPreRenderizada = async (perfil: string, caminho: string): Promise<string | null> => {
      const chave = `${perfil}${caminho}`;
      if (!cachePreRender.has(chave)) {
        const dentro = /^[\w/-]*$/.test(caminho) && !caminho.includes('..');
        if (ehCloudflareWorker()) {
          const rel = `prerender/${perfil}/${caminho === '/' ? 'index' : caminho.replace(/^\/+/, '')}.html`;
          cachePreRender.set(chave, dentro ? await cfAssetGet(rel) : null);
        } else {
          const pasta = path.join(dirArquivos, 'prerender');
          const arq = path.join(pasta, perfil, `${caminho === '/' ? 'index' : caminho}.html`);
          cachePreRender.set(chave, dentro && arq.startsWith(pasta + path.sep) && fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : null);
        }
      }
      return cachePreRender.get(chave)!;
    };
    app.get('/{*pagina}', async (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      if (!manifestoTentado) {
        manifestoTentado = true;
        try { const raw = await cfAssetGet('.vite/manifest.json'); if (raw) manifesto = JSON.parse(raw); } catch { /* sem manifesto */ }
      }
      if (!htmlBase) {
        htmlBase = ehCloudflareWorker() ? await cfAssetGet('index.html') : fs.readFileSync(path.join(dirArquivos, 'index.html'), 'utf8');
      }
      if (!htmlBase) { res.status(500).type('text/plain').send('index.html not found'); return; }
      res.vary('Host');
      const base = htmlBase;
      const real = await paginaPreRenderizada(perfilDaRequisicao(req), req.path);
      const baseDaPagina = real ? base.replace('<div id="root"></div>', () => `<div id="root">${real}</div>`) : base;
      const { m, html } = noPerfilDe(req, () => { const m = metaDaRota(req.path, dadosMeta); return { m, html: comPreloadDaRota(aplicarMeta(m.status === 200 ? baseDaPagina : base, m, SITE_URL, dadosMeta), req.path) }; });
      if (m.semSeguimento) res.set('X-Robots-Tag', 'noindex, nofollow');
      const servido = ehPreview(req)
        ? html.replace(/<meta name="robots"[^>]*>/g, '').replace('</head>', `<meta name="robots" content="${ROBOTS_PREVIEW}" />\n</head>`)
        : html;
      // Só a configuração pública de captura do navegador. Nunca usar chaves de administração.
      const projeto = process.env.VITE_POSTHOG_TOKEN?.trim() ?? '';
      const destino = process.env.VITE_POSTHOG_HOST?.trim().replace(/\/$/, '') ?? '';
      const captura = /^phc_[A-Za-z0-9_-]{10,128}$/.test(projeto) && ['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(destino);
      const pagina = captura && !ehPreview(req) ? servido.replace('</head>', '<meta name="linvuu-analytics" content="'+projeto+'" data-host="'+destino+'"></head>') : servido;
      res.status(m.status).type('html').send(pagina);
    });
  }

  registrarErros(app);

  return app;
}
