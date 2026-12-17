/**
 * Diagnóstico de dependências de cobrança usando APENAS NOMES de variáveis.
 * Nunca lê, armazena ou imprime valores de segredos.
 */
export type DominioBilling = 'linvuu.com.br' | 'linvuu.com';

export interface RequisitoPlano {
  dominio: DominioBilling;
  plano: string;
  moeda: 'BRL' | 'USD';
  periodicidade: 'mensal' | 'anual (12 meses)';
  variaveisObrigatorias: readonly string[];
  efeitoSeFaltar: string;
}

export const MATRIZ_DEPENDENCIAS_BILLING: readonly RequisitoPlano[] = [
  {
    dominio: 'linvuu.com.br',
    plano: 'mensal',
    moeda: 'BRL',
    periodicidade: 'mensal',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRICE_ID', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Checkout/status/webhook indisponível (503) ou falha em precoMensalObrigatorio (500).',
  },
  {
    dominio: 'linvuu.com.br',
    plano: 'anual',
    moeda: 'BRL',
    periodicidade: 'anual (12 meses)',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Checkout/webhook indisponível (503); não abre sessão de pagamento nem confirma acesso.',
  },
  {
    dominio: 'linvuu.com.br',
    plano: 'anual-pix',
    moeda: 'BRL',
    periodicidade: 'anual (12 meses)',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Checkout Pix/webhook indisponível (503); confirmação assíncrona de Pix não processa.',
  },
  {
    dominio: 'linvuu.com.br',
    plano: 'plus',
    moeda: 'BRL',
    periodicidade: 'mensal',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRICE_ID_PLUS', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Linvuu Plus indisponível no checkout (503) e verificação de preço ausente no /readyz.',
  },
  {
    dominio: 'linvuu.com',
    plano: 'mensal',
    moeda: 'USD',
    periodicidade: 'mensal',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRICE_ID_USD', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Sem STRIPE_SECRET_KEY/WEBHOOK_SECRET o checkout USD retorna 503; sem STRIPE_PRICE_ID_USD o mensal USD retorna 503.',
  },
  {
    dominio: 'linvuu.com',
    plano: 'anual',
    moeda: 'USD',
    periodicidade: 'anual (12 meses)',
    variaveisObrigatorias: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'APP_URL', 'FIREBASE_SERVICE_ACCOUNT_JSON'],
    efeitoSeFaltar: 'Checkout anual USD e webhook indisponíveis (503).',
  },
] as const;

export interface DiagnosticoPlano {
  dominio: DominioBilling;
  plano: string;
  moeda: 'BRL' | 'USD';
  periodicidade: string;
  presentes: string[];
  ausentes: string[];
  pronto: boolean;
  efeitoSeFaltar: string;
}

export interface RelatorioDependenciasBilling {
  ok: boolean;
  todasAusentes: string[];
  planos: DiagnosticoPlano[];
}

export function diagnosticarDependenciasBilling(nomesPresentes: Iterable<string>): RelatorioDependenciasBilling {
  const presentesSet = new Set<string>();
  for (const nome of nomesPresentes) {
    const limpo = nome.trim();
    if (limpo) presentesSet.add(limpo);
  }

  const ausentesSet = new Set<string>();
  const planos: DiagnosticoPlano[] = MATRIZ_DEPENDENCIAS_BILLING.map((item) => {
    const presentes = item.variaveisObrigatorias.filter((v) => presentesSet.has(v));
    const ausentes = item.variaveisObrigatorias.filter((v) => !presentesSet.has(v));
    for (const a of ausentes) ausentesSet.add(a);
    return {
      dominio: item.dominio,
      plano: item.plano,
      moeda: item.moeda,
      periodicidade: item.periodicidade,
      presentes,
      ausentes,
      pronto: ausentes.length === 0,
      efeitoSeFaltar: item.efeitoSeFaltar,
    };
  });

  return {
    ok: ausentesSet.size === 0,
    todasAusentes: [...ausentesSet].sort(),
    planos,
  };
}
