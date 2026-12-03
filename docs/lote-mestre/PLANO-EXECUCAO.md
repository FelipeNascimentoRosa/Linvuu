# Lote-mestre — Plano de execução

Mantido pelo executor (Claude). Primeiro arquivo a ler em sessão nova (prompt-mestre 2.11). Régua do lote: `linvuu-prompt-mestre (1).md` de 03/12/2026. Estado = medição; cada linha de prova está em [`EVIDENCIAS.md`](EVIDENCIAS.md).

Escada (2.1): PLANEJADO → IMPLEMENTADO → TESTADO → MERGEADO → EM PRODUÇÃO.

## Rodadas

| Rodada | Degrau mais alto hoje | Branch / PR | Próxima ação |
|---|---|---|---|
| **R0** mesa de trabalho + inventário + LCP | MERGEADO (`dd21768f`, #731); EM PRODUÇÃO só no que é medível por curl: `llms` na versão `2026-12-03 (Lote Mestre R0)` nos dois domínios | `lote-mestre/r0-mesa` (#731) | Concluída. Os docs deste plano seguem atualizados em PRs próprios |
| **R1** gramática em escala (2.932 páginas) | PLANEJADO. Primeiro item: plano de coexistência com os 110 guias do #729 | — | Apresentar as opções (seção «Coexistência» abaixo) e esperar a decisão antes de gerar qualquer página |
| **R2** blog AEO | PLANEJADO | — | Aguarda R1 |
| **R3** SRS/FSRS web nos dois perfis | TESTADO no .com.br: baralho (850 frases, 6 idiomas) + página pública `/revisao` + fuzz ligado com rótulo = vencimento (EVIDENCIAS #69–#72). O .com não tem baralho: os guias do curso `br` não têm frases de ouro | `lote-mestre/r3-revisao-publica` | Merge e medição em produção |
| **R4** Modo Fone | PLANEJADO | — | Aguarda R3 |
| **R5** podcast | PLANEJADO | — | G5 (contas) |
| **R6** método + hábito | PLANEJADO | — | G1 (nome) |
| **R7** PWA + TWA | PLANEJADO | — | G5 |
| **R8** tutor IA | PLANEJADO | — | G2 (provedor e custo): a rodada não abre sem isso |
| **R9** a11y + CWV + comparativos | PLANEJADO. LCP medida em produção (EVIDENCIAS #57–#60): simulada 3,5 s, observada 0,45–0,68 s; bloquear fontes, chunk da página ou JS a leva ao FCP; a cadeia do Firebase Auth foi **refutada** como causa; causa não fechada | — | Provar se o React recria o `<h1>` prerenderizado (trace com DOM) antes de trocar `createRoot` por `hydrateRoot`; medir antes/depois |
| **R10** APK | PLANEJADO. Só abre com G11 | — | Aguarda G11 (ordem + `ANDROID_VERSION_CODE` + notas) |

## Trabalho anterior ao lote (não é rodada; entra na régua daqui em diante)

| Item | Degrau mais alto hoje | Branch / PR | Observação |
|---|---|---|---|
| Fluxo home → Aula 1 → paywall | MERGEADO (`b0dd65cb`, #728) | `feat/site-fluxo-design` | Produção não medida por mim |
| Aulas 1 e 2 em russo | MERGEADO (`5305c241`, #727; CI 15/15) | #727 `feat/aulas-1-2-comprar` | Produção não medida por mim. Revisão de falante nativo do russo novo **continua pendente** |
| 110 guias de gramática + baralho de 744 frases | **EM PRODUÇÃO** (o russo entra no item abaixo) (`1456c319`, #729; 110/110 URLs com 200 e LinkChecker pós-deploy 0 erros, `EVIDENCIAS.md` #45–#53) | #729 `feat/gramatica-127-topicos` | Revisão linguística humana dos guias **pendente** |
| `ci.yml` válido de novo + baralho sem fuzz | MERGEADO (`84f176ba`, #733; CI 15/15) | #733 | Pushes na `main` voltaram a ter jobs (EVIDENCIAS #55–#56) |
| 15 guias de russo do livro do repositório + baralho de russo (106 frases) | **EM PRODUÇÃO** (`063e34e1`, #734; EVIDENCIAS #68) | #734 | Revisão de falante nativo pendente |
| `websocket-driver` 0.8.1 → 0.8.3 | MERGEADO (`a2223420`, #730; `npm audit` 0) | #730 `fix/deps-websocket-driver-ghsa` | A falha de auditoria existia na própria `main` |

## Decisões do Felipe em 03/12/2026 (resposta ao relatório do #729)

| # | Decisão | Efeito |
|---|---|---|
| a | Grátis/pago nos guias novos: padrão do prompt — aulas 1–2 (sessões 1–8) públicas; o resto, preview indexável com CTA | Vale para a R1. Os 110 guias do #729 são capítulos dos livros e hoje publicam quase o capítulo inteiro: ver «Coexistência» |
| b | GSC: commit de sitemap/llms **separado**, marcado `AGUARDA-FELIPE` | Vale para todo PR que mexa em sitemap. O #729 ainda mistura (pendente de separar) |
| c | `/gramatica/br/<slug>` no `.com`: manter (adição, par en→pt) | Regra de domínio do #729 aceita |
| d | `testar-http-seo.ts` (57/30 → 153/44) e passos novos no CI do #729: atualização de número, não afrouxamento | Exceção datada em `REGISTRO-LIBERACAO.md` |

## Gates abertos (nenhum foi decidido pelo executor)

| Gate | Estado |
|---|---|
| G1 nome do método | Aberto (R6) |
| G2 LLM do tutor | Aberto (R8) |
| G3 mais capítulos dos livros além dos 2 grátis | Aberto. Conecta com a «Coexistência» da R1 |
| G4 agenda do blog | Aberto (R2) |
| G5 contas externas | Aberto |
| G6 merge/deploy | Felipe ordenou o merge de #727, #729, #730 e #731 em chat (03/12) e eles foram mergeados |
| G7 URL/redirect/robots/vercel/DNS/R2/teste de CI | Congelado, salvo a liberação aditiva e as exceções de `REGISTRO-LIBERACAO.md` |
| G8 slugs EN no `.com` | Default mantido: compartilhado (`/gramatica/...`) |
| **G9** `/curso/<id>/dia/2` no sitemap | **Aberto. Não implementado.** Os dois lados abaixo |
| G10 lift total da trava SEO | Aberto |
| G11 abrir a R10 | Aberto |

### G9 — `/dia/2` no sitemap: os dois lados

- **A favor (hipótese, sem medição):** páginas de sessão de amostra têm texto próprio (~409 palavras na sessão 1, segundo `DECISAO-INDEXACAO-2026-11-11.md` §1) e poderiam captar busca de cauda longa.
- **Contra (medido em 11/11/2026, mesmo documento §1):** 0 URLs indexadas dos sitemaps (`.com.br` 87 enviadas, `.com` 35); as ~96 sessões de amostra somaram ~25 impressões em 27 dias; as sessões repetem ~90% do texto entre si; a decisão de tornar `noindex` toda `/dia/N` (exceto a sessão 1 com `explicacaoCompleta`) foi aprovada por você e é rastreada sem `Disallow` para o Google ler a marca.
- **Custo de mudar:** reabre uma decisão aprovada e volta a submeter páginas de baixa demanda enquanto a validação do Search Console ainda está pendente (trava de 25/11).
- **Executor:** não implementa sem ordem expressa.

## Coexistência dos 110 guias do #729 com a R1 (primeiro item da R1; nenhuma página será gerada antes da sua decisão)

Fatos medidos (comandos em `EVIDENCIAS.md`):
- Família de rota igual: `/gramatica/<id>/<slug>`. Hoje há 3 pilotos de dúvida (es, en, de) + 110 guias do #729 (en 28, es 14, fr 14, it 14, de 26, br 14).
- R1 pede páginas **por tópico** (1.515 PT + 1.417 EN), com aulas 1–2 públicas e o resto em preview. Os 110 guias são **por capítulo de livro** e publicam cena, regra, tabelas, frases e erro típico quase inteiros (só treino, chave, glossário e retorno ficam pagos).
- Tema repetido entre as duas famílias: um tópico como «present perfect» existe como tópico (R1), como piloto de dúvida e como capítulo do livro (#729).

Opções (para você escolher; custo/benefício, sem recomendação como decisão):

| Opção | O que faz | Benefício | Custo/risco |
|---|---|---|---|
| **A. Coexistir, slugs distintos** | Guias ficam em `/gramatica/<id>/<slug-do-capítulo>`; tópicos da R1 em `/gramatica/<id>/<slug-do-tópico>` | Nada do #729 muda; sem redirect | Dois textos sobre o mesmo assunto competem no Google (canibalização) e o hub fica com 2 listas |
| **B. Guias viram hub de tópicos** | Cada guia aponta (links internos) para os tópicos da R1 que cobre; guia continua como visão do capítulo | Reforço de link interno; estrutura clara | Exige mapa capítulo→tópicos (curadoria sua ou de script verificável) |
| **C. Guias saem, R1 substitui** | Retirar os 110 guias do #729 antes do merge | Zero sobreposição; política grátis/pago única (decisão a) | Perde o trabalho do #729 e o baralho de frases (que depende dos guias) |
| **D. Guias passam ao padrão preview** | Guias seguem a decisão (a): sessões 1–8 públicas, resto preview | Política única | Reescreve o #729; menos texto indexável |

Restrição fixa: slug indexado não se renomeia sem redirect (G7).

**Decisão do executor (03/12, sob a liberação geral de Felipe): opção A agora, B depois.** Os 110 guias ficam como estão; os tópicos da R1 nascem em slugs próprios (derivados do título do tópico, nunca do capítulo); nenhum slug da R1 pode colidir com um guia ou piloto existente (teste a escrever). A ligação guia→tópicos (opção B) entra quando houver um mapa capítulo→tópicos verificável. A canibalização entre as duas famílias **não foi medida** e só se mede com dados do Search Console depois de indexar. Isto é decisão de execução, reversível antes do merge da R1.

**Bloqueio atual da R1:** nenhuma página foi gerada. O custo do prerender de ~2.900 URLs novas não foi medido (hoje o prerender cobre 89 páginas na `main` e 199 com o #729); medir antes de decidir entre prerender e HTML do servidor.
