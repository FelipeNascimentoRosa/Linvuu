import fs from 'node:fs';
import path from 'node:path';
import { diagnosticarDependenciasBilling } from '../server/billing-dependencias.ts';

function coletarNomes(argv: string[]): Set<string> {
  const nomes = new Set<string>();
  let usouEntradaExplicita = false;

  for (const arg of argv) {
    if (arg.startsWith('--nomes=')) {
      usouEntradaExplicita = true;
      for (const item of arg.slice('--nomes='.length).split(',')) {
        if (item.trim()) nomes.add(item.trim());
      }
    } else if (arg.startsWith('--wrangler-json=')) {
      usouEntradaExplicita = true;
      const p = path.resolve(arg.slice('--wrangler-json='.length));
      const cfg = JSON.parse(fs.readFileSync(p, 'utf8')) as { vars?: Record<string, string> };
      for (const [k, v] of Object.entries(cfg.vars ?? {})) {
        if (typeof v === 'string' && v.length > 0) nomes.add(k);
      }
    } else if (arg.startsWith('--secrets-json=')) {
      usouEntradaExplicita = true;
      const p = path.resolve(arg.slice('--secrets-json='.length));
      const lista = JSON.parse(fs.readFileSync(p, 'utf8')) as Array<{ name?: string }>;
      for (const item of lista) {
        if (item?.name) nomes.add(item.name);
      }
    }
  }

  if (!usouEntradaExplicita) {
    for (const [k, v] of Object.entries(process.env)) {
      if (typeof v === 'string' && v.trim().length > 0) nomes.add(k);
    }
  }

  return nomes;
}

const nomes = coletarNomes(process.argv.slice(2));
const relatorio = diagnosticarDependenciasBilling(nomes);

if (relatorio.ok) {
  console.log('OK: todas as dependências obrigatórias de receita estão declaradas por nome (6/6 planos prontos).');
  process.exit(0);
}

console.error(`FALHA: dependências obrigatórias de receita ausentes (${relatorio.todasAusentes.length}): ${relatorio.todasAusentes.join(', ')}`);
for (const p of relatorio.planos) {
  if (!p.pronto) {
    console.error(`  - [${p.dominio}] plano=${p.plano} (${p.moeda}, ${p.periodicidade}) -> faltam: ${p.ausentes.join(', ')} | efeito: ${p.efeitoSeFaltar}`);
  }
}
process.exit(1);
