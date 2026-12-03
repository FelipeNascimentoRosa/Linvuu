# Guias de gramática: um por capítulo dos livros

Versão 1, 03/12/2026. Estado: **implementado e testado em PR Draft; não mergeado, não em produção.** Decisão do Felipe em 03/12/2026: publicar o pacote inteiro.

## O que entra no ar (se o PR for mergeado)

110 páginas novas em `/gramatica/<idioma>/<slug>`, a mesma família de rota das 3 páginas de dúvida:

| Idioma | Guias | Domínio | Idioma da página |
|---|---|---|---|
| Inglês | 28 | linvuu.com.br | português |
| Espanhol | 14 | linvuu.com.br | português |
| Francês | 14 | linvuu.com.br | português |
| Italiano | 14 | linvuu.com.br | português |
| Alemão | 26 | linvuu.com.br | português |
| Português do Brasil (curso `br`) | 14 | linvuu.com | inglês |

Sitemap: `br.xml` 57 → 153 endereços; `com.xml` 30 → 44. `llms-full.txt` e `llms-full-global.txt` ganham a lista (o `llms.txt` curto não muda). Sem hreflang: cada guia existe em um idioma só.

## O que **não** entra (e por quê)

| Fora | Motivo | O que fazer |
|---|---|---|
| Russo, 15 capítulos | O PDF solta o acento agudo das letras em ~10% das palavras (`музе́ й`, `друѓ а`). Medido: 0 ocorrências nos outros seis idiomas. | Refazer a partir do livro original em `content/livros-privado/ru` (Markdown), não do PDF. |
| Alemão 12 e 20 | O compilador falhou: as duas saíram **vazias** (0 palavras). | Refazer a partir de `content/livros-privado/de/cap-12` e `cap-20`. |

`content/gramatica-paginas/excluidos.json` lista os 17 com o motivo. O teste falha se algum voltar sem conteúdo.

## Mudança de política (decisão sua)

A estratégia de 09/11 (`docs/ESTRATEGIA-PAGINAS-DE-DUVIDA.md` §4) mantinha pagos a cena com áudio e as frases de ouro, e proibia republicar capítulo inteiro. **Este PR publica**, em cada guia: cena (diálogo e tradução), a armadilha do português, "em 30 segundos", "por dentro", as frases de ouro, o erro típico e o resumo.

**Continuam pagos e fora do arquivo público:** o treino em 4 degraus, a chave comentada, o glossário e o retorno espaçado. Do treino só vai a contagem de itens. O áudio das frases não é publicado. O teste `testar-gramatica-guias.ts` falha se `pratica`, `chave`, `glossario` ou `retorno` aparecerem em qualquer guia.

Risco de negócio: o texto público passa de ~12 capítulos de amostra para ~110 capítulos quase inteiros. A hipótese do pacote é que a explicação ranqueia e o treino converte; não há dado que prove isso. Medir em 30 dias: cliques do Search Console nesses guias × conversão para "Começar pelas 2 aulas grátis".

## Qualidade: o que foi corrigido e o que não foi

O pacote dizia "~95% de fidelidade". O que foi medido:

- **Parágrafos cortados pelo PDF** (a continuação chegava como parágrafo novo, em minúscula): eram 688 em 6.711. O importador junta ao anterior: sobram 15.
- **"Erro típico" com a tabela achatada em prosa**: em 48 capítulos os parágrafos depois da introdução eram as linhas da própria tabela Errado/Certo/Por quê. Ficam a introdução e a tabela.
- **Ainda sem reparo:** ~300 parágrafos sem pontuação final (listas, cabeçalhos de tabela, algumas frases cortadas), e 31 guias sem "frases de ouro" (o compilador não achou a tabela). Nenhuma revisão linguística humana foi feita.

**Não é "impecável".** Antes do merge: leitura de uma amostra por idioma por quem assina o livro (Felipe/Luiza), especialmente os guias do alemão e os do curso `br`, que têm menos tabelas.

## Como funciona

- Conteúdo: `content/gramatica-paginas/<idioma>/<slug>.json` + `indice.json`. Fica **fora do bundle do navegador**: o servidor lê o disco e entrega por `GET /api/gramatica/<idioma>/<slug>` (e `/indice`), já liberado no `robots.txt` (`Allow: /api/gramatica/`).
- Servidor: `src/lib/gramaticaGuiasServidor.ts` (leitura, vizinhos, HTML sem JavaScript), meta e JSON-LD (`Article` + `BreadcrumbList`, sem FAQPage) em `src/lib/metaRota.ts`.
- Cliente: `src/pages/GuiaGramatica.tsx` (a rota `/gramatica/:id/:slug` tenta a página de dúvida curada primeiro; se o slug não for dela, o guia assume). `src/components/GuiasDoIdioma.tsx` lista os guias no hub de cada idioma. Cada guia liga ao anterior, ao próximo, a todos os irmãos, ao hub, ao livro e ao curso.
- Domínio: `src/lib/disponibilidadeDominio.ts` ganhou **uma exceção**: `/gramatica/br/<slug>` é válido no `.com` (antes toda `/gramatica/<xx>/<slug>` do `.com` dava 404). No `.com.br`, `/gramatica/br` continua 404.
- Sitemap e llms: gerados por `scripts/seo.mjs` a partir do `indice.json` (nada de XML manual).

## Recompilar

```bash
# 1. PDF → JSON (precisa de python3 + pdfplumber e dos PDFs de Linvuu-Livros-em-PDF em livros-pdf/)
python3 scripts/gramatica-pdf/compilar.py
# 2. JSON → content/gramatica-paginas (slugs e títulos curados em scripts/gramatica-paginas-importar.mjs)
node scripts/gramatica-paginas-importar.mjs <pasta-do-pacote>/content
# 3. Sitemap e llms
node scripts/seo.mjs
# 4. Teste
npm run testar:gramatica-guias
```

O importador apaga e recria `content/gramatica-paginas`; reexecutar com o mesmo pacote reproduz os mesmos arquivos.

## Trava do Search Console

São 110 URLs novas e o sitemap do `.com.br` passa de 57 para 153 endereços. A trava do Search Console exige ordem do Felipe para criar URL: a resposta "Publicar tudo" (03/12/2026) foi tomada como essa ordem, mas **confirme no merge** que a janela do GSC permite a mudança. Nenhum redirect, `robots` nem `vercel.json` foi tocado.

## Pendências

1. Refazer russo (15) e alemão 12 e 20 a partir de `content/livros-privado/`.
2. Revisão linguística por amostra (alemão e `br` primeiro).
3. Canibalização: os guias `present-perfect-ever-never-already-yet` e `present-perfect-for-since-how-long` tratam o mesmo tema da página de dúvida curada `present-perfect`. Conferir no Search Console depois de 30 dias qual das três ranqueia.
4. Slugs são permanentes: não renomear depois de indexado.
