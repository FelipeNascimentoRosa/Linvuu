import {safeReturnFragment} from '../src/lib/practiceReturn';
import { registrarPdf } from './livros-pdf';
// Cobrança da Linvuu: Stripe (site) e Google Play via RevenueCat (app) são as fontes da verdade. O navegador manda o token de login (Firebase);
// o servidor confere o token, acha o cliente no Stripe pelo uid e responde se o acesso está ativo. O resultado fica gravado em
// `acessos/{uid}` (server/acesso.ts), renovado pelo webhook a cada evento; a regra está em server/acesso-calculo.ts.
import fs from 'node:fs';
import { cfMemReaddir, cfR2Get, cfTemAudioBucket, ehCloudflareWorker } from './cf-fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import Stripe from 'stripe';
import { getAuth } from 'firebase-admin/auth';
import { firebaseAdmin } from './firebase-admin';
import { consultarPlay, playConfigurado } from './play';
import { registrarWebhookCobranca } from './billing-webhook';
import { recibosWebhook } from './webhook-recibos';
import { precoMensalObrigatorio, precoMensalUsdObrigatorio, precoPlusObrigatorio, planoSiteValido, planoUsdValido } from './billing-contrato';
import crypto from 'node:crypto';
import { podeComprar, type Acesso } from './acesso-calculo';
import { acessoDoRegistro, gravarRegistro, lerRegistro, liberarConversao, reservarConversao } from './acesso';
import { enviarCompra, validarMedicao } from './conversoes';
import { registrarFunil } from './funil';
import { criarProcessadorCobranca } from './cobranca-eventos';
import { CENTAVOS, CENTAVOS_USD } from '../src/config/planos.ts';
import { caminhoNoPerfil } from '../src/i18n/locales.ts';
import { perfilDaRequisicao } from './dominio';
import { arquivoDoAudioPrivado, avisarSeSemAudioPrivado, lerAudioDoBucketR2 } from './audio-privado';
import { r2Configurado, urlDoAudioPrivadoR2 } from './audio-r2';
import { criarRotaAudio } from './audio-rota';
import { raizDoProjeto } from './caminhos';
import { baralhoDoIdioma, guiaPor, guiasDoIdioma, indiceDosGuias, resumoDosBaralhos, vizinhosDoGuia } from '../src/lib/gramaticaGuiasServidor.ts';
import { guiaNoIdioma } from '../src/lib/gramaticaGuias.ts';
import { glossarioNoIdioma } from '../src/lib/glossario.ts';
import { glossarioPublico, indiceDosGlossarios } from '../src/lib/glossarioServidor.ts';
import { indiceDoGuia, situacaoPublica } from '../src/lib/guiaBolsoServidor.ts';

const chave = process.env.STRIPE_SECRET_KEY;
const projeto = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
const stripe = chave ? new Stripe(chave) : null;
// Valores cobrados: src/config/planos.ts (fonte única, também usada pelas páginas e pelo JSON-LD). A mensal usa o preço
// recorrente do Stripe (STRIPE_PRICE_ID), conferido contra CENTAVOS.mensal pelo /readyz; os pacotes usam CENTAVOS direto.

/** Alguma origem de cobrança pronta: Stripe (site) ou Google Play (app, via RevenueCat). */
export const cobrancaConfigurada = () => !!((stripe || playConfigurado()) && projeto);

export async function usuario(req: Request): Promise<{ uid: string; email?: string } | null> {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ') || !projeto) return null;
  try {
    // Revogação e conta desativada também invalidam tokens ainda não expirados.
    const t = await getAuth(firebaseAdmin()).verifyIdToken(h.slice(7), true);
    return { uid: t.uid, email: t.email };
  } catch (e) {
    if (e instanceof Error && /sem credencial/.test(e.message) && !avisouCredencial) { avisouCredencial = true; console.error('[Linvuu]', e.message); }
    return null;
  }
}
let avisouCredencial = false;

async function preco(): Promise<string> {
  // O endpoint /readyz já consulta a API Stripe em modo somente leitura para validar esse preço.
  // Não criar produtos/preços automaticamente: ausência de configuração é erro operacional,
  // nunca autorização para mutação financeira silenciosa em modo live.
  return precoMensalObrigatorio(process.env.STRIPE_PRICE_ID);
}

