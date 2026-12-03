# LCP: o que foi medido

Detalhes e saídas dos comandos: `docs/lote-mestre/EVIDENCIAS.md`, linhas 57–60.

| Medida | Valor |
|---|---|
| Lighthouse (simulação Lantern, celular) | ~3,5 s |
| Carregamento real observado no navegador | 0,45–0,68 s |

## Hipóteses

| Hipótese | Estado |
|---|---|
| Firebase Auth atrasa a pintura | **Refutada** (medido sem ele, nada mudou) |
| `createRoot` recria o h1 prerenderizado; o Lighthouse descarta o candidato removido do DOM e conta o novo | **Não provada**. É a próxima a testar |

## Regra

Não trocar `createRoot` por `hydrateRoot` sem antes provar a hipótese: a hidratação exige que o HTML do
prerender bata 100% com o primeiro render do React, e um descompasso quebra a página inteira.

## Próximo passo proposto

1. Gravar um trace do Lighthouse e ver se o elemento da LCP muda de nó entre o HTML e o React.
2. Se mudar, testar `hydrateRoot` só na home, medir antes e depois, e só então estender.
