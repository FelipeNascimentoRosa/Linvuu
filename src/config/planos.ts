// Plano da Linvuu. Cada aula tem 4 sessões; as 2 primeiras aulas de cada curso são grátis.
// Preços canónicos: docs/PRECOS-DEFINIDOS.md — mudar um valor aqui exige atualizar esse documento no mesmo PR.
export const AULAS_GRATIS = 2;
export const SESSOES_POR_AULA = 4;
export const SESSOES_GRATIS = AULAS_GRATIS * SESSOES_POR_AULA;
export const gratis = (dia: number) => dia <= SESSOES_GRATIS;

export const PRECO_MENSAL = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 59,90';
export const PRECO_ANUAL = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 598,80'; // 12 meses, em até 12× no cartão ou boleto
export const PRECO_ANUAL_MES = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 49,90'; // parcela mensal em 12× (598,80 / 12)
export const PRECO_ANUAL_PIX = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 500'; // 12 meses à vista no Pix
export const PRECO_ANUAL_PIX_MES = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 41,67'; // equivalência mensal no Anual Pix (500 / 12)
export const PRECO_PLUS = import.meta.env?.VITE_ALVO === 'apk' ? '' : 'R$ 179'; // Linvuu Plus mensal
/** Código de fundador (ex-alunos da Udemy), só no .com.br: 50% no mensal, para sempre. Fonte: docs/PRECOS-DEFINIDOS.md («Fundadores»). */
export const FUNDADORES = import.meta.env?.VITE_ALVO === 'apk' ? null : { codigo: 'FUNDADORES', precoMes: 'R$ 29,95', validade: '30/01/2027' } as const;

/** Fonte única dos valores cobrados (centavos de real) e da duração de cada plano. O servidor cobra por aqui, o JSON-LD e as
 * páginas mostram a partir daqui, e scripts/testar-contrato-billing.ts confere que os textos acima batem com estes números. */
export const CENTAVOS = { mensal: 5990, anual: 59880, 'anual-pix': 50000, plus: 17900 } as const;
/** Chaves trimestrais mantidas apenas para compatibilidade histórica de cálculo de acesso/webhooks (server/acesso-calculo.ts). */
export const MESES_DO_PACOTE = { trimestral: 3, 'trimestral-pix': 3, anual: 12, 'anual-pix': 12 } as const;
export type PlanoPacote = keyof typeof MESES_DO_PACOTE;
/** Linvuu.com (inglês) cobra em dólares; linvuu.com.br (português) em reais. Fonte: docs/PRECOS-DEFINIDOS.md («Internacional — em dólares»).
 * Fora do Brasil só existem o mensal e o anual: sem Pix, sem boleto, sem Plus e sem o código FUNDADORES. */
export const CENTAVOS_USD = { mensal: 1999, anual: 14900 } as const;
export type PlanoUsd = keyof typeof CENTAVOS_USD;
export const dolar = (centavos: number) => 'US$' + (centavos / 100).toFixed(2);
const sem = (v: string) => (import.meta.env?.VITE_ALVO === 'apk' ? '' : v);
/** Preços para exibir, por idioma do site (pt-BR → reais; en → dólares). O servidor cobra por CENTAVOS / CENTAVOS_USD. */
export const PRECOS = {
  'pt-BR': { moeda: 'BRL', mensal: PRECO_MENSAL, anual: PRECO_ANUAL, anualMes: PRECO_ANUAL_MES, anualPix: PRECO_ANUAL_PIX, anualPixMes: PRECO_ANUAL_PIX_MES, plus: PRECO_PLUS },
  en: { moeda: 'USD', mensal: sem(dolar(CENTAVOS_USD.mensal)), anual: sem(dolar(CENTAVOS_USD.anual)), anualMes: sem(dolar(Math.round(CENTAVOS_USD.anual / 12))), anualPix: '', anualPixMes: '', plus: '' },
} as const;
export const precosDo = (codigo: 'pt-BR' | 'en') => PRECOS[codigo];
/** 5990 → "59.90" (formato schema.org). */
export const precoSchema = (centavos: number) => (centavos / 100).toFixed(2);
