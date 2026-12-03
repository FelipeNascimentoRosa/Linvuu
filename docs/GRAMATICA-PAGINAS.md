# Guias de gramática: um por capítulo dos livros

Versão 1, 03/12/2026. Estado: **implementado e testado em PR Draft; não mergeado, não em produção.** Decisão do Felipe em 03/12/2026: publicar o pacote inteiro.

## O que entra no ar (se o PR for mergeado)

125 páginas novas (110 em 03/12 + 15 de russo no mesmo dia) em `/gramatica/<idioma>/<slug>`, a mesma família de rota das 3 páginas de dúvida:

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
| Russo, 15 capítulos | **Resolvido em 03/12/2026.** O PDF do pacote solta o acento agudo (`музе́ й`, `друѓ а`: 3.707 ocorrências). Os capítulos vêm agora do livro já extraído e revisado no repositório (`content/livros-privado/ru`, #239/#240) por `scripts/gramatica-ru-livro.mjs`: 0 letras `ѓ`/`ќ`, 55 acentos devolvidos à vogal por regra (51 depois de pontuação, parêntese ou hífen; 4 dentro do parêntese do imperativo), 8 acentos soltos sobre consoante removidos, 2 palavras em maiúscula refeitas (`КОТО́РЫЙ`, `ЧТО́БЫ`), `Дав й / Дав йте` → `Дава́й / Дава́йте` (a forma certa está na tabela da mesma seção), 223 sinais ❌/✅/✔/⚠ trocados por texto (contagem: `scripts/gramatica-ru-livro.mjs` aplicado aos capítulos 1–15). O teste exige que cada texto publicado exista igual na fonte corrigida. | Revisão de falante nativo continua pendente, como nos outros idiomas |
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
- **Rodapé de página nas «frases de ouro»**: 50 das 800 linhas eram `· INGLÊS · GRAMÁTICA PRÁTICA A1–A2 | 59` (o cabeçalho do PDF), mais 1 linha do alemão com prosa em português na coluna da língua estudada. O importador descarta as 51 (restam **749** frases publicadas) e o teste dos guias falha se uma voltar.
- **«Em 30 segundos» com o rótulo colado no texto** (`presente:am (só com I)`): 163 dos 536 itens. O importador põe o espaço depois do primeiro dois-pontos (restam 37, que são dois-pontos legítimos).
- **Ainda sem reparo:** ~300 parágrafos sem pontuação final (listas, cabeçalhos de tabela, algumas frases cortadas), e 31 guias sem "frases de ouro" (o compilador não achou a tabela). Nenhuma revisão linguística humana foi feita.

**Não é "impecável".** Antes do merge: leitura de uma amostra por idioma por quem assina o livro (Felipe/Luiza), especialmente os guias do alemão e os do curso `br`, que têm menos tabelas.

## Baralho de frases de ouro (revisão espaçada)

As frases de ouro dos guias viram um baralho de revisão espaçada em **`/curso/<idioma>/frases`** (rota privada: `noindex, nofollow`, fora dos sitemaps, só no `.com.br`). Cartões: **850** (en 232, es 112, fr 111, it 109, de 180, ru 106; soma 850), as 855 frases publicadas menos 5 repetidas entre capítulos. As frases do russo são as tabelas «RUSSO | TRADUÇÃO» das seções «Frases» do livro (capítulos 5 a 11). O curso `br` fica sem baralho (veja pendências).

- **Motor:** o mesmo `ts-fsrs` do resto do app, pelo adaptador `src/lib/revisao/fsrsAdaptador.ts`, em uma segunda instância sem passos em minutos (`criarMotorEmDias`: retenção 0,9, fuzz, teto de 365 dias, dia civil local). Toda nota já agenda em dias e o cartão vence à meia-noite local.
- **Intervalos medidos** (não os do rascunho de 03/12): cartão novo → De novo 1 d · Difícil 2 d · **Bom 3 d** · Fácil ~10 d (com fuzz, que varia alguns dias conforme o instante); em seguida Bom ≈ 15 d, ≈ 59 d, ≈ 7 meses. De novo volta em 1 dia (não em 4). O fuzz fica ligado (decisão da especificação) e a previsão dos botões e a avaliação usam o mesmo instante: o rótulo é sempre o vencimento gravado (testado nas 4 notas).
- **Fila do dia:** vencidas (as mais atrasadas primeiro) + até 3 novas por dia, 1 nova a cada 3 revisões. A cota conta **estreias registradas hoje**, então recarregar a página não a reabre. «Mais 3 frases novas» é opcional, depois da sessão.
- **De novo** devolve o cartão ao fim da mesma sessão como «Mais uma vez»; essa segunda passada **não** mexe no agendamento (só a primeira avaliação conta).
- **Verso:** tradução, áudio (a gravação do curso quando existe, senão a voz do navegador; só toca depois do toque em «Mostrar tradução» ou em «Ouvir») e «Ver a regra» (o «Em 30 segundos» do guia, no máximo 3 itens, com o link para o guia).
- **Teclado:** Espaço ou Enter viram, R repete o áudio, 1 a 4 avaliam (as regras de `src/lib/revisaoWeb/atalhos.ts`, que respeitam WCAG 2.1.4).
- **Privacidade:** o progresso fica em `localStorage` (`linvuu:frases:v1:<dono>:<idioma>`), nada vai ao servidor. Ao entrar na conta, o que o visitante fez é fundido na conta, cartão a cartão, valendo a revisão mais recente.
- **Entradas:** botão no guia («Treinar estas frases», só aquela unidade, sem cota), botão no hub `/gramatica/<idioma>`, cartão «N frases de ouro para rever hoje» na página do curso (a contagem é lida do disco, sem rede).
- **Dados:** `GET /api/gramatica/<idioma>/baralho` (404 no domínio errado e onde não há frases). Só entram as frases que o guia já publica; treino, chave, glossário e retorno continuam fora.
- **Testes:** `npm run testar:frases` (modelo, armazém, fusão, baralho real) e `npm run testar:frases:e2e` (navegador, desktop e celular).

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

São 125 URLs novas e o sitemap do `.com.br` passa de 57 para 168 endereços (153 com os 110 primeiros guias, +15 do russo). A trava do Search Console exige ordem do Felipe para criar URL: a resposta "Publicar tudo" (03/12/2026) foi tomada como essa ordem, mas **confirme no merge** que a janela do GSC permite a mudança. Nenhum redirect, `robots` nem `vercel.json` foi tocado.

## Pendências

0. Frases de ouro do curso `br`: os 14 guias em inglês não têm a tabela de frases alinhada (a cena traz a tradução num bloco só), então o baralho do `.com` não existe. Extrair do livro original.
1. Refazer alemão 12 e 20 a partir de `content/livros-privado/de` (o russo foi refeito em 03/12).
2. Revisão linguística por amostra (alemão e `br` primeiro).
3. Canibalização: os guias `present-perfect-ever-never-already-yet` e `present-perfect-for-since-how-long` tratam o mesmo tema da página de dúvida curada `present-perfect`. Conferir no Search Console depois de 30 dias qual das três ranqueia.
4. Slugs são permanentes: não renomear depois de indexado.