// A busca de clientes do Stripe é «eventualmente consistente»: um cliente recém-criado pode levar até um minuto para
// aparecer. Sem memória, dois cliques seguidos em «Assinar» criavam dois clientes para a mesma pessoa. O id fica guardado
// por uid (e o pedido em andamento é compartilhado), e a busca só acontece uma vez por processo.
const clientes = new Map<string, Promise<string>>();
const usuarioPorCliente = new Map<string, string>();
function cliente(u: { uid: string; email?: string }, idiomaEmails?: 'pt-BR' | 'en'): Promise<string> {
  const guardado = clientes.get(u.uid);
  if (guardado) return guardado;
  const p = (async () => {
    const r = await stripe!.customers.search({ query: `metadata['uid']:'${u.uid}'` });
    const id = r.data[0]?.id ?? (await stripe!.customers.create({ email: u.email, metadata: { uid: u.uid }, ...(idiomaEmails ? { preferred_locales: [idiomaEmails] } : {}) }, { idempotencyKey: `linvuu-cliente-${u.uid}` })).id;
    usuarioPorCliente.set(id, u.uid);
    return id;
  })();
  clientes.set(u.uid, p);
  p.catch(() => clientes.delete(u.uid));
  return p;
}


// Cada sessão paga e cada áudio pago perguntam se o acesso está ativo. Sem memória, eram 3 chamadas ao Stripe por arquivo
// de áudio (dezenas por sessão), o que estoura o limite da API e deixa o site lento. A resposta vale 60 segundos por pessoa.
const ACESSO_MS = 60_000;
const acessos = new Map<string, { ate: number; versaoRegistro: string | null; p: Promise<Acesso> }>();
const renovou = new Map<string, number>();
/** Registra antes de express.json: a assinatura Stripe depende dos bytes originais. */
export function registrarNotificacoesCobranca(app: Express) {
  registrarWebhookCobranca(app, {
    stripe,
    segredo: () => process.env.STRIPE_WEBHOOK_SECRET,
    recibos: recibosWebhook,
    invalidar: (clienteId, evento) => processarEvento(clienteId, evento),
  });
}
if (!ehCloudflareWorker()) setInterval(() => { const t = Date.now(); for (const [k, v] of acessos) if (v.ate < t) acessos.delete(k); for (const [k, v] of renovou) if (t - v > 60_000) renovou.delete(k); }, 5 * 60_000).unref();
/** Acesso com memória curta; `renovar` ignora a memória (tela de assinatura e volta do pagamento). */
async function acesso(u: { uid: string; email?: string }, renovar = false): Promise<Acesso> {
  const t = Date.now();
  // Sempre consulte o registro compartilhado antes da memória local: o estorno
  // pode ter chegado a outro Worker. Falha de leitura exige consultar a origem.
  const registro = await lerRegistro(u.uid);
  const versaoRegistro = registro ? JSON.stringify([registro.atualizadoEm, registro.acesso]) : null;
  const m = acessos.get(u.uid);
  // «renovar» ignora a memória, mas no máximo uma vez a cada 10 s por pessoa (cada renovação custa 2 chamadas ao Stripe).
  const pode = renovar && t - (renovou.get(u.uid) ?? 0) > 10_000;
  if (m && m.ate > t && !pode && versaoRegistro !== null && versaoRegistro === m.versaoRegistro) return m.p;
  if (pode) renovou.set(u.uid, t);
  // Registro gravado pelo webhook (vale para todas as instâncias) só como atalho para «tem acesso»; sem acesso, vencido ou «renovar»,
  // relê as duas origens (Stripe e Google Play).
  const p = Promise.resolve(pode ? null : registro).then((r) => acessoDoRegistro(r) ?? consultarAcesso(u));
  acessos.set(u.uid, { ate: t + ACESSO_MS, versaoRegistro, p });
  void p.then(a => {
    const item = acessos.get(u.uid);
    if (item?.p !== p) return;
    const fim = a.via === 'assinatura' ? a.cancelaEm : a.ate;
    if (a.ativa && fim != null) item.ate = Math.min(item.ate, fim * 1000);
  }, () => { if (acessos.get(u.uid)?.p === p) acessos.delete(u.uid); });
  return p;
}

