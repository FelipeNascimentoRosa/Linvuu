import { CENTAVOS, CENTAVOS_USD } from '../src/config/planos.ts';
import type { Express } from 'express';
import { firebaseAdmin, projetoFirebase } from './firebase-admin';
import { cfAudioBucket, cfContentBucket, cfLivrosBucket, ehCloudflareWorker } from './cf-fs';

type Verificacao = { nome: string; verificar: (signal: AbortSignal) => Promise<void> };
type Resultado = { ok: boolean; checkedAt: string };

/** Uma execução por vez, cache curto e prazo total; nunca devolve credenciais ou erros internos. */
export function criarVerificadorProntidao(verificacoes: Verificacao[], opcoes: {
  timeoutMs?: number; cacheMs?: number; agora?: () => number; falhou?: (nome: string) => void;
} = {}) {
  const { timeoutMs = 5000, cacheMs = 60000, agora = Date.now, falhou = () => {} } = opcoes;
  let guardado: { resultado: Resultado; ate: number } | null = null;
  let pendente: Promise<Resultado> | null = null;
  // Uma dependência que ignore AbortSignal não deve acumular trabalhos em cada consulta.
  let trabalho: Promise<boolean> | null = null;
  return (): Promise<Resultado> => {
    if (guardado && agora() < guardado.ate) return Promise.resolve({ ...guardado.resultado });
    if (pendente) return pendente.then((r) => ({ ...r }));
    if (trabalho) return Promise.resolve({ ok: false, checkedAt: new Date(agora()).toISOString() });
    const controle = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    trabalho = Promise.all(verificacoes.map(async (v) => {
      try { await v.verificar(controle.signal); return true; }
      catch { falhou(v.nome); return false; }
    })).then((valores) => valores.length > 0 && valores.every(Boolean));
    const atual = trabalho;
    void atual.finally(() => { if (trabalho === atual) trabalho = null; });
    const prazo = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => { controle.abort(); falhou('timeout'); resolve(false); }, timeoutMs);
    });
    pendente = Promise.race([atual, prazo]).then((ok) => {
      const resultado = { ok, checkedAt: new Date(agora()).toISOString() };
      guardado = { resultado, ate: agora() + cacheMs };
      return resultado;
    }).finally(() => { clearTimeout(timer); pendente = null; });
    return pendente.then((r) => ({ ...r }));
  };
}

