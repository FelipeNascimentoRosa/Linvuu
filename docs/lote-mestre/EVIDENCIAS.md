# Ledger de evidências do lote-mestre

Uma linha por afirmação relevante (prompt-mestre 2.7). Estado segue a escada 2.1. Saídas coladas são trechos reais; `…` marca corte. Se a afirmação não está aqui, ela não existe.

Convenção de origem: «prod» = domínio público medido com `curl` em 03/12/2026; «main» = worktree em `b0dd65cb`.

## R0 — Inventário vivo (Seção 6 do prompt reconfirmada)

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 1 | 03/12 | Sitemap do `.com.br` tem 57 URLs | EM PRODUÇÃO | `curl -s https://linvuu.com.br/sitemap.xml \| grep -o '<loc>' \| wc -l` | `sitemap linvuu.com.br: 57` |
| 2 | 03/12 | Sitemap do `.com` tem 30 URLs | EM PRODUÇÃO | `curl -s https://linvuu.com/sitemap.xml \| grep -o '<loc>' \| wc -l` | `sitemap linvuu.com: 30` |
| 3 | 03/12 | `llms.txt` do `.com` está na versão `2026-12-02 (Lote 3 GEO)` | EM PRODUÇÃO | `curl -s https://linvuu.com/llms.txt \| grep -n -i 'version'` | `5:Version: 2026-12-02 (Lote 3 GEO) · Canonical domain: https://linvuu.com …` |
| 4 | 03/12 | Preço no `.com`: US$ 19,99/mês e US$ 149,00/ano, só em `planos.ts` | MERGEADO | `grep -n "19.99\|149" src/config/planos.ts` | `25:export const CENTAVOS_USD = { mensal: 1999, anual: 14900 } as const;` |
| 5 | 03/12 | Região da função na Vercel é `gru1` | MERGEADO | `grep -n gru1 vercel.json` | `9:        "gru1"` |
| 6 | 03/12 | O nome do bucket R2 é `linvuu-audio` (padrão no código) | MERGEADO | `grep -rn 'linvuu-audio' server/` | `server/audio-r2.ts:30:  const bucket = (env.R2_BUCKET ?? '').trim() \|\| 'linvuu-audio';` |
| 7 | 03/12 | **NÃO VERIFICADO:** 11.033 MP3 no R2 | PLANEJADO | — | Sem credencial do R2 nesta sessão: **NÃO EXECUTÁVEL AQUI**. O número do prompt fica sem confirmação |
| 8 | 03/12 | Gramática EN (`.com`): 1.417 tópicos = 1.225 (`<id>.en.json`, 5 idiomas) + 192 (`br.json`) | MERGEADO | script Node somando `content/gramatica/*.en.json` e `br.json` | `.com = 5 idiomas .en.json 1225 + br 192 = 1417` |
| 9 | 03/12 | 3.942 erros comuns documentados no `.com` | MERGEADO | mesmo script, somando `erros[]` | `erros 3214 + 728 = 3942` |
| 10 | 03/12 | 88 dos 215 tópicos de italiano EN têm `explicacaoEm != "en"` | MERGEADO | mesmo script, `it.en.json` | `it .en.json com explicacaoEm!=en: 88 de 215` |
| 11 | 03/12 | Gramática PT (`.com.br`): 1.515 tópicos nos 6 idiomas sem o `br` | MERGEADO | script Node somando `content/gramatica/<id>.json` (de, en, es, fr, it, ru) | `.com.br = 6 idiomas .json sem br: 1515` |
| 12 | 03/12 | Aulas no `.com` (llms-full): es 62, ru 78, de 72 + 4 B2, fr 62, br 62 | EM PRODUÇÃO | `curl -s https://linvuu.com/llms-full.txt \| grep -n -i "lessons"` | `…Russian course (78 lessons, A1 to B1)… German course (72 lessons … plus four additional B2 lessons)…` (it **não** conferido) |
| 13 | 03/12 | 3 páginas de dúvida piloto no `.com.br` | EM PRODUÇÃO | `curl -s https://linvuu.com.br/sitemap.xml \| grep -o '…/gramatica/[a-z]*/[a-z-]*'` | `…/gramatica/es/falsos-amigos …/gramatica/en/present-perfect …/gramatica/de/der-die-das` |
| 14 | 03/12 | Capítulos de livro no sitemap: 12 no `.com.br` (6 idiomas × 2) e 2 no `.com` | EM PRODUÇÃO | `curl … \| grep -o '/livros/[a-z]*/capitulo/[0-9]*' \| wc -l` | `12 URLs de capítulo; .com: 2` |
| 15 | 03/12 | **Fato do prompt desatualizado (2.10.3):** «800 frases dos 7 livros» | — | contagem sobre `content/gramatica-paginas/**` no #729 (soma de `frases` por guia) | 800 linhas na tabela de frases do pacote, das quais **51 eram rodapé de PDF/prosa fora de lugar**; restam 749 reais e 744 únicas por idioma. O repo `Linvuu-Livros-em-PDF` é privado e **não foi acessado**: o 800 do prompt só se confirma como contagem do pacote bruto |
| 16 | 03/12 | Adaptador FSRS: ts-fsrs 5.4.2, retenção 0,9, teto 365, fuzz ligado | MERGEADO | `grep -n "request_retention" src/lib/revisao/fsrsAdaptador.ts` ; `grep '"ts-fsrs"' package.json` | `11:export const PARAMETROS = generatorParameters({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: true });` ; `"ts-fsrs": "5.4.2",` |
| 17 | 03/12 | `src/lib/revisaoWeb/` tem 7 arquivos | MERGEADO | `ls src/lib/revisaoWeb` | `agenda.ts armazem.ts atalhos.ts pratica.ts resumo.ts textos.ts useRevisaoWeb.ts` |
| 18 | 03/12 | Existem narração, TTS, compiladores, SEO/prerender e o pipeline APK citados em 6.3 | MERGEADO | `ls` dos 13 caminhos | todos retornaram `ok` (`src/lib/narracao.ts`, `scripts/narracao-csv.ts`, `scripts/gerar-audios*.{mjs,py}`, `scripts/compilar-aulas.mjs`, `scripts/seo.mjs`, `scripts/prerender.mjs`, `scripts/validar-prerender.mjs`, `scripts/auditar-rotas-dominios.mjs`, `capacitor.config.ts`, `scripts/app-android.mjs`, `tsconfig.apk.json`) |
| 19 | 03/12 | **Fato do prompt desatualizado (2.10.3):** `/ex-alunos-udemy` e `/livro/gramatica-ru` servem português no `.com` | EM PRODUÇÃO | `curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}' https://linvuu.com/ex-alunos-udemy` (e `/livro/gramatica-ru`) | `301 -> https://linvuu.com.br/ex-alunos-udemy` ; `301 -> https://linvuu.com.br/livro/gramatica-ru`. O `lang="pt-BR"` medido no prompt era o do `.com.br` depois do redirecionamento. A dívida «PT no `.com`» desses dois endereços **não existe** hoje |
| 20 | 03/12 | `/contato` no `.com` já está em inglês | EM PRODUÇÃO | `curl -s -L https://linvuu.com/contato \| grep -o '<html[^>]*>'` | `<html lang="en">` ; `<title>Contact Linvuu: e-mail, WhatsApp and LinkedIn · Linvuu` |

