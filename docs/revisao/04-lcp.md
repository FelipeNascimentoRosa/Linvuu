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

## Atualização de 03/12/2026 (noite): mais uma hipótese refutada

| Hipótese | Estado |
|---|---|
| O `lazy()` da rota suspende, o React troca o HTML pré-renderizado por `<Carregando />` e o elemento da LCP só volta com o módulo | **Refutada.** A/B alternado, 6 pares, mesmo build: aguardar o módulo da rota antes do `createRoot` deu nota mediana 79, igual a não aguardar (79). Mudança revertida |
| Em Chrome real o elemento da LCP é recriado tarde | **Não confirmada.** O `<p>` pré-renderizado é a LCP no primeiro paint (1,97 s com 4× CPU e rede lenta) e o `<h1>` é removido depois (3,3 s) |

O que ficou claro: os ~5 s de `/gramatica/ru` vêm da simulação Lantern do Lighthouse (o nó recriado pelo React depende
do JS de ~580 KB na simulação), não de um atraso observado no navegador. Só `hydrateRoot` com marcação idêntica
mudaria isso, e ele quebra onde a primeira renderização difere do HTML (hub e guias buscam dados depois de montar).

No hub, a foto do topo é um candidato novo de LCP depois da recriação. Lighthouse em produção: 81 e 86 (LCP 4,2 e 5,1 s),
no mesmo patamar de `/gramatica/ru` (79–81, sem foto). O piso do CI (0,75) segue respeitado.

Medir sempre com A/B alternado e mais de 5 execuções: execuções isoladas variam de 79 a 100 sem mudança de código.