/** Acesso = assinatura mensal ativa OU pacote pago (Pix e boleto só contam depois de pagos). Stripe é a fonte da verdade. */
async function consultarAcesso(u: { uid: string; email?: string }): Promise<Acesso> {
  // Duas origens, um acesso: assinatura do site (Stripe) OU do app (Google Play). Qualquer erro de consulta vira erro, nunca acesso.
  // Se uma origem falhar e a outra confirmar acesso, vale a confirmação; se nenhuma confirmar e alguma falhar, é erro.
  const [rs, rp] = await Promise.allSettled([stripe ? consultarStripe(u) : Promise.resolve(null), consultarPlay(u.uid)]);
  const site = rs.status === 'fulfilled' ? rs.value : null, play = rp.status === 'fulfilled' ? rp.value : null;
  if (site?.ativa) return site;
  if (play?.ativa) return { ativa: true, via: 'play', status: 'active', cancelaEm: play.cancelaEm, ate: play.ate };
  if (rs.status === 'rejected') throw rs.reason;
  if (rp.status === 'rejected') throw rp.reason;
  return site ?? { ativa: false, via: null, status: null, cancelaEm: null, ate: null };
}

const eventos = criarProcessadorCobranca({
  stripe: () => stripe!,
  registro: { ler: lerRegistro, gravar: gravarRegistro, reservar: reservarConversao, liberar: liberarConversao },
  enviarCompra,
  funil: registrarFunil,
  uidConhecido: (c) => usuarioPorCliente.get(c),
  lembrarUid: (c, uid) => usuarioPorCliente.set(c, uid),
  esquecerMemoria: (uid) => { acessos.delete(uid); renovou.delete(uid); },
});
const processarEvento = eventos.processarEvento;
async function consultarStripe(u: { uid: string; email?: string }): Promise<Acesso> {
  return eventos.acessoDoCliente(u.uid, await cliente(u));
}

// Apenas o curso br tem original em ingles. Nunca substituir traducao ausente por portugues.
async function lerConteudo(cf: boolean, traducao: string, original: string, idioma: string) {
  const ler = (rel: string) => {
    if (cf) return cfR2Get(rel);
    const arquivo = path.join(process.cwd(), rel);
    return fs.existsSync(arquivo) ? fs.readFileSync(arquivo, 'utf8') : null;
  };
  if (traducao) {
    const texto = await ler(traducao);
    if (texto !== null || idioma !== 'br') return texto;
  }
  return ler(original);
}

const contas = new Map<string, { ate: number; n: number }>();
function limitarConteudo(uid: string, res: Response) {
  const agora = Date.now();
  if (contas.size > 5000) for (const [k,v] of contas) if (v.ate <= agora) contas.delete(k);
  let item = contas.get(uid);
  if (!item || item.ate <= agora) {
    item = { ate: agora + 60000, n: 0 };
    contas.set(uid, item);
  }
  if (++item.n <= 60) return true;
  res.set('Retry-After', String(Math.ceil((item.ate - agora)/1000))).sendStatus(429);
  return false;
}

