// CLI SOMENTE LEITURA. Nunca salva respostas Stripe nem dados pessoais.
// node --import tsx scripts/relatorio-cfo.ts --key-file <arquivo-local> --out <relatorio.md>
import fs from 'node:fs';
import Stripe from 'stripe';
import { somarMeses } from '../server/acesso-calculo';

const arg = (nome: string) => { const i = process.argv.indexOf(nome); return i < 0 ? undefined : process.argv[i + 1]; };
const arquivo = arg('--key-file');
const chave = arquivo ? fs.readFileSync(arquivo, 'utf8').match(/[sr]k_live_[A-Za-z0-9]+/)?.[0] : process.env.STRIPE_SECRET_KEY;
if (!chave || !/^[sr]k_live_/.test(chave)) throw new Error('Forneça uma credencial de leitura de produção por arquivo local ou ambiente.');
const stripe = new Stripe(chave, { maxNetworkRetries: 2, timeout: 20_000 });
const agora = new Date();
const inicio = Date.UTC(agora.getUTCFullYear(), agora.getUTCMonth(), 1) / 1000;
const fim = Math.floor(agora.getTime() / 1000);
type Dominio = 'linvuu.com.br' | 'linvuu.com' | 'nao-atribuido';
const site = (url: string | undefined): Dominio => url === 'https://linvuu.com.br' ? 'linvuu.com.br' : url === 'https://linvuu.com' ? 'linvuu.com' : 'nao-atribuido';
const id = (v: unknown): string | null => typeof v === 'string' ? v : v && typeof v === 'object' && 'id' in v ? String(v.id) : null;
const dinheiro = (n: number) => (n / 100).toFixed(2);
let etapa = 'conta';
export function exigirListasCompletas(listas: readonly (readonly unknown[])[]) {
  // autoPagingToArray para ao atingir limit; não avisa que há páginas restantes.
  // Mesmo no caso exato de 10.000, exigir reconciliação em vez de assumir total.
  if (listas.some(lista => lista.length >= 10_000)) throw new Error('limite-de-paginacao');
}

