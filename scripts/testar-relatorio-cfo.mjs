import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
const agora = Math.floor(Date.now() / 1000);
const lista = data => ({ list: () => ({ autoPagingToArray: async () => data }) });
const fake = {
  accounts: { retrieve: async () => ({ id: 'acct_1TkWuUA7XqBfDrgm' }) },
  balance: { retrieve: async () => ({ livemode: true }) },
  subscriptions: lista([{ id: 'sub_br', status: 'active', customer: 'cus_PII', currency: 'brl', metadata: { site: 'https://linvuu.com.br' }, discounts: [], items: { has_more: false, data: [{ quantity: 2, discounts: [], price: { unit_amount: 5990, recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed' } } }] } }]),
  checkout: { sessions: lista([{ id: 'cs_anual', mode: 'payment', payment_status: 'paid', created: agora, customer: 'cus_PII', payment_intent: 'pi_1', metadata: { site: 'https://linvuu.com', plano: 'anual' } }]) },
  charges: lista([{ id: 'ch_1', payment_intent: 'pi_1', customer: 'cus_PII', paid: true, created: agora - 8 * 86400, currency: 'usd', amount: 14900, amount_refunded: 1000, metadata: {}, receipt_email: 'privado@example.com' }]),
  refunds: lista([{ id: 're_1', charge: 'ch_1', created: agora - 7 * 86400, status: 'succeeded' }]),
  balanceTransactions: lista([
    { source: 'ch_1', currency: 'usd', type: 'charge', amount: 14900, fee: 500, net: 14400 },
    { source: 're_1', currency: 'usd', type: 'refund', amount: -1000, fee: 0, net: -1000 },
    { source: null, currency: 'brl', type: 'adjustment', amount: 999, fee: 0, net: 999 },
  ]),
};
mock.module('stripe', { defaultExport: class { constructor() { return fake; } } });
process.env.STRIPE_SECRET_KEY = 'sk_live_fixture_local';
const destino = path.join(process.cwd(), '.wrangler', 'cfo-fixture.md');
fs.mkdirSync(path.dirname(destino), { recursive: true });
process.argv.push('--out', destino);
const { exigirListasCompletas } = await import('./relatorio-cfo.ts');
assert.doesNotThrow(() => exigirListasCompletas([Array(9999)]));
assert.throws(() => exigirListasCompletas([Array(10000)]), /limite-de-paginacao/);
const texto = fs.readFileSync(destino, 'utf8');
assert.match(texto, /MRR recorrente bruto 119\.80/);
assert.match(texto, /USD: MRR recorrente bruto 0\.00/);
assert.match(texto, /líquido de taxas: 134\.00/);
assert.match(texto, /139\.00.*Observado/);
assert.match(texto, /líquido 9\.99/);
assert.match(texto, /Churn mensal: não apurado/);
assert.doesNotMatch(texto, /cus_PII|privado@example|sk_live_fixture|pi_1|sub_br/);
console.log('OK: MRR, anual não recorrente, taxas, estorno, atribuição incompleta e ausência de PII.');