export function registrarCobranca(app: Express, urlBase: (req: Request) => string) {
  avisarSeSemAudioPrivado();
  const nao = (res: Response) => res.status(503).json({ error: 'Pagamento ainda não configurado.' });
  const guarda = async (req: Request, res: Response) => {
    if (!cobrancaConfigurada()) { nao(res); return null; }
    const u = await usuario(req);
    if (!u) { res.status(401).json({ error: 'Entre na sua conta.' }); return null; }
    return u;
  };
  // O aplicativo nativo usa a mesma API e mantém sua escolha explícita de idioma.
  // Nos sites públicos, o Host define o público também para chamadas diretas à API.
  const linguaDaApi = (req: Request): string | null => {
    const origemApp = ['https://localhost', 'http://localhost', 'capacitor://localhost'].includes(req.headers.origin ?? '');
    const solicitada = String(req.query.l ?? '');
    if (origemApp) return solicitada || (req.params.idioma === 'br' ? 'en' : 'pt');
    const host = req.hostname.toLowerCase().replace(/^www\./, '');
    const dominio = host === 'linvuu.com' ? 'en' : host === 'linvuu.com.br' ? 'pt' : '';
    if (!dominio) return solicitada || 'pt';
    return solicitada && solicitada !== dominio ? null : dominio;
  };

  // Sessões depois da 8ª (as 2 primeiras aulas são grátis): só saem do servidor para quem tem assinatura ativa.
  app.get('/api/aula/:idioma/:n', async (req: Request, res: Response) => {
    const idioma = String(req.params.idioma), n = Number(req.params.n);
    if (!/^[a-z]{2}$/.test(idioma) || !Number.isInteger(n) || n < 1 || n > 999) { res.status(404).json({ error: 'Aula não encontrada.' }); return; }
    // ?l=en: a mesma sessão com a explicação traduzida (content/idiomas/<id>/<l>/dia-NNN.json), quando existir.
    const l = linguaDaApi(req);
    if (!l || (l === 'pt' && idioma === 'br')) { res.status(404).json({ error: 'Content unavailable for this audience.' }); return; }
    const nome = `dia-${String(n).padStart(3, '0')}.json`;
    const cf = ehCloudflareWorker();
    const relTrad = /^en$/.test(l) ? `content/idiomas/${idioma}/${l}/${nome}` : '';
    const relOrig = `content/idiomas/${idioma}/${nome}`;
    // Compatibilidade com bundles anteriores que ainda nao trazem o indice de arquivos.
    const indexado = cf && cfMemReaddir('content/idiomas').length > 0;
    const existe = (rel: string) => cf
      ? !indexado || cfMemReaddir(rel.slice(0, rel.lastIndexOf('/'))).includes(nome)
      : fs.existsSync(path.join(process.cwd(), rel));
    const traduzida = relTrad && existe(relTrad) ? relTrad : '';
    if (relTrad && !traduzida && idioma !== 'br') { res.status(404).json({ error: 'Lesson unavailable in English.' }); return; }
    if (!traduzida && !existe(relOrig)) { res.status(404).json({ error: 'Aula não encontrada.' }); return; }
    const livre = n <= 8 || (process.env.NODE_ENV !== 'production' && !cobrancaConfigurada());
    if (!livre) {
      const u = await guarda(req, res); if (!u || !limitarConteudo(u.uid, res)) return;
      try {
        if (!(await acesso(u)).ativa) { res.status(403).json({ error: 'Assinatura necessária.' }); return; }
      } catch (e) { console.error('aula', e); res.status(500).json({ error: 'Não foi possível verificar a assinatura.' }); return; }
    }
    try {
      const body = await lerConteudo(cf, traduzida, relOrig, idioma);
      if (body === null && relTrad && idioma !== 'br') { res.status(404).json({ error: 'Lesson unavailable in English.' }); return; }
      if (!body) { res.status(404).json({ error: 'Aula não encontrada.' }); return; }
      res.set('Cache-Control', 'private, no-store').type('json').send(body);
    } catch (e) { console.error('aula/leitura', e); res.status(500).json({ error: 'Não foi possível abrir a aula.' }); }
  });

  // Resumo dos baralhos de frases de ouro (página /revisao): só existe em português. Antes de /:idioma, que capturaria «baralhos».
  app.get('/api/gramatica/baralhos', (req: Request, res: Response) => {
    if (linguaDaApi(req) !== 'pt') { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(resumoDosBaralhos(raizDoProjeto()));
  });
  // Índice de todos os guias do domínio (hub /gramatica): português no .com.br, só o curso `br` (em inglês) no .com.
  app.get('/api/gramatica/guias', (req: Request, res: Response) => {
    const pt = linguaDaApi(req) === 'pt';
    res.set('Cache-Control', 'public, max-age=300').json(indiceDosGuias(raizDoProjeto()).filter((x) => (x.idioma === 'br') !== pt));
  });
  // Glossário por idioma (src/lib/glossario.ts). TRAVA G12: só sai o idioma com revisão humana registrada e conteúdo igual ao revisado;
  // sem isso a resposta é 404, igual a um idioma que não existe. O português vale no .com.br e o curso `br` (em inglês) no .com.
  app.get('/api/glossario', (req: Request, res: Response) => {
    const l = linguaDaApi(req);
    if (l !== 'pt' && l !== 'en') { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(indiceDosGlossarios(raizDoProjeto()).filter((x) => glossarioNoIdioma(x.idioma, l === 'en' ? 'en' : 'pt-BR')));
  });
  app.get('/api/glossario/:idioma', (req: Request, res: Response) => {
    const l = linguaDaApi(req);
    const idioma = String(req.params.idioma);
    const g = l === 'pt' || l === 'en' ? glossarioPublico(raizDoProjeto(), idioma) : null;
    if (!g || !glossarioNoIdioma(idioma, l === 'en' ? 'en' : 'pt-BR')) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(g);
  });
  // Guia de bolso (src/lib/guiaBolso.ts): material em português, só no .com.br. TRAVA G12: só sai a situação com revisão
  // humana registrada e conteúdo igual ao revisado; sem isso a resposta é 404.
  app.get('/api/guia-de-bolso', (req: Request, res: Response) => {
    if (linguaDaApi(req) !== 'pt') { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(indiceDoGuia(raizDoProjeto()));
  });
  app.get('/api/guia-de-bolso/:idioma/:slug', (req: Request, res: Response) => {
    const s = linguaDaApi(req) === 'pt' ? situacaoPublica(raizDoProjeto(), String(req.params.idioma), String(req.params.slug)) : null;
    if (!s) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(s);
  });
  // Gramática por tópico: os tópicos das 2 primeiras aulas (sessões 1 a 8) são abertos; os demais só saem para quem tem assinatura ativa.
  app.get('/api/gramatica/:idioma', async (req: Request, res: Response) => {
    const idioma = String(req.params.idioma);
    if (!/^[a-z]{2}$/.test(idioma)) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    const l = linguaDaApi(req);
    if (!l || (l === 'pt' && idioma === 'br')) { res.status(404).json({ error: 'Content unavailable for this audience.' }); return; }
    const cf = ehCloudflareWorker();
    const relTrad = /^en$/.test(l) ? `content/gramatica/${idioma}.${l}.json` : '';
    const relOrig = `content/gramatica/${idioma}.json`;
    const rawGram = await lerConteudo(cf, relTrad, relOrig, idioma);
    if (rawGram === null && relTrad && idioma !== 'br') { res.status(404).json({ error: 'Grammar unavailable in English.' }); return; }
    if (!rawGram) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    let pacote: { categorias: string[]; topicos: { dia: number; categoria: string; explicacaoEm?: string }[] };
    try { pacote = JSON.parse(rawGram); } catch (e) { console.error('gramatica/leitura', e); res.status(500).json({ error: 'Não foi possível abrir a gramática.' }); return; }
    let completo = process.env.NODE_ENV !== 'production' && !cobrancaConfigurada();
    if (!completo) {
      const u = await usuario(req);
      if (u) {
        try { completo = (await acesso(u)).ativa; } catch (e) { console.error('gramatica', e); }
      }
    }
    const disponiveis = l === 'en' ? pacote.topicos.filter((t) => t.explicacaoEm === 'en') : pacote.topicos;
    const abertos = disponiveis.filter((t) => t.dia <= 8);
    const topicos = completo ? disponiveis : abertos;
    const categorias = pacote.categorias.filter((c) => topicos.some((t) => t.categoria === c));
    res.set('Cache-Control', 'private, no-store').json({ ...pacote, categorias, topicos, completo, bloqueados: disponiveis.length - topicos.length });
  });

  // Guias de gramática, um por capítulo dos livros (src/lib/gramaticaGuias.ts): públicos, sem cadastro. O português vale no .com.br
  // e o inglês (curso `br`) no .com. O índice vem antes do guia; nenhum guia traz o treino, a chave nem o glossário.
  app.get('/api/gramatica/:idioma/indice', (req: Request, res: Response) => {
    const idioma = String(req.params.idioma);
    const l = linguaDaApi(req);
    if (!l || !guiaNoIdioma(idioma === 'br', l === 'en' ? 'en' : 'pt-BR')) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(guiasDoIdioma(raizDoProjeto(), idioma));
  });
  // Baralho de frases de ouro (revisão espaçada em /curso/<idioma>/frases): as mesmas frases que os guias já publicam, em um só arquivo por idioma.
  app.get('/api/gramatica/:idioma/baralho', (req: Request, res: Response) => {
    const idioma = String(req.params.idioma);
    const l = linguaDaApi(req);
    const b = baralhoDoIdioma(raizDoProjeto(), idioma);
    if (!b || !l || !guiaNoIdioma(b.emIngles, l === 'en' ? 'en' : 'pt-BR')) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json(b);
  });
  app.get('/api/gramatica/:idioma/:slug', (req: Request, res: Response) => {
    const g = guiaPor(raizDoProjeto(), String(req.params.idioma), String(req.params.slug));
    const l = linguaDaApi(req);
    if (!g || !l || !guiaNoIdioma(g.emIngles, l === 'en' ? 'en' : 'pt-BR')) { res.status(404).json({ error: 'Não encontrado.' }); return; }
    res.set('Cache-Control', 'public, max-age=300').json({ guia: g, ...vizinhosDoGuia(raizDoProjeto(), g.idioma, g.slug), outros: guiasDoIdioma(raizDoProjeto(), g.idioma) });
  });

  // Áudio das sessões depois da 8ª: arquivos em server/audio-privado (fora de public/). Mesma regra do texto:
  // só sai para quem tem assinatura ativa. Em desenvolvimento sem cobrança configurada, libera para testar.
  // Na Vercel o áudio vem do R2 (bucket privado): a função verifica o acesso e responde 302 para uma
  // URL pré-assinada (60 s); o leitor segue o redirect e os Range funcionam contra o R2. O MP3 nunca
  // entra no pacote da função nem é servido estaticamente (server/audio-r2.ts).
  app.get('/api/audio/:idioma/:arquivo', criarRotaAudio({
    acessoLivreLocal: () => process.env.NODE_ENV !== 'production' && !cobrancaConfigurada(),
    autorizar: async (req, res) => {
      const u = await guarda(req, res); if (!u) return false;
      try {
        if (!(await acesso(u)).ativa) { res.status(403).json({ error: 'Assinatura necessária.' }); return false; }
      } catch (e) { console.error('audio', e); res.status(500).json({ error: 'Não foi possível verificar a assinatura.' }); return false; }
      return true;
    },
    audioBucketDisponivel: () => ehCloudflareWorker() && cfTemAudioBucket(),
    buscarAudioBucket: lerAudioDoBucketR2,
    r2Configurado,
    buscarR2: urlDoAudioPrivadoR2,
    buscarDisco: arquivoDoAudioPrivado,
  }));

  app.get('/api/billing/status', async (req: Request, res: Response) => {
    const u = await guarda(req, res); if (!u) return;
    try {
      res.set('Cache-Control', 'private, no-store').json(await acesso(u, true));
    } catch (e) { console.error('billing/status', e); res.status(500).json({ error: 'Não foi possível consultar a assinatura.' }); }
  });

  app.post('/api/billing/checkout', async (req: Request, res: Response) => {
    const u = await guarda(req, res); if (!u) return;
    if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) { nao(res); return; }
    try {
      const base = urlBase(req);
      const plano = req.body?.plano;
      if (!planoSiteValido(plano)) { res.status(400).json({ error: 'Plano inválido.' }); return; }
      // linvuu.com cobra em dólares (docs/PRECOS-DEFINIDOS.md): só mensal e anual, só cartão, sem código FUNDADORES.
      const dolar = perfilDaRequisicao(req) === 'global';
      if (dolar && !planoUsdValido(plano)) { res.status(400).json({ error: 'Plano indisponível neste site.' }); return; }
      if ((plano === 'plus' && !process.env.STRIPE_PRICE_ID_PLUS) ||
          (!dolar && plano === 'mensal' && !process.env.STRIPE_PRICE_ID) ||
          (dolar && plano === 'mensal' && !process.env.STRIPE_PRICE_ID_USD)) { nao(res); return; }
      const pix = plano === 'anual-pix';
      const anual = plano === 'anual' || plano === 'anual-pix';
      const plus = plano === 'plus';
      const pacote = plano === 'anual';
      // Quem já tem acesso não paga de novo pelo mesmo período (pacote sobre pacote soma; mensal sobre acesso ativo, não).
      const atual = await acesso(u, true);
      const pode = podeComprar(atual, plano);
      if (!pode.ok) { res.status(409).json({ error: pode.motivo === 'ja-assinante' ? 'Você já tem uma assinatura ativa.' : 'Você já tem acesso pago ativo.', motivo: pode.motivo }); return; }
      const medicao = validarMedicao(req.body?.medicao, req.ip, req.get('user-agent'));
      const c = await cliente(u, perfilDaRequisicao(req) === 'global' ? 'en' : 'pt-BR');
      // idioma do site (pt, en): o checkout do Stripe e a volta para o site ficam no mesmo idioma
      const idioma = dolar ? ('en' as const) : null;
      // O domínio determina o idioma e a moeda também no retorno.
      const perfil = perfilDaRequisicao(req);
      const rota = (cod: 'pt-BR' | 'en') => caminhoNoPerfil(perfil, cod, '/assinatura');
      // Duplo clique (ou nova tentativa da rede) com o mesmo pedido em 10 minutos devolve a MESMA sessão, não abre outra.
      const contexto = dolar ? safeReturnFragment(req.body?.contexto) : '';
      const opcoes = { idempotencyKey: (!dolar && plano !== 'mensal' ? 'checkout-sem-cupom-' : 'checkout-') + crypto.createHash('sha256').update(JSON.stringify([u.uid, plano, idioma, dolar, medicao, ...(contexto?[contexto]:[]), Math.floor(Date.now() / 600_000)])).digest('hex').slice(0, 40) };
      const comum = { customer: c, locale: (idioma ?? 'pt-BR') as 'pt-BR' | 'en', success_url: `${base}${rota(idioma ?? 'pt-BR')}?ok=1&session_id={CHECKOUT_SESSION_ID}${contexto}`, cancel_url: `${base}${rota(idioma ?? 'pt-BR')}${dolar ? '?cancelled=1&plano='+plano+contexto : ''}`, client_reference_id: u.uid, allow_promotion_codes: !dolar && plano === 'mensal' };
      const s = dolar
        ? (anual
          ? await stripe!.checkout.sessions.create({
              ...comum, mode: 'payment', payment_intent_data: { metadata: { uid: u.uid, site: base, plano } }, // sem lista fixa: o Stripe oferece, em USD, os meios que a conta tem ativos (cartão, Apple/Google Pay, Link, PayPal...)
              line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: CENTAVOS_USD.anual, product_data: { name: 'Linvuu: 12 months of access' } } }],
              metadata: { plano: 'anual', uid: u.uid, ...medicao, site: base },
              custom_text: { submit: { message: 'One payment, no automatic renewal, with a full refund within 7 days.' } },
            }, opcoes)
          : await stripe!.checkout.sessions.create({
              ...comum, mode: 'subscription', subscription_data: { metadata: { uid: u.uid, site: base, plano } },
              custom_text: { submit: { message: 'Full refund within 7 days. Cancel any time, no penalty.' } },
              line_items: [{ price: precoMensalUsdObrigatorio(process.env.STRIPE_PRICE_ID_USD), quantity: 1 }],
              metadata: { plano: 'mensal', uid: u.uid, ...medicao, site: base },
            }, opcoes))
        : pix
        ? await stripe!.checkout.sessions.create({
            ...comum, mode: 'payment', payment_intent_data: { metadata: { uid: u.uid, site: base, plano } }, allowed_payment_method_types: ['pix'],
            payment_method_options: { pix: { expires_after_seconds: 86400 } },
            line_items: [{ quantity: 1, price_data: { currency: 'brl', unit_amount: CENTAVOS['anual-pix'], product_data: { name: 'Linvuu: 12 meses de acesso (Pix)' } } }],
            metadata: { plano, uid: u.uid, ...medicao, site: base },
            custom_text: { submit: { message: 'Pagamento único por Pix, sem renovação automática. O QR code aparece na tela seguinte. Reembolso integral em até 7 dias.' } },
          }, opcoes)
        : pacote
        ? await stripe!.checkout.sessions.create({
            ...comum, mode: 'payment', payment_intent_data: { metadata: { uid: u.uid, site: base, plano } }, allowed_payment_method_types: ['card', 'boleto'],
            payment_method_options: { boleto: { expires_after_days: 3 }, card: { installments: { enabled: true } } },
            line_items: [{ quantity: 1, price_data: { currency: 'brl', unit_amount: CENTAVOS.anual, product_data: { name: 'Linvuu: 12 meses de acesso' } } }],
            metadata: { plano: 'anual', uid: u.uid, ...medicao, site: base },
            custom_text: { submit: { message: 'Pagamento único em até 12× no cartão ou boleto à vista, sem renovação automática, com reembolso integral em até 7 dias.' } },
          }, opcoes)
        : plus
        ? await stripe!.checkout.sessions.create({
            ...comum, mode: 'subscription', subscription_data: { metadata: { uid: u.uid, site: base, plano } },
            custom_text: { submit: { message: 'Linvuu Plus: acesso completo e encontro mensal ao vivo em grupo. Reembolso em até 7 dias; cancele quando quiser.' } },
            line_items: [{ price: precoPlusObrigatorio(process.env.STRIPE_PRICE_ID_PLUS), quantity: 1 }],
            metadata: { plano: 'plus', uid: u.uid, ...medicao, site: base },
          }, opcoes)
        : await stripe!.checkout.sessions.create({
            ...comum, mode: 'subscription', subscription_data: { metadata: { uid: u.uid, site: base, plano } },
            custom_text: { submit: { message: 'Reembolso integral em até 7 dias. Cancele quando quiser, sem multa.' } },
            line_items: [{ price: await preco(), quantity: 1 }],
            metadata: { plano: 'mensal', uid: u.uid, ...medicao, site: base },
          }, opcoes);
      if (!s.url) { nao(res); return; }
      await registrarFunil('checkout_aberto', s.id);
      res.json({ url: s.url });
    } catch (e) { console.error('billing/checkout', e); res.status(500).json({ error: 'Não foi possível abrir o pagamento.' }); }
  });

  // O retorno do navegador não prova pagamento. Consulte a sessão no servidor e
  // confira titular, domínio e acesso antes de permitir a confirmação analítica.
  app.get('/api/billing/confirmacao', async (req: Request, res: Response) => {
    res.set('Cache-Control', 'private, no-store');
    const u = await guarda(req, res); if (!u) return;
    if (!stripe) { nao(res); return; }
    const id = String(req.query.session_id ?? '');
    if (!/^cs_(test_|live_)?[A-Za-z0-9_]{4,200}$/.test(id)) { res.status(400).json({ error: 'Sessão inválida.' }); return; }
    try {
      const sessao = await stripe.checkout.sessions.retrieve(id);
      const titular = typeof sessao.customer === 'string' ? sessao.customer : sessao.customer?.id;
      if (sessao.client_reference_id !== u.uid || titular !== await cliente(u) || sessao.metadata?.site !== urlBase(req)) {
        res.status(404).json({ error: 'Sessão indisponível.' }); return;
      }
      const pago = sessao.payment_status === 'paid';
      const ativa = pago && (await acesso(u, true)).ativa;
      res.json({ pago, ativa, plano: sessao.metadata?.plano, moeda: sessao.currency });
    } catch (erro) {
      const inexistente = (erro as { code?: string })?.code === 'resource_missing';
      res.status(inexistente ? 404 : 503).json({ error: inexistente ? 'Sessão indisponível.' : 'Não foi possível confirmar o pagamento.' });
    }
  });

  app.post('/api/billing/portal', async (req: Request, res: Response) => {
    const u = await guarda(req, res); if (!u) return;
    if (!stripe) { nao(res); return; }
    try {
      const idioma = perfilDaRequisicao(req) === 'global' ? ('en' as const) : null;
      const s = await stripe!.billingPortal.sessions.create({ customer: await cliente(u, perfilDaRequisicao(req) === 'global' ? 'en' : 'pt-BR'), locale: idioma ?? 'pt-BR', return_url: `${urlBase(req)}${caminhoNoPerfil(perfilDaRequisicao(req), idioma ?? 'pt-BR', '/assinatura')}` });
      res.json({ url: s.url });
    } catch (e) { console.error('billing/portal', e); res.status(500).json({ error: 'Não foi possível abrir o portal.' }); }
  });
}

