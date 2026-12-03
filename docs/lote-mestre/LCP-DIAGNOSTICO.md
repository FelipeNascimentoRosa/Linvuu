# Diagnóstico da LCP móvel — `/gramatica/:id` e `/por-que-linvuu` (R0, 03/12/2026)

Só diagnóstico, medido. A correção é da R9.

## Como foi medido
- Código: `main` em `b0dd65cb`, `npm run build:website` (exit 0, prerender 89 de 89), servidor local `node scripts/iniciar-servidor-lhci.mjs` (porta 4398, sem credenciais).
- Lighthouse 13.6.0, mobile (`formFactor mobile`, `throttlingMethod simulate`), só performance, 3 execuções por página:
  `node scripts/seo-tools/node_modules/lighthouse/cli/index.js <url> --output=json --only-categories=performance --chrome-flags="--headless=new --no-sandbox"`
- Máquina: Windows 11 local. Os números do runner do GitHub podem diferir.

## Resultado

| Página | Execução | Performance | LCP (simulado) | FCP | TBT | CLS |
|---|---|---|---|---|---|---|
| `/gramatica/ru` | 1 | 79 | 4.886 ms | 1.238 ms | 215 ms | 0,000 |
| `/gramatica/ru` | 2 | 81 | 4.886 ms | 1.574 ms | 84 ms | 0,000 |
| `/gramatica/ru` | 3 | 81 | 4.886 ms | 1.568 ms | 95 ms | 0,000 |
| `/por-que-linvuu` | 1 | 88 | 3.855 ms | 1.377 ms | 35 ms | 0,000 |
| `/por-que-linvuu` | 2 | 89 | 3.708 ms | 1.377 ms | 21 ms | 0,000 |
| `/por-que-linvuu` | 3 | 100 | 912 ms | 912 ms | 5 ms | 0,000 |

## O que está provado
1. **O elemento da LCP é texto, não imagem, nas duas páginas:** `div#root > main#conteudo-principal > div.pagina > p.lead` em `/gramatica/ru` e `header.lvr-topo > p.lead.pq-lead` em `/por-que-linvuu`. Nenhuma imagem ou fonte remota é o LCP.
2. **O servidor não é o gargalo:** TTFB observado 20 ms (`/gramatica/ru`) e 4–5 ms (`/por-que-linvuu`).
3. **Fase dominante no trace observado: atraso de renderização do elemento** (`elementRenderDelay`): 543 ms em `/gramatica/ru`, 456 ms em `/por-que-linvuu` (execução 1). O Lighthouse não diz o que causou esse atraso; a causa não foi provada (veja a hipótese abaixo).
4. **O que a simulação aponta como bloqueante:** `render-blocking-insight` com economia estimada de 160 ms (`/gramatica/ru`) e 300 ms (`/por-que-linvuu`); cadeia de dependência mais longa de 567 ms em `/gramatica/ru` e 59 ms em `/por-que-linvuu`; JS não usado ~29–31 KiB e CSS não usado ~19–20 KiB; peso total 620 KiB (`/gramatica/ru`) e 459 KiB (`/por-que-linvuu`).
5. **CLS é 0,000 nas 6 execuções:** o limite de 0,1 do `lighthouserc.cjs` não está em risco.

## O que NÃO está provado (hipótese, não conclusão)
- O número de 4,9 s (e 3,7–3,9 s) é da **simulação** (4G lento + CPU 4× mais lenta). O tempo observado no navegador é de ~0,5 s. A distância entre os dois ainda não foi decomposta arquivo a arquivo.
- A variação entre as execuções de `/por-que-linvuu` (3.855 → 912 ms) não foi explicada; suspeita de cache entre execuções, **não verificada**.
- Hipótese para a R9, a testar antes de agir: o parágrafo `p.lead` depende de o CSS e do JS do shell terminarem na simulação; reduzir o que bloqueia a primeira pintura (CSS crítico, divisão do bundle) é a linha a medir, comparando antes/depois com 3 execuções.

## Limites
- Só duas páginas e só o código da `main`. As páginas novas do #729 (`/gramatica/<id>/<slug>`) não foram medidas aqui.
- Execução no runner do CI (`lighthouse` do `qualidade-seo.yml`) tem piso de performance 0,75; as 3 medições de `/gramatica/ru` aqui ficaram em 79–81.
