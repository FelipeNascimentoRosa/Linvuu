# Preços definidos da Linvuu (atualizado em 29/11/2026)

**Aprovado pelo Felipe (fundador), 29/11/2026 (Opção A simplificada — 3 planos no `.com.br`).** Este documento é a tabela canónica de preços da Linvuu — a fonte única. Qualquer mudança de preço começa por atualizar este ficheiro, no mesmo PR que altera o código, a configuração, o Stripe ou a Play Console.

## Site — Stripe, em reais (BRL)

| Plano | Preço | Como é cobrado |
|---|---|---|
| Mensal | **R$ 59,90/mês** | Subscrição no Stripe (`STRIPE_PRICE_ID`, renova todos os meses; cancelamento em 2 cliques) |
| Anual — **plano-herói** | **R$ 598,80** em até **12× de R$ 49,90** no cartão (ou boleto), ou **R$ 500** à vista no Pix (≈ R$ 41,67/mês) | Pagamento único, sem renovação automática |
| Linvuu Plus | **R$ 179/mês** | Subscrição no Stripe (`STRIPE_PRICE_ID_PLUS`): todos os 6 cursos + acompanhamento e encontro mensal ao vivo em grupo |

O anual é o plano em destaque na montra: entrega o menor custo por mês, com parcelamento em até 12× ou desconto máximo à vista no Pix, sem cobrança automática ao fim dos 12 meses.

> **Compatibilidade histórica:** `MESES_DO_PACOTE` em `src/config/planos.ts` mantém as chaves legadas `trimestral` e `trimestral-pix` apenas para o cálculo de acesso de eventos/webhooks antigos em `server/acesso-calculo.ts`.

## Fundadores — ex-alunos da Udemy

| Benefício | Valor |
|---|---|
| Código no checkout | **FUNDADORES** |
| Desconto | 50% sobre a subscrição mensal, para sempre (`duration: forever`) |
| Preço efetivo | **R$ 29,95/mês, travado** |
| Limite | 302 resgates (um por ex-aluno) |
| Validade do código | Até 30/01/2027 |

O código aplica-se no checkout do site sobre o plano mensal; o desconto fica associado à subscrição e não sobe quando o código expirar — quem entrou como fundador mantém os R$ 29,95/mês.

## APK — Google Play (preço definido na loja)

No Android, o preço vem sempre da loja (Google Play, via RevenueCat) — nunca de constante do app. Os valores a configurar na Play Console acompanham a política comercial vigente definida para a loja (mensal e anual).

## Internacional — em dólares (USD)

Só se vende um curso onde as explicações em inglês estiverem completas (ver `docs/COBERTURA-IDIOMAS.md` e a regra em `docs/DECISAO-SITE-INTERNACIONAL.md`: não prometer o que não existe).

| Canal | Mensal | Anual |
|---|---|---|
| Site (Stripe) | **US$ 19,99/mês** (`STRIPE_PRICE_ID_USD`) | **US$ 149**, pagamento único (≈ US$ 12,42/mês) |
| Google Play | **US$ 19,99/mês** | **US$ 149,99/ano** |

## Onde cada valor vive (operacional)

| Valor | Onde está |
|---|---|
| Subscrição mensal (BRL e USD), Linvuu Plus e código FUNDADORES | Stripe (`STRIPE_PRICE_ID`, `STRIPE_PRICE_ID_PLUS`, `STRIPE_PRICE_ID_USD`, cupão e código promocional) |
| Pacote anual (cartão/boleto/Pix) do site | `server/billing.ts` (montantes dos pagamentos únicos em `CENTAVOS` / `CENTAVOS_USD`) |
| Montra de preços do site | `src/config/planos.ts` (constantes apresentadas nas páginas) |
| Preços do Android | Play Console / RevenueCat (a loja é a fonte do preço no app) |

### Implementação e variáveis de ambiente na Vercel
- `linvuu.com.br` usa `STRIPE_PRICE_ID` (mensal R$ 59,90), `STRIPE_PRICE_ID_PLUS` (Linvuu Plus R$ 179/mês) e pagamentos únicos em `CENTAVOS` (Anual em até 12× no cartão/boleto ou à vista no Pix por R$ 500).
- `linvuu.com` cobra em USD via `STRIPE_PRICE_ID_USD` (US$ 19,99/mês) e `CENTAVOS_USD.anual` (US$ 149,00), sem Pix, boleto, Linvuu Plus nem código FUNDADORES fora do Brasil.
- `/readyz` confere o preço BRL mensal obrigatório e, quando configurados, valida `STRIPE_PRICE_ID_PLUS` e `STRIPE_PRICE_ID_USD`.

Se um valor nesta tabela divergir do que está num destes sítios, o sítio está errado — corrige-se o sítio e regista-se a divergência neste documento.
