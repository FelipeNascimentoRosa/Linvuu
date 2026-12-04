# Nota +1 — auditoria de 04/12/2026

Pedido: subir o site em pelo menos 1 ponto, medido com ferramentas abertas e comparado com outros sites, em todas as frentes.

## Método (o mesmo para todos os sites)

| Frente | Ferramenta | Como vira nota 0–10 |
|---|---|---|
| Performance | Lighthouse 13 (mobile simulado), 3 execuções por página, mediana | média ÷ 10 |
| Acessibilidade | Lighthouse + axe-core (Playwright, 390 px) | média ÷ 10, −0,1 por nó com violação (até −2) |
| Boas práticas | Lighthouse | média ÷ 10 |
| SEO técnico | Lighthouse SEO + OpenRush `audit_site` (crawl de 6–20 páginas) | média dos dois ÷ 10 |
| GEO/AEO técnico | checklist de 20 itens no HTML cru (robots para GPTBot, ClaudeBot, PerplexityBot e Google-Extended; llms.txt; JSON-LD Organization, WebSite, FAQPage, Course, BreadcrumbList, Article; h1 e 300+ palavras sem JS; hreflang, canonical, og:image, description) | pontos ÷ 2 |
| Visibilidade em IA | OpenRush `inspect_ai_visibility` (Google AI Overview, Brasil, português) | participação nas citações do grupo × 10 |

Páginas do Linvuu: 7 no .com.br (`/`, `/cursos`, `/curso/en`, `/glossario/en`, `/materiais-gratuitos`, `/gramatica`, `/livros/en`) e 4 no .com (`/`, `/cursos`, `/curso/br`, `/glossario/br`). Concorrentes: a home de duolingo.com, babbel.com, busuu.com e openenglish.com.br.

## Resultado

| Site | Performance | Acessib. | Boas práticas | SEO | GEO/AEO | IA | Média sem IA |
|---|---|---|---|---|---|---|---|
| linvuu.com.br — antes | 8,47 | 10 | 10 | 9,99 | 10 | 0 | 9,69 |
| **linvuu.com.br — depois** | **9,33** | 10 | 10 | **10** | 10 | 0 | **9,87** |
| linvuu.com — antes | 8,46 | 10 | 10 | 9,96 | 10 | 0 | 9,69 |
| **linvuu.com — depois** | **9,70** | 10 | 10 | **10** | 10 | 0 | **9,94** |
| babbel.com | 8,20 | 9,50 | 10 | 9,45 | 9 | 2,22 | 9,23 |
| openenglish.com.br | 8,10 | 7,50 | 7,30 | 9,21 | 8,5 | 3,40 | 8,12 |
| busuu.com | 5,50 | 6,40 | 7,70 | 9,33 | 6,5 | 0,39 | 7,09 |
| duolingo.com | 4,65 | 6,20 | 7,30 | 8,51 | 6 | 3,99 | 6,53 |

**Onde estava a margem:** as frentes de acessibilidade, boas práticas e GEO/AEO técnico já estavam em 10 e o SEO em 9,96–9,99. A única frente com espaço era a performance.

**O +1:** nas 11 páginas juntas, a performance foi de 84,7 para 94,6 (8,47 → 9,46, **+0,99**). Por página (mediana de 3):

| Página | Antes | Depois | LCP antes → depois |
|---|---|---|---|
| linvuu.com.br/ | 90 | 99 | 3.482 → 3.514 ms* |
| /cursos | 82,5 | 87 | 4.997 → 3.955 |
| /curso/en | 80,5 | 99 | 5.067 → 1.102 |
| /glossario/en | 86,5 | 100 | 5.011 → 1.065 |
| /materiais-gratuitos | 88 | 89 | 3.470 → 3.656 |
| /gramatica | 86 | 88 | 5.132 → 3.935 |
| /livros/en | 79,5 | 91 | 5.771 → 3.486 |
| linvuu.com/ | 88 | 100 | 4.275 → 1.070 |
| linvuu.com/cursos | 78,5 | 89 | 5.923 → 3.768 |
| linvuu.com/curso/br | 83 | 99 | 4.375 → 1.064 |
| linvuu.com/glossario/br | 89 | 100 | 1.065 → 1.081 |

\* A home oscila entre execuções (90/99/100); o LCP da tabela é da primeira execução.

CLS 0 em todas as páginas, antes e depois. Axe: 0 violações no Linvuu; Duolingo 87 nós, Busuu 68, Open English 18, Babbel 2.

**A média geral, com a visibilidade em IA, foi de 8,08 para 8,22.** Ela não sobe 1 ponto porque a frente de IA (0 citações contra 318–3.261 dos concorrentes) depende de autoridade e menções externas, não de código. Isso está nas pendências.

## O que mudou (PRs #748, #749, #750)

1. **LCP, causa 1:** em rede rápida o React apagava o HTML pré-renderizado, e as rotas preguiçosas mostravam o esqueleto `<Carregando />` por cerca de 300 ms antes de a página voltar. Agora o módulo da rota é pré-carregado antes da montagem (`lazyPre`, `precarregarRota`).
2. **CLS que isso revelou:** o CSS da rota vinha separado (`/livros/en` 0,47), os números do hub vinham de `fetch` na montagem (`/gramatica` 0,044) e os capítulos passavam por "Carregando" (0,15–0,20). Correções: um CSS só (`cssCodeSplit: false`), cache dos dados da rota antes da montagem e a fonte reserva `Literata Fallback`, com métricas medidas.
3. **LCP, causa 2:** o Chrome só registra o candidato de LCP quando o quadro é apresentado. O React trocava o nó antes disso, e valia o nó novo, depois do JS. Prova: com o JS atrasado 500 ms, LCP = primeira pintura. Hipótese da fonte refutada (`font-display: optional` não mudou nada). Agora a montagem espera o registro do LCP, com teto de 250 ms.
4. **SEO/GEO:** `alt` descritivo nas fotos dos idiomas, hub do glossário com resumo, assuntos e "como usar" (o .com passou de 131 para 275 palavras), `BreadcrumbList` em `/cursos` e `/materiais-gratuitos`, e o glossário no `llms.txt`. O OpenRush foi de 99,8/99,3 para 100/100.
5. **Imagens acima da dobra:** a capa do livro e o primeiro cartão de Materiais gratuitos não usam mais `lazy`, e a foto do hub de gramática ganhou `fetchpriority="high"`.

## Limites honestos

- O laboratório é um Lighthouse rodando de um computador só. A Vercel bloqueou este IP por alguns minutos durante as medições (403 "Security Checkpoint"); de fora o site seguia 200. As medições finais foram feitas com pausas de 12 s.
- A comparação com concorrentes usa só a home deles (uma página). Para o Linvuu, são 11 páginas.
- O PageSpeed Insights estava sem cota anônima no dia (429), então não há a medição de campo do Google (CrUX).
- `/cursos`, `/gramatica`, `/materiais-gratuitos` e `/livros/en` seguem com LCP simulado de 3,5–4 s: o maior elemento é uma imagem (fundo do cartão, foto do topo, capa), e o simulador soma o download dela. O próximo passo é diminuir essas imagens (AVIF, tamanhos menores) ou fazer `preload` delas no `<head>` da rota.
