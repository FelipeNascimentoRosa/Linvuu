// Portão local: reutiliza contratos e handlers existentes. Não é compra externa.
import { spawnSync } from 'node:child_process';
const testes = [
  'testar-contrato-billing.ts', 'testar-billing-webhook.ts', 'testar-webhook-eventos.ts',
  'testar-acesso-calculo.ts', 'testar-cobranca-eventos.ts', 'testar-registro-acesso.ts',
  'testar-prontidao.ts', 'testar-livros-pdf.ts', 'testar-audio-autorizacao.ts',
  'testar-audio-bucket-worker.ts', 'testar-recibos-webhook.mjs',
  'testar-relatorio-cfo.mjs',
  'testar-compra-http.mjs', 'testar-receita-real.mjs',
];
for (const teste of testes) {
  const args = [...(teste.endsWith('.mjs') ? ['--experimental-test-module-mocks'] : []), '--import', 'tsx', `scripts/${teste}`];
  const r = spawnSync(process.execPath, args, { stdio: 'inherit', timeout: 120_000 });
  if (r.error || r.status !== 0) { console.error(`FALHOU: ${teste}`); process.exit(1); }
}
console.log(`OK: ${testes.length} suítes locais; serviços externos simulados. Homologação externa registrada separadamente.`);