## R0 — Verificações do branch

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 21 | 03/12 | `main` (b0dd65cb) constrói inteira, com prerender de 89 páginas | TESTADO | `npm run -s build:website` | `[prerender] 89 de 89 páginas com o HTML real` ; `exit 0` |
| 22 | 03/12 | `tsc --noEmit` limpo no branch da R0 | TESTADO | `npx tsc --noEmit -p .` | sem saída; `exit=0` |
| 23 | 03/12 | Matriz de rotas e domínios continua conforme | TESTADO | `npm run -s audit:rotas-dominios` | `OK: sitemaps, canonical, hreflang (paridade e reciprocidade), órfãs e idioma sem problemas nos dois domínios.` |
| 24 | 03/12 | SEO público, inventário e títulos continuam verdes | TESTADO | `node --import tsx scripts/testar-seo-publico.ts` ; `…testar-inventario-seo.ts` ; `…testar-titulos.ts` | `SEO público: proposta consistente…` ; `{"sessoes":3680,"pagas":3568,"gratuitas":112,"sitemap":87,"resultado":"conforme"}` ; `OK: 69 descrições indexáveis entre 120 e 160 caracteres nos dois domínios.` |
| 25 | 03/12 | Conteúdo e travas EN íntegros | TESTADO | `node scripts/conteudo.mjs --check` ; `node scripts/travas-en.mjs` | `ok: catálogo completo validado — 460 aulas · 1840 dias-fonte …` ; `travas-en: ok — 1473 arquivos em inglês intactos` |
| 26 | 03/12 | `llms` regenerado só muda a linha de versão; sitemaps não mudam | TESTADO | `node scripts/seo.mjs` ; `git diff --stat` | `sitemap .com.br: 57 endereços (pt-BR) · sitemap .com: 30 endereços (en)` ; 5 arquivos, `5 insertions(+), 5 deletions(-)`; `git diff --stat -- content/sitemaps` vazio |