export function verificacoesProducao(): Verificacao[] {
  return [
    { nome: 'configuracao', verificar: async () => {
      if (process.env.APP_URL !== 'https://linvuu.com.br' || !process.env.STRIPE_WEBHOOK_SECRET) throw new Error('configuracao');
    } },
    { nome: 'entrega', verificar: async () => {
      if (!ehCloudflareWorker()) return;
      // Só valida os bindings, sem consultar arquivos pagos a pedido de visitantes.
      // Integridade dos objetos é comprovada pela homologação autenticada.
      for (const bucket of [cfContentBucket(), cfAudioBucket(), cfLivrosBucket()]) {
        if (typeof bucket?.get !== 'function' || typeof bucket?.head !== 'function') throw new Error('entrega');
      }
    } },
    { nome: 'firebase', verificar: async (signal) => {
      if (!projetoFirebase || !/^[a-z][a-z0-9-]+$/.test(projetoFirebase)) throw new Error('projeto');
      const credencial = firebaseAdmin().options.credential;
      if (!credencial) throw new Error('credencial');
      const token = await credencial.getAccessToken();
      signal.throwIfAborted();
      // Lê metadados do banco, nunca documentos de alunos; comprova credencial e alcance do Firestore.
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${projetoFirebase}/databases/(default)`, {
        headers: { Authorization: `Bearer ${token.access_token}` }, signal,
      });
      await r.body?.cancel();
      if (!r.ok) throw new Error('firebase');
    } },
    { nome: 'stripe', verificar: async (signal) => {
      const chave = process.env.STRIPE_SECRET_KEY;
      const preco = process.env.STRIPE_PRICE_ID;
      if (!chave || !preco || !process.env.STRIPE_PRICE_ID_PLUS || !process.env.STRIPE_PRICE_ID_USD || !/^price_[a-zA-Z0-9]+$/.test(preco)) {
        // Diagnóstico do log: só a categoria, nunca o valor da variável.
        console.error(`[Linvuu] prontidao stripe etapa=config categoria=${!chave || !preco || !process.env.STRIPE_PRICE_ID_PLUS || !process.env.STRIPE_PRICE_ID_USD ? 'variavel-ausente' : 'formato-preco'}`);
        throw new Error('configuracao');
      }
      // Somente GET: verifica a chave e o preço configurado, sem criar cliente ou cobrança.
      // O log regista só código HTTP, etapa, categoria sanitizada e duração — nunca credenciais,
      // cabeçalhos Authorization, valores de preço ou o corpo da resposta do Stripe.
      const consultar = async (id: string, etapa: string, moeda: string, centavos: number, erroPreco: string, erroDivergente: string) => {
        const inicio = Date.now();
        let r: Response;
        try {
          r = await fetch(`https://api.stripe.com/v1/prices/${id}`, { headers: { Authorization: `Bearer ${chave}` }, signal });
        } catch {
          console.error(`[Linvuu] prontidao stripe etapa=${etapa} categoria=${signal.aborted ? 'timeout' : 'rede'} ms=${Date.now() - inicio}`);
          throw new Error('stripe');
        }
        const ms = Date.now() - inicio;
        if (!r.ok) {
          await r.body?.cancel();
          console.error(`[Linvuu] prontidao stripe etapa=${etapa} http=${r.status} ms=${ms}`);
          throw new Error('stripe');
        }
        const p = await r.json() as { active?: boolean; livemode?: boolean; type?: string; currency?: string; unit_amount?: number | null; recurring?: { interval?: string; interval_count?: number } | null };
        const categoria = !p.active ? 'preco-inativo' : !p.livemode ? 'modo-teste' : p.type !== 'recurring' ? 'tipo' : p.currency !== moeda ? 'moeda' : null;
        if (categoria) {
          console.error(`[Linvuu] prontidao stripe etapa=${etapa} categoria=${categoria} ms=${ms}`);
          throw new Error(erroPreco);
        }
        // O valor anunciado (src/config/planos.ts) tem de ser o cobrado: CENTAVOS.mensal/plus/USD por mês, nem outro valor nem outro intervalo.
        const divergente = p.unit_amount !== centavos ? 'valor' : p.recurring?.interval !== 'month' || (p.recurring?.interval_count ?? 1) !== 1 ? 'intervalo' : null;
        if (divergente) {
          console.error(`[Linvuu] prontidao stripe etapa=${etapa} categoria=${divergente} ms=${ms}`);
          throw new Error(erroDivergente);
        }
      };
      await consultar(preco, 'preco-brl', 'brl', CENTAVOS.mensal, 'preco', 'preco-divergente');
      const plus = process.env.STRIPE_PRICE_ID_PLUS;
      if (plus) {
        if (!/^price_[a-zA-Z0-9]+$/.test(plus)) {
          console.error('[Linvuu] prontidao stripe etapa=config-plus categoria=formato-preco');
          throw new Error('configuracao');
        }
        await consultar(plus, 'preco-plus', 'brl', CENTAVOS.plus, 'preco-plus', 'preco-plus-divergente');
      }
      // Ambos os domínios e o Plus anunciado precisam estar prontos.
      const usd = process.env.STRIPE_PRICE_ID_USD;
      if (usd) {
        if (!/^price_[a-zA-Z0-9]+$/.test(usd)) {
          console.error('[Linvuu] prontidao stripe etapa=config categoria=formato-preco');
          throw new Error('configuracao');
        }
        await consultar(usd, 'preco-usd', 'usd', CENTAVOS_USD.mensal, 'preco-usd', 'preco-usd-divergente');
      }
    } },
  ];
}

export function registrarProntidao(app: Express) {
  // O /readyz não revela configuração (testar-seguranca.mjs exige só {ok, checkedAt}). Mas sem a mensal em dólares o linvuu.com
  // não vende e sem STRIPE_PRICE_ID_PLUS o Plus fica indisponível: o aviso fica no log do servidor, sem expor nada ao público.
  if (!process.env.STRIPE_PRICE_ID_USD) console.warn('[Linvuu] STRIPE_PRICE_ID_USD ausente: a mensal em dólares (linvuu.com) não será vendida');
  if (!process.env.STRIPE_PRICE_ID_PLUS) console.warn('[Linvuu] STRIPE_PRICE_ID_PLUS ausente: o plano Linvuu Plus (.com.br) ficará indisponível');
  const verificar = criarVerificadorProntidao(verificacoesProducao(), {
    falhou: (nome) => console.error(`[Linvuu] prontidao indisponivel: ${nome}`),
  });
  app.get('/readyz', async (_req, res) => {
    const resultado = await verificar();
    res.set('Cache-Control', 'private, no-store');
    res.status(resultado.ok ? 200 : 503).json(resultado);
  });
}