/** Livro de gramática: só entrega o HTML para quem tem acesso ativo (assinatura ou pacote pago). Nunca fica em public/. */
export function registrarLivroProtegido(app: Express) {
  const autorizarLivro = async (req: Request, res: Response) => {
    if (!cobrancaConfigurada()) { res.status(503).json({ error: 'Indisponível no momento.' }); return false; }
    const u = await usuario(req);
    if (!u) { res.status(401).json({ error: 'Entre na sua conta.' }); return false; }
    let a: Acesso;
    try { a = await acesso(u); } catch (e) { console.error('livro', e); res.status(503).json({ error: 'Indisponível no momento.' }); return false; }
    if (!a.ativa) { res.status(402).json({ error: 'Assinatura necessária.' }); return false; }
    if (!limitarConteudo(u.uid, res)) return false;
    res.locals.uid = u.uid;
    return true;
  };
  registrarPdf(app, autorizarLivro);
  app.get('/api/livros/gramatica-ru', async (req: Request, res: Response) => {
    if (!await autorizarLivro(req, res)) return;
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    try {
      const html = ehCloudflareWorker() ? await cfR2Get('server/conteudo/gramatica-ru.html') : fs.readFileSync(path.join(raizDoProjeto(), 'server', 'conteudo', 'gramatica-ru.html'), 'utf8');
      if (!html) { res.status(500).json({ error: 'Indisponível no momento.' }); return; }
      res.type('html').send(html);
    } catch (e) { console.error('livro/leitura', e); res.status(500).json({ error: 'Indisponível no momento.' }); }
  });
}