## Dependência (item 5 da ordem de 03/12)

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 27 | 03/12 | A falha de auditoria de dependências existe na própria `main`, não no #729 | TESTADO | `npm audit --audit-level=moderate` em `b0dd65cb` | `websocket-driver  <0.8.2 … Severity: high … GHSA-j7r2-xppq-m353 … 1 high severity vulnerability` |
| 28 | 03/12 | O override de #715 fixava a versão vulnerável | MERGEADO | `git log --oneline -S'"websocket-driver": "0.8.1"' -- package.json` | `741993f6 fix(deps): overrides mínimos para websocket-driver, fast-xml-parser e tar (#715)` |
| 29 | 03/12 | `websocket-driver` 0.8.3 existe e é Apache-2.0 | — | `npm view websocket-driver versions` ; `npm view websocket-driver@latest license` | `…"0.8.1","0.8.2","0.8.3"]` ; `Apache-2.0` |
| 30 | 03/12 | Com o override em 0.8.3 a auditoria zera | TESTADO | `node` trocando 1 linha ; `npm install --package-lock-only --ignore-scripts` ; `npm audit --audit-level=moderate` | `found 0 vulnerabilities` ; diff: `package.json` 1/1, `package-lock.json` 3/3. PR #730 (Draft). **Não testado em runtime**: o caminho de WebSocket do Firebase Admin não é exercitado pelos testes locais |

## LCP (R0, item 5)

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 31 | 03/12 | LCP simulado de `/gramatica/ru`: 4.886 ms nas 3 execuções | TESTADO | `lighthouse http://127.0.0.1:4398/gramatica/ru --only-categories=performance` ×3 | `ru-1 perf 79 LCP 4886 ms …` ; `ru-2 perf 81 LCP 4886` ; `ru-3 perf 81 LCP 4886` |
| 32 | 03/12 | LCP simulado de `/por-que-linvuu`: 3.855 / 3.708 / 912 ms | TESTADO | idem na outra URL | `pq-1 perf 88 LCP 3855` ; `pq-2 perf 89 LCP 3708` ; `pq-3 perf 100 LCP 912` |
| 33 | 03/12 | O elemento da LCP é texto (`p.lead`) nas duas páginas e o TTFB é baixo | TESTADO | leitura de `lcp-breakdown-insight` nos JSON | `"selector":"div#root > main#conteudo-principal > div.pagina > p.lead"` ; `timeToFirstByte 20.1 ms`, `elementRenderDelay 543 ms` (ru-1) ; `5.2 ms` / `456 ms` (pq-1) |
| 34 | 03/12 | Detalhes e limites do diagnóstico | — | — | `docs/lote-mestre/LCP-DIAGNOSTICO.md` |

