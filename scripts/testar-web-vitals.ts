import assert from 'node:assert/strict';
import { criarAnalytics } from '../src/lib/analytics';
import { arredondarWebVital, classificarWebVital } from '../src/lib/webVitals';

assert.equal(classificarWebVital('LCP', 2400), 'good');
assert.equal(classificarWebVital('LCP', 2500), 'good');
assert.equal(classificarWebVital('LCP', 3200), 'needs-improvement');
assert.equal(classificarWebVital('LCP', 4000), 'needs-improvement');
assert.equal(classificarWebVital('LCP', 4500), 'poor');

assert.equal(classificarWebVital('INP', 120), 'good');
assert.equal(classificarWebVital('INP', 200), 'good');
assert.equal(classificarWebVital('INP', 350), 'needs-improvement');
assert.equal(classificarWebVital('INP', 501), 'poor');

assert.equal(classificarWebVital('CLS', 0.05), 'good');
assert.equal(classificarWebVital('CLS', 0.1), 'good');
assert.equal(classificarWebVital('CLS', 0.18), 'needs-improvement');
assert.equal(classificarWebVital('CLS', 0.3), 'poor');

assert.equal(arredondarWebVital('LCP', 1234.6), 1235);
assert.equal(arredondarWebVital('INP', 88.2), 88);
assert.equal(arredondarWebVital('CLS', 0.043219), 0.0432);
assert.equal(arredondarWebVital('LCP', -5), 0);

const data = new Map<string, string>();
const store = {
  getItem: (k: string) => data.get(k) ?? null,
  setItem: (k: string, v: string) => { data.set(k, v); },
  removeItem: (k: string) => { data.delete(k); },
};
const calls: string[] = [];
const send = (async (_url: unknown, init: RequestInit) => {
  calls.push(String(init.body));
  return new Response('{}', { status: 200 });
}) as typeof fetch;

const analytics = criarAnalytics(
  {
    token: 'phc_fixture_not_a_real_token',
    host: 'https://us.i.posthog.com',
    platform: 'web',
    environment: 'test',
    locale: 'pt-BR',
    version: 'test',
  },
  store,
  send,
);

assert.equal(await analytics.capture('web_vital', { page: 'home', metric: 'LCP', value: 1850, cwv_rating: 'good' }), false);
assert.equal(calls.length, 0, 'CWV não é enviado sem consentimento opt-in');

analytics.choose('yes');
assert.equal(
  await analytics.capture('web_vital', {
    page: 'home',
    metric: 'LCP',
    value: 1850,
    cwv_rating: 'good',
    url: 'https://linvuu.com.br/?secret=1',
    email: 'leak@example.com',
  }),
  true,
);
const okBody = JSON.parse(calls[0]!);
assert.equal(okBody.event, 'web_vital');
assert.equal(okBody.properties.page, 'home');
assert.equal(okBody.properties.metric, 'LCP');
assert.equal(okBody.properties.value, 1850);
assert.equal(okBody.properties.cwv_rating, 'good');
assert.doesNotMatch(calls[0]!, /secret|leak@example|linvuu\.com\.br/);

await analytics.capture('web_vital', { metric: 'FID', value: -10, cwv_rating: 'inventado' });
const invalidBody = JSON.parse(calls[1]!);
assert.equal(invalidBody.properties.metric, undefined);
assert.equal(invalidBody.properties.value, undefined);
assert.equal(invalidBody.properties.cwv_rating, undefined);

console.log('ok: Core Web Vitals RUM (limiares, arredondamento, opt-in e minimização)');
