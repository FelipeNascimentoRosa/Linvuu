# Módulo de Revisão (SRS com FSRS): as 10 decisões da spec

| # | Decisão | Estado | Onde |
|---|---|---|---|
| 1 | ts-fsrs local, sem servidor | EM PRODUÇÃO | `src/lib/revisao/fsrsAdaptador.ts` |
| 2 | Um baralho por idioma, das frases de ouro | EM PRODUÇÃO (6 baralhos, 850 cartões) | `/api/gramatica/baralhos` |
| 3 | Estado em `localStorage` | EM PRODUÇÃO | `src/lib/revisaoWeb/` |
| 4 | `request_retention 0.9`, `enable_fuzz: true`, `enable_short_term: false` | EM PRODUÇÃO (#735 religou o fuzz) | `fsrsAdaptador.ts` |
| 5 | Botão mostra o mesmo intervalo que é gravado | EM PRODUÇÃO: previsão e avaliação usam o mesmo instante; testado em 3 instantes × 4 notas | `src/pages/Frases.tsx`, `scripts/testar-frases-baralho.ts` |
| 6 | Teclado (espaço, 1–4) e `aria-live` | EM PRODUÇÃO | `Frases.tsx` |
| 7 | Alvos de 48 px | EM PRODUÇÃO | `camadas.css` |
| 8 | Áudio do R2 ao revelar | EM PRODUÇÃO onde há áudio público; áudio pago nunca é público | — |
| 9 | Página `/revisao` com `noscript`, sitemap e `llms-full` | EM PRODUÇÃO (#735) | `RevisaoPublica.tsx`, `metaRota.ts`, `seo.mjs` |
| 10 | Privacidade: nada sai do aparelho | EM PRODUÇÃO; só os eventos de uso com consentimento | texto da /revisao |

## Conferir à mão

- [ ] https://www.linvuu.com.br/revisao abre, mostra 6 cartões de baralho e os intervalos de exemplo.
- [ ] Treinar 5 cartões de um idioma só com o teclado (espaço revela, 1–4 avalia).
- [ ] Leitor de tela anuncia "volta em 1 dia" (singular), não "1 dias".
- [ ] https://linvuu.com/revisao responde 301 (o .com não tem baralho).

## Não medido

- Retenção real dos alunos (não há dado ainda).
- Comparação com outros apps: não há medição, então nada no site afirma superioridade.