## Regras de processo

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 35 | 03/12 | Fila de PRs respeita «3 abertos + 3 rascunhos» | — | `gh pr list --state open --json …` | `abertos(não-draft): 0 rascunhos: 3` (#730, #729, #727) antes do PR da R0 |
| 36 | 03/12 | Exceções aceitas por Felipe (E1–E3) | — | — | `docs/lote-mestre/REGISTRO-LIBERACAO.md` §2 |

## Reteste depois do merge do #730 (03/12, ordem de Felipe: «teste o que não passou»)

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 37 | 03/12 | #730 mergeado na main | MERGEADO | `gh pr merge 730 --squash` ; `git log --oneline -2 origin/main` | `a2223420 fix(deps): websocket-driver 0.8.3 (GHSA-j7r2-xppq-m353) (#730)` |
| 38 | 03/12 | Auditoria de dependências zera nos 3 branches abertos depois de trazer a main | TESTADO | `npm audit --audit-level=moderate` em #729, #727 e r0 | `found 0 vulnerabilities` ×3 |
| 39 | 03/12 | As 110 guias do #729 passam no Lighthouse mobile (3 execuções) | TESTADO | `lighthouse …/gramatica/en/present-simple-rotina-e-habitos` ×3 ; `…/gramatica/en` ×3 | guia: perf 87/87/86, a11y 100, seo 100, CLS 0,000, LCP simulado ~4.065 ms ; hub: perf 80/82/80, LCP ~4.960 ms. O LCP segue o padrão do site (ver #31–#33) |
| 40 | 03/12 | Os 110 erros do LinkChecker no #729 são exatamente as 110 guias novas | TESTADO | log do job + comparação com `indice.json` | `URLs com 404: 110 | guias novos: 110 | 404 fora dos guias novos: 0 | guias novos sem 404: 0` ; `110 errors found` |
| 41 | 03/12 | As guias novas ainda não existem em produção | EM PRODUÇÃO (ausência medida) | `curl -s -o /dev/null -w '%{http_code}' https://linvuu.com.br/gramatica/it/passato-prossimo` | `404` (o piloto `/gramatica/en/present-perfect` dá `200`) |
| 42 | 03/12 | Os 11 erros do LinkChecker no #731 são todos chunks `/assets/*.js` | TESTADO | parse do log do job | `total 11 | fora de /assets/: 0` (padrão de deploy da main durante a checagem) |
| 43 | 03/12 | O `build` do #731 falhava por teste com data fixa | TESTADO | log do job ; `grep -rn "traz versão" scripts/` | `AssertionError: linvuu.com.br/llms.txt traz versão` ; `scripts/testar-geo-consenso.ts:110` |
| 44 | 03/12 | Depois da correção, a bateria do CI roda verde localmente na R0 | TESTADO | build:website (`prerender 89 de 89`) ; `seo-publico`, `aeo-http`, `geo-consenso` ; 22 `testar-*.ts` ; 14 `npm run` (lint, lint:apk, medicao, progresso, avaliacoes, newsletter, revisao, aula-ciclos, capas, validar:design, seguranca, audit:espelho, audit:rotas-dominios, content:check) | `geo exit=0` ; `pass=22 fail=0` ; `pass=14 fail=0`. Não rodei local: os testes com emulador do Firebase (`newsletter:rota`, `revisao:rota`, `regras`), `build:apk` (rodei no #729) e o gradle do `apk` |

## Merges e produção (03/12, depois da ordem «pode fazer o merge, eu aprovo todos»)

| # | data | afirmação | estado | comando executado | trecho da saída |
|---|---|---|---|---|---|
| 45 | 03/12 | #730, #727, #731 e #729 estão na main | MERGEADO | `git log --oneline -4 origin/main` | `1456c319 … (#729)` ; `dd21768f … (#731)` ; `5305c241 … (#727)` ; `a2223420 … (#730)` |
| 46 | 03/12 | Sitemaps em produção: 153 (.com.br) e 44 (.com) | EM PRODUÇÃO | `curl -s https://linvuu.com.br/sitemap.xml | grep -o '<loc>' | wc -l` (e .com) | `sitemap .com.br: 153 | .com: 44` |
| 47 | 03/12 | As 110 guias respondem 200 em produção | EM PRODUÇÃO | `curl -s -o /dev/null -w '%{http_code}'` em cada URL de `indice.json` | `110 guias em produção: 200=110 outros=0` |
| 48 | 03/12 | Guia traz o conteúdo no HTML sem JavaScript, canonical próprio, sem hreflang e sem treino/chave/glossário | EM PRODUÇÃO | `curl -s …/gramatica/en/present-simple-rotina-e-habitos | grep` | `<h1 class="pagina-h1">Rotina, trabalho e hábitos: o Present Simple na prática` ; canonical = a própria URL ; `hreflang: 0` ; `treino/chave/glossário no HTML: 0` ; JSON-LD `Article`, `BreadcrumbList` |
| 49 | 03/12 | Isolamento de domínio nas guias | EM PRODUÇÃO | `curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}'` | `.com/gramatica/en/…` → `301` para o `.com.br` ; `.com.br/gramatica/br/sounds-and-spelling` → `301` para o `.com` ; `.com/gramatica/br/sounds-and-spelling` → `200` |
| 50 | 03/12 | Baralho: API e rota privada | EM PRODUÇÃO | `curl` em `/api/gramatica/<id>/baralho` e `/curso/<id>/frases` | en no .com.br `200` com 232 cartões ; ru `404` ; en no .com `404` ; `/curso/en/frases` `200` com `<meta name="robots" content="noindex, nofollow" />` ; `/curso/ru/frases` `404` |
| 51 | 03/12 | `llms.txt` na versão da R0 nos dois domínios | EM PRODUÇÃO | `curl -s https://linvuu.com.br/llms.txt | grep -m1 -o 'Versão: [^·]*'` (e .com) | `Versão: 2026-12-03 (Lote Mestre R0)` ; `Version: 2026-12-03 (Lote Mestre R0)` |
| 52 | 03/12 | LinkChecker depois do deploy: 0 erros | EM PRODUÇÃO | `gh workflow run "Auditoria integral…" --ref main` (run 47076072141) | `735 links in 740 URLs checked. 5 warnings found. 0 errors found.` ; conclusão `success` |
| 53 | 03/12 | Antes do deploy, os 110 erros do LinkChecker eram exatamente as 110 guias (e os demais, chunks `/assets` do deploy concorrente) | TESTADO | parse do log do PR #729 contra `indice.json` | `URLs com 404: 110 | 404 fora dos guias novos: 0` (run 1) ; run 2: `erros: 129 | fora das 110 guias: 19`, os 19 todos `/assets/*.js` |
| 54 | 03/12 | A matriz de rotas ficou desatualizada no #729 e foi regenerada | TESTADO | `npm run audit:rotas-dominios` → `FALHOU … a matriz … desatualizada` ; `… -- --atualizar-mapa` ; de novo | `110 insertions(+)` só no mapa ; `OK: sitemaps, canonical, hreflang … sem problemas nos dois domínios.` |
| 55 | 03/12 | O `ci.yml` da `main` estava inválido desde o #729 (`: ` sem aspas no nome de um passo): pushes na `main` saíam com 0 jobs | MERGEADO (#733, `84f176ba`) | `gh api …/actions/runs/47077909110/jobs -q .total_count` ; parser `yaml@2` estrito na `main` e na correção | `0` jobs ; `main.yml erros: 1 [Nested mappings are not allowed in compact mappings at line 58]` ; `fix.yml erros: 0` ; os outros 11 workflows: 0 erros |
| 56 | 03/12 | O passo do baralho, rodando pela 1ª vez no CI, falhou: o fuzz do FSRS dava «Fácil» 6 d em UTC e 10 d em São Paulo. Sem fuzz: 8 d em qualquer fuso | MERGEADO (#733) | `TZ=<fuso> node --import tsx scripts/testar-frases-baralho.ts` (UTC, Sao_Paulo, Tokyo, Auckland, Los_Angeles) | antes: `actual [1d,2d,3d,6d]` (CI) ; depois: `OK … (1d·2d·3d·8d na estreia)` nos 5 fusos ; CI do #733: 15 de 15 |
| 57 | 03/12 | LCP em produção (home, Lighthouse 13.6 mobile simulado, 3 execuções): 3,47–3,51 s; FCP 1,07–1,10 s; LCP observada 0,45–0,68 s | TESTADO (medição) | `lighthouse https://linvuu.com.br/ --only-categories=performance` ×3 | `perf 90/89/91 · LCP 3465/3493/3512 ms` ; `/gramatica/en`: `LCP 4441 / 1103 / 4374 ms` (bimodal) |
| 58 | 03/12 | Bloquear fontes, o chunk `indice-*.js` ou todo JS leva a LCP simulada a ≈ FCP | TESTADO | mesma medição com `--blocked-url-patterns` | `nofont LCP 1063/1102` ; `noindice 1139/1136` ; `nojs 1078/1076` |
| 59 | 03/12 | Hipótese **refutada**: a cadeia do Firebase Auth (gapi + iframe, ~170 KiB) não é a causa da LCP | TESTADO | bloqueio de `apis.google.com`, `firebaseapp.com`, `googleapis.com`, `www.google.com` | `LCP 4090/4090/4088 ms` (não cai) ; nenhuma mudança de código feita com base nela |
| 60 | 03/12 | Localmente (mesmo `dist`) a home dá LCP = FCP 1,4 s, nota 99; a causa da diferença para produção **não foi fechada** | TESTADO | lighthouse em `http://localhost:4398/` ×3 | `base perf 99 FCP 1397 LCP 1397` ; trace de produção: 1 candidato de LCP em 606 ms, `h1#br-h1`, mesmo quadro em que o banner de cookies (só cliente) aparece |
| 61 | 03/12 | O pacote (3) traz o mesmo conteúdo já importado: reimportar não muda nenhum arquivo | TESTADO | `node scripts/gramatica-paginas-importar.mjs <tar3>/linvuu-gramatica/content` ; `git status --porcelain \| wc -l` | `110 capítulos …` ; `0` |
| 62 | 03/12 | Russo: a fonte do repositório (`content/livros-privado/ru`) não tem o defeito do PDF do pacote | TESTADO | contagem de `ѓ`/`ќ` e de acentos | pacote: `3707` defeitos ; fonte: `0` letras `ѓ`/`ќ`, `6954` acentos |
| 63 | 03/12 | Correções de extração aplicadas por regra no russo (capítulos 1–15) | TESTADO | `node contar-ru.mjs` (mesmas regras de `scripts/gramatica-ru-livro.mjs`) | `{"dav":1,"maiusculas":2,"pontuacaoParenHifen":51,"dentroDoParentese":4,"soltoRemovido":8,"emoji":223}` |
| 64 | 03/12 | 15 guias de russo geradas do livro; os outros 110 guias ficam iguais, salvo 3 títulos com dois «dois-pontos» e o «- ere» do italiano | TESTADO | importador + `git status --porcelain content/gramatica-paginas \| grep -v /ru/` | `125 capítulos …; excluídos: de/12, de/20` ; só `de/negacao-nicht-ou-kein`, `de/perfekt-o-passado-da-fala`, `it/presente-are-ere-ire` mudam (título) |
| 65 | 03/12 | Testes de guias, baralho e build completo com o russo | TESTADO | `testar-gramatica-guias.ts` ; `testar-frases-baralho.ts` ; `npm run build:website` | `OK: 125 guias (… ru 15 …), 2 capítulos fora` ; `OK: 850 frases em 6 baralhos` ; `[prerender] 214 de 214 páginas com o HTML real` |
| 66 | 03/12 | Sitemap, rotas, HTTP e GEO com o russo | TESTADO | `node scripts/seo.mjs` ; `npm run audit:rotas-dominios` ; `testar-http-seo.ts` ; `testar-geo-consenso.ts` | `sitemap .com.br: 168 · .com: 44` ; `OK: … órfãs e idioma sem problemas` ; `linvuu.com.br: 168 URLs 200` ; `GEO e consenso de preços validados` |
| 67 | 03/12 | As 15 guias no Chromium (desktop 1280 e celular 390) e o baralho de russo | TESTADO | `ru-guias-browser.cjs` ; `LINVUU_HOST_LOCAL=… node scripts/testar-frases-e2e.mjs` | `OK: 30 aberturas …, console limpo, sem rolagem lateral` ; `OK: baralho de frases de ouro no navegador …` |
| 68 | 03/12 | Guias de russo e baralho de russo em produção | EM PRODUÇÃO (#734, `063e34e1`) | `curl -s -o /dev/null -w "%{http_code}" https://linvuu.com.br/gramatica/ru/<slug>` (15 slugs) ; API do baralho | `15 200` ; `cartoes ru 106` ; sitemap `.com.br` `168` ; `.com` → `301` |
| 69 | 03/12 | Especificação do módulo de revisão (colada pelo Felipe) comparada ao que existe: só faltavam a página pública, o fuzz ligado e o plural do intervalo | TESTADO | leitura de `Frases.tsx`, `baralhoModelo.ts`, `audio.ts`; `curl https://linvuu.com.br/revisao` | `/revisao 404` em produção; áudio já toca o MP3 do R2 pelo hash e cai na voz do navegador só sem arquivo |
| 70 | 03/12 | Fuzz ligado (decisão 4 da especificação) com o rótulo igual ao vencimento gravado | TESTADO | `TZ=<fuso> node --import tsx scripts/testar-frases-baralho.ts` (5 fusos) | `OK … (1d·2d·3d·10d na estreia, rótulo = vencimento)` em UTC, Sao_Paulo, Tokyo, Auckland, Los_Angeles |
| 71 | 03/12 | «volta em 1 dias» no leitor de tela corrigido para «1 dia» (revisão das aulas e baralho) | TESTADO | `node --import tsx scripts/testar-revisao-web.ts` | `revisão Web: 14 cenários verdes.` (com `1 dia`, `1 mês`, `1 hora`, `1 minuto`) |
| 72 | 03/12 | Página pública `/revisao` (só .com.br), sitemap e llms | TESTADO | build ; `curl localhost:4398/revisao` ; `-H "Host: linvuu.com"` ; `testar-frases-e2e.mjs` ; `testar-acessibilidade-web.mjs` ; `testar-http-seo.ts` | `[prerender] 215 de 215` ; 6 baralhos (232·112·111·109·180·106) ; `.com` `301` ; `0 critical/serious` desktop e celular ; `169 URLs 200` |
| 73 | 03/12 | Layout do pacote (referência Next.js) aplicado ao guia e ao hub, com os tokens do site | TESTADO | `npm run build:website` ; capturas 390 px ; `testar-acessibilidade-web.mjs` ; `ru-guias-browser.cjs` | `[prerender] 215 de 215` ; `0 critical/serious` nos guias e na `/revisao` ; `30 aberturas …, console limpo, sem rolagem lateral` |
| 74 | 03/12 | As 48 tabelas de «erro típico» do pacote estão quebradas (linha inteira numa célula, cabeçalho numa célula só): viram lista em cartão, sem rótulos falsos | TESTADO | contagem de linhas com ≥ 2 células preenchidas | `tabelas de erro boas 0 com linha quebrada 48` |
| 75 | 03/12 | Linhas da tabela de erros coladas na introdução removidas (5 guias) e guarda no teste | TESTADO | importador ; `testar-gramatica-guias.ts` | `5 files changed` ; `guias com a 1ª linha ainda colada: 0` ; `OK: 125 guias …` |
| 76 | 03/12 | Hub /gramatica no desenho da referência (abertura com números do índice, cartões por idioma, 4 passos, capítulo 1 de cada idioma) + busca nos guias do idioma; endpoint /api/gramatica/guias por domínio | TESTADO | `npm run build` ; `testar:a11y` ; `testar:frases:e2e` (servidor em produção) ; curl com Host | `215 de 215` ; `zero violações` ; br `111 855 6`, com `14` ; busca «passado» `6 de 28` |
| 77 | 03/12 | Contagem das tabelas de erro: 0 íntegras, 48 quebradas, 48 sem tabela, 22 sem seção (125 guias) | TESTADO | script sobre content/gramatica-paginas | ver docs/revisao/02-tabelas-de-erro.md |
| 78 | 03/12 | Hub /gramatica rico: título/h1 «Imersão, gramática e repetição em 6 idiomas», fotos do pacote (topo + cartões), saudações, tripé, lista dos 111 guias; erro típico do inglês do livro (28 íntegras, 178 linhas) | TESTADO | `npm run build` (215) ; `testar:gramatica-guias` (falha com os dados antigos) ; `testar:a11y` ; `testar:frases:e2e` ; `audit:rotas-dominios` | ver docs/revisao/06-hub-rico-e-erros.md |
| 79 | 03/12 | LCP: hipótese «Suspense troca o HTML pré-renderizado por <Carregando /> e atrasa o elemento» **REFUTADA** por A/B alternado (6 pares, build local de produção, `/gramatica/ru`): com `await` do módulo da rota antes do `createRoot` a nota mediana foi 79 (77–81, LCP 4.959–5.113 ms), sem ele 79 (79–80, LCP 5.111 ms). Execuções isoladas de 95–100 vistas antes eram ruído. Mudança revertida, nada enviado. Em Chrome real (`lcp-prova.cjs`) o LCP é o `<p>` no primeiro paint (1,97 s, 4× CPU + rede lenta), antes de o React remover o `<h1>`; os ~5 s são da simulação Lantern. No hub, a foto do topo vira candidato de LCP depois da recriação (IMG a 4,46 s no Chrome emulado), com Lighthouse 79–86 | TESTADO | `node lh.cjs` (scratchpad) ; `node ab.cjs http://127.0.0.1:3099/gramatica/ru 6` ; `node lcp-prova.cjs https://linvuu.com.br/gramatica h1` | ver docs/revisao/04-lcp.md |
| 80 | 03/12 | `/revisao`: título e descrição de SEO passam a dizer «Repetição espaçada» (termo buscado, e o terceiro pilar pedido); h1 e botões seguem «Revisão» | TESTADO | `node --import tsx scripts/testar-titulos.ts` (81 títulos 35–60, 70 descrições 120–160) ; `testar:frases` | src/lib/revisaoPublica.ts |