async function executar() {
  // Todas as operações abaixo são GET. Sem criação de cliente, cobrança ou evento.
  const conta = await stripe.accounts.retrieve();
  etapa = 'identidade';
  if (conta.id !== 'acct_1TkWuUA7XqBfDrgm') throw new Error('Conta diferente da Linvuu.');
  const saldo = await stripe.balance.retrieve();
  etapa = 'modo';
  if (!saldo.livemode) throw new Error('Modo de teste não representa receita.');
  etapa = 'listas';
  const [subs, sessoes, movimentos, cobrancas, reembolsos] = await Promise.all([
    stripe.subscriptions.list({ status: 'all', limit: 100 }).autoPagingToArray({ limit: 10_000 }),
    stripe.checkout.sessions.list({ status: 'complete', limit: 100 }).autoPagingToArray({ limit: 10_000 }),
    stripe.balanceTransactions.list({ created: { gte: inicio, lte: fim }, limit: 100 }).autoPagingToArray({ limit: 10_000 }),
    stripe.charges.list({ limit: 100 }).autoPagingToArray({ limit: 10_000 }),
    stripe.refunds.list({ limit: 100 }).autoPagingToArray({ limit: 10_000 }),
  ]);
  exigirListasCompletas([subs, sessoes, movimentos, cobrancas, reembolsos]);
  etapa = 'agregacao';
  const dominios: Dominio[] = ['linvuu.com.br', 'linvuu.com', 'nao-atribuido'];
  const porSub = new Map<string, Dominio>();
  const porPi = new Map<string, Dominio>();
  for (const s of sessoes) {
    if (id(s.subscription)) porSub.set(id(s.subscription)!, site(s.metadata?.site));
    if (id(s.payment_intent)) porPi.set(id(s.payment_intent)!, site(s.metadata?.site));
  }
  const dominioSub = (s: Stripe.Subscription) => porSub.get(s.id) ?? site(s.metadata.site);
  const dominioCharge = (c: Stripe.Charge) => porPi.get(id(c.payment_intent) ?? '') ?? site(c.metadata.site);
  const porFonte = new Map<string, Dominio>();
  for (const c of cobrancas) porFonte.set(c.id, dominioCharge(c));
  for (const r of reembolsos) porFonte.set(r.id, porFonte.get(id(r.charge) ?? '') ?? 'nao-atribuido');
  const linhas = [
    '# Linvuu — receita verificada na Stripe', '',
    `Consultado em ${agora.toISOString()}. Mês corrente em UTC, de ${new Date(inicio * 1000).toISOString()} até a consulta.`,
    '', 'Modo de produção, somente leitura, paginação completa. Valores em unidades de cada moeda; nunca somados entre BRL e USD.',
    'Origem por metadata.site do Checkout/assinatura/cobrança. Ausência de vínculo fica não atribuída; moeda sozinha não prova domínio.',
    '', `Cobertura total da conta: ${subs.length} assinaturas, ${sessoes.length} checkouts concluídos, ${cobrancas.length} cobranças e ${reembolsos.length} reembolsos.`,
  ];
  for (const d of dominios) {
    const ss = subs.filter(s => dominioSub(s) === d);
    const ativos = ss.filter(s => s.status === 'active');
    const pagos = sessoes.filter(s => site(s.metadata?.site) === d && s.payment_status === 'paid');
    const anuais = pagos.filter(s => s.mode === 'payment' && ['anual', 'anual-pix'].includes(s.metadata?.plano ?? ''));
    const cobran = cobrancas.filter(c => dominioCharge(c) === d && c.paid);
    const mo = movimentos.filter(m => (porFonte.get(id(m.source) ?? '') ?? 'nao-atribuido') === d);
    linhas.push('', `## ${d}`, '', `Assinaturas ativas: ${ativos.length} (medido). Clientes recorrentes ativos: ${new Set(ativos.map(s => id(s.customer))).size}.`,
      `Checkouts criados no mês e atualmente pagos: ${pagos.filter(s => s.created >= inicio).length}; anuais: ${anuais.filter(s => s.created >= inicio).length}; recorrentes: ${pagos.filter(s => s.created >= inicio && s.mode === 'subscription').length}. A criação do checkout não é a data de liquidação.`);
    const moedas = new Set([...ativos.map(s => s.currency), ...mo.map(m => m.currency), ...cobran.map(c => c.currency), d === 'linvuu.com' ? 'usd' : 'brl']);
    for (const moeda of moedas) {
      let mrr = 0, descontosOuTarifasEspeciais = false;
      for (const s of ativos.filter(s => s.currency === moeda)) {
        if (s.discounts.length || s.items.has_more) descontosOuTarifasEspeciais = true;
        for (const item of s.items.data) {
          const p = item.price, r = p.recurring;
          if (!r || p.unit_amount == null || r.usage_type === 'metered' || item.discounts.length) { descontosOuTarifasEspeciais = true; continue; }
          const fatores = { month: 1, year: 1 / 12, week: 52 / 12, day: 365 / 12 };
          mrr += p.unit_amount * (item.quantity ?? 1) * fatores[r.interval] / r.interval_count;
        }
      }
      const mm = mo.filter(m => m.currency === moeda);
      const vendas = mm.filter(m => ['charge', 'payment', 'refund', 'payment_refund'].includes(m.type));
      const cc = cobran.filter(c => c.currency === moeda);
      const net = cc.reduce((v, c) => v + c.amount - c.amount_refunded, 0);
      const clientes = new Set(cc.map(c => id(c.customer)).filter(Boolean));
      const coorte7 = cc.filter(c => c.created >= inicio && c.created <= fim - 7 * 86400);
      const reembolsadas7 = coorte7.filter(c => reembolsos.some(r => id(r.charge) === c.id && r.status === 'succeeded' && r.created <= c.created + 7 * 86400));
      linhas.push(`- ${moeda.toUpperCase()}: MRR recorrente bruto ${dinheiro(mrr)}; MRR após descontos ${descontosOuTarifasEspeciais ? 'não apurado — descontos/tarifa especial exigem reconciliação' : dinheiro(mrr)}. Anual avulso não é MRR recorrente.`,
        `- Saldo Stripe movimentado no mês (${moeda.toUpperCase()}): bruto ${dinheiro(mm.reduce((n, m) => n + m.amount, 0))}, taxas ${dinheiro(mm.reduce((n, m) => n + m.fee, 0))}, líquido ${dinheiro(mm.reduce((n, m) => n + m.net, 0))}. Inclui ajustes/payouts presentes no extrato; não equivale a depósito bancário ou só vendas.`,
        `- Caixa de vendas e reembolsos registrado na Stripe no mês (${moeda.toUpperCase()}), líquido de taxas: ${dinheiro(vendas.reduce((n, m) => n + m.net, 0))}. Não inclui aportes, saques e outros ajustes.`,
        `- Receita histórica líquida de reembolsos por cliente pagante (${moeda.toUpperCase()}): ${clientes.size ? dinheiro(net / clientes.size) : 'não aplicável — nenhum cliente pagante atribuído'}. Observado; não é previsão de LTV.`,
        `- Reembolso em até 7 dias, coorte de compras do mês já observada por 7 dias: ${coorte7.length ? `${reembolsadas7.length}/${coorte7.length} (${(100 * reembolsadas7.length / coorte7.length).toFixed(2)}%)` : 'não aplicável — denominador zero'}.`);
    }
    linhas.push(`Churn mensal: ${ss.length ? 'não apurado — requer snapshot do estado da base no início do mês; created/canceled_at não reconstituem todas as transições' : 'não aplicável — nenhuma assinatura na base histórica atribuída'}.`);
  }
  linhas.push('', '## Limites', '',
    '- Crédito no saldo Stripe, disponibilidade para saque e depósito bancário são medidas diferentes.',
    '- Renovações sem metadata/site ou vínculo de Checkout permanecem não atribuídas. Não inferir domínio pela moeda.',
    '- LTV projetado, CAC, margem e custos Cloudflare/IA não foram medidos por este script.',
    '- Pacotes anuais não são assinaturas recorrentes; direitos efetivamente vigentes e empilhamento são calculados no servidor, não por este relatório.',
    `- Referência de duração: 12 meses usam calendário UTC (exemplo de início hoje: ${new Date(somarMeses(fim, 12) * 1000).toISOString()}).`,
    '- Um relatório financeiro não substitui compra de teste, entrega do webhook e acesso autenticado aos arquivos.', '');
  etapa = 'arquivo';
  const destino = arg('--out');
  if (!destino) throw new Error('Informe --out para salvar o relatório agregado.');
  fs.writeFileSync(destino, linhas.join('\n'));
  console.log('Relatório agregado salvo; nenhum dado pessoal ou segredo incluído.');
}
await executar().catch((erro: unknown) => {
  const e = erro as { type?: string; statusCode?: number; code?: string; param?: string };
  console.error('Relatório interrompido; nenhum resultado parcial é medição completa.', { etapa, tipo: e.type, http: e.statusCode, codigo: e.code, parametro: e.param });
  process.exitCode = 1;
});

