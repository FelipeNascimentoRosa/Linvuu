# Relatório SEO / GEO — Linvuu (Fases 0 a 3)

**Data:** 09/12/2026  
**Escopo executado:** Fases 0, 1, 2 e 3 da missão SEO/GEO (`linvuu.com.br` e `linvuu.com`).  
**Status das fases seguintes:** Fases 4 a 8 (reordenação `#resposta-direta` / FAQ nos guias, expansão de conteúdo no `.com` e capítulos 12–15 `ru`, Lighthouse mobile e plano de link building) prontas para execução mediante aprovação.

---

## 1. Resumo do Inventário (Fase 0 — Antes × Depois)

Gerado por `scripts/inventario-seo.mjs` sobre **100% das 236 URLs dos sitemaps** (`linvuu.com.br`: 190 URLs · `linvuu.com`: 46 URLs). Registro completo em [`seo-inventario.md`](./seo-inventario.md).

| Tipo de erro verificado | Baseline (Antes) | Pós-Fases 1–3 (Depois) |
|---|---:|---:|
| `sem_lastmod` (URL sem `<lastmod>` no sitemap) | 149 | **0** |
| `desc_reticencias` (descrição com `…` / `...`) | 110 | **0** |
| `desc_template_aula` (iniciada com `Ao final` / `By the end`) | 110 | **0** |
| `desc!=130-155` (fora da faixa 130–155 chars) | 101 | **0** |
| `title_sem_idioma` (curso/guia sem nome do idioma ensinado) | 26 | **0** |
| `title>60` (`<title>` final acima de 60 chars) | 1 | **0** |
| `title_dup` / `desc_dup` / `lang` / `canonical!=loc` | 0 | **0** |
| **Total de erros** | **497** | **0** |

---

## 2. Fase 1 — Fundação Técnica (O que mudou)

1. **`robots.txt` e `robots-global.txt` (`scripts/seo.mjs`):**
   - Mantidas todas as liberações atuais (`Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `Google-Extended`, `PerplexityBot`, `Perplexity-User`, `Applebot-Extended`).
   - Acrescentados explicitamente com `Allow: /` e `/llms*.txt`: `Applebot`, `Amazonbot`, `DuckAssistBot`, `Meta-ExternalAgent`, `Meta-WebIndexer`, `MistralAI-User`, `CCBot` e `Bytespider`.
2. **Sitemaps e `<lastmod>` (`scripts/gerar-lastmod.mjs` + `content/lastmod.json`):**
   - Mapeamento completo adicionado para `/revisao`, `/gramatica/<id>/<slug>` (guias e dúvidas), `/glossario` e `/glossario/<id>`, `/guia-de-bolso/**` e `/materiais-gratuitos/*`.
   - Fallback seguro quando `.git` não está presente: preserva as datas reais já registradas em `content/lastmod.json`, usa datas de revisão humana verificável (`content/glossario/revisoes.json` e `content/guia-bolso/revisoes.json`) e recorre ao `mtime` real do arquivo apenas quando não há entrada prévia.
   - Resultado: **236 de 236 URLs** dos dois sitemaps agora possuem `<lastmod>` real.
3. **Verificação de `/curso/it` no `linvuu.com`:**
   - Conferido em `content/indice.json` e `content/indice.en.json`: o curso de italiano possui **62 aulas** no total, mas apenas **30 aulas** explicadas em inglês (`explicacaoCompleta(d, 'it', 'en') === false`).
   - Por regra intencional do projeto (`src/lib/metaRota.ts` L394–400 e `scripts/testar-inventario-seo.ts` L30), `/curso/it` no `.com` permanece `noindex` e **fora de `com.xml` e `llms-global.txt`** até a tradução das 62 aulas em inglês ser concluída.
4. **Clone `linvuu.vercel.app` (`server/dominio.ts`):**
   - `redirecionamentoDeDominio` agora redireciona `linvuu.vercel.app` com **301** para `https://linvuu.com.br` (ou `https://linvuu.com` quando o prefixo for `/en/...` ou conteúdo exclusivo do `.com`).
   - Outros hosts `*.vercel.app` (previews) recebem `X-Robots-Tag: noindex, nofollow` em `registrarDominio`.
   - Cobertura adicionada e validada em `scripts/testar-dominio.ts`.
5. **Higiene de links internos e verificação de bots:**
   - Busca em `src/` confirmou **0 links internos** apontando para `/portugues` ou `/en`.
   - Criado `scripts/testar-bots-ia.mjs` testando `/`, `/cursos`, `/assinatura` e `/gramatica` nos dois domínios com os 9 principais user-agents (`Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Applebot`), exigindo HTTP `200` e `<h1>` no HTML cru.

---

## 3. Fase 2 — Reescrita de Títulos e Descrições (Before / After das URLs Prioritárias)

Todos os **125 guias de gramática** (`content/gramatica-paginas/<idioma>/<slug>.json` + `content/gramatica-paginas/indice.json`), páginas institucionais/comerciais (`src/config/oferta-publica.ts`, `src/lib/metaRota.ts`, `src/config/seoCurso.ts`, `src/lib/sobre.ts`, `src/lib/porQue.ts`, `src/lib/institucional.ts`, `src/lib/guiaBolso.ts`, `src/lib/livros.ts`, `src/config/aulas-russo.ts`) e a dúvida `/gramatica/en/present-perfect` (`src/lib/duvidas.ts` + `src/lib/materiaisRelacionados.ts`) foram alinhados para **título 35–60 chars** (com nome do idioma) e **descrição completa de 130–155 chars** (sem `…`, sem `Ao final` / `By the end`, e corrigindo o texto colado de `ru/genitivo-plural-numeros-e-preposicoes`).

### Amostra Before / After das 20+ URLs Prioritárias do GSC

| Domínio / Rota | Title (Antes → Depois) | Desc chars (Antes → Depois) |
|---|---|---|
| `.com.br` `/` | `Linvuu: imersão, repetição, conversação e gramática` (51) → `Linvuu: cursos de idiomas online explicados em português` (56) | 152 → 149 |
| `.com.br` `/assinatura` | `Planos e preços: a partir de R$ 41,67 por mês · Linvuu` (54) → `Planos Linvuu: 6 idiomas + livros, 2 aulas grátis · Linvuu` (58) | 124 → 142 |
| `.com.br` `/por-que-linvuu` | `Por que estudar idiomas online · 2 aulas grátis · Linvuu` (56) → mantido (56) | 160 → 152 |
| `.com.br` `/contato` | `Contato: fale com a Linvuu · Linvuu` (35) → mantido (35) | 125 → 149 |
| `.com.br` `/sobre` | `Quem escreve a Linvuu: autores e método · Linvuu` (48) → mantido (48) | 158 → 148 |
| `.com.br` `/curso/ru` | `Curso de russo online, explicado em português · Linvuu` (54) → `Curso de russo online, zero ao B1: 2 aulas grátis · Linvuu` (58) | 150 → 143 |
| `.com.br` `/curso/en` | `Curso de inglês online, explicado em português · Linvuu` (55) → mantido (55) | 158 → 149 |
| `.com.br` `/curso/es` | `Curso de espanhol online, explicado em português · Linvuu` (57) → mantido (57) | 157 → 151 |
| `.com.br` `/guia-de-bolso` | `Guia de bolso de idiomas: frases prontas por situação · Linvuu` (62) → `Guia de bolso de idiomas: frases por situação · Linvuu` (54) | 149 → 149 |
| `.com.br` `/gramatica/en/in-on-at-horas-dias-e-datas` | `A agenda e o calendário com in, on, at — inglês · Linvuu` (56) → `In, on, at em inglês: horas, dias e datas · Linvuu` (50) | 152 (`…`) → 140 |
| `.com.br` `/gramatica/en/very-really-quite-so-such` | `Very, really, quite, so, such, too e enough · Linvuu` (52) → `Very, really, quite, so e such em inglês · Linvuu` (49) | 155 (`…`) → 143 |
| `.com.br` `/gramatica/en/discurso-indireto-say-ou-tell` | `Contando o que disseram — inglês · Linvuu` (41) → `Discurso indireto em inglês: say ou tell · Linvuu` (49) | 155 (`…`) → 138 |
| `.com.br` `/gramatica/en/possessivos-familia-e-descricao-de-pessoas` | `De quem é o quê e como descrever — inglês · Linvuu` (50) → `Possessivos em inglês: my, his, her, mine · Linvuu` (50) | 152 (`…`) → 141 |
| `.com.br` `/gramatica/fr/passe-compose` | `Passé composé: gramática do francês · Linvuu` (44) → `Passé composé em francês: avoir ou être · Linvuu` (48) | 156 (`…`) → 143 |
| `.com.br` `/gramatica/fr/negacao-e-perguntas` | `Negação e perguntas: gramática do francês · Linvuu` (50) → `Negação e perguntas em francês: ne pas · Linvuu` (47) | 156 (`…`) → 137 |
| `.com.br` `/gramatica/fr/sons-e-ortografia-do-frances` | `Sons e ortografia: gramática do francês · Linvuu` (48) → `Sons e ortografia do francês: guia prático · Linvuu` (51) | 157 (`…`) → 143 |
| `.com.br` `/gramatica/it/pronomes-diretos-e-indiretos` | `Pronomi diretos e indiretos: gramática do italiano · Linvuu` (59) → `Pronomes em italiano: lo, la, gli, le e ne · Linvuu` (50) | 157 (`…`) → 141 |
| `.com.br` `/gramatica/it/sons-e-ortografia-do-italiano` | `Sons e ortografia: gramática do italiano · Linvuu` (49) → `Sons e ortografia do italiano: guia prático · Linvuu` (52) | 153 (`…`) → 137 |
| `.com.br` `/gramatica/ru/alfabeto-russo` | `O alfabeto russo: as 33 letras do cirílico · Linvuu` (51) → `Alfabeto russo: as 33 letras do cirílico · Linvuu` (49) | 142 (`…`) → 138 |
| `.com` `/` | `Linvuu: immersion, repetition, conversation, grammar` (52) → `Linvuu: online language courses explained in English` (52) | 159 → 153 |
| `.com` `/curso/br` | `Learn Brazilian Portuguese online (A1–B1) · Linvuu` (50) → `Brazilian Portuguese course online, zero to B1 · Linvuu` (55) | 149 → 144 |
| `.com` `/gramatica/br/comparing-instructions-por-and-para` | `Comparing, giving instructions, asking politely · Linvuu` (56) → `Por vs. para & comparisons in Portuguese · Linvuu` (49) | 156 (`…`) → 146 |

---

## 4. Fase 3 — Schema e Entidade por Domínio

1. **Grafo institucional por domínio (`src/lib/seo/schema-graph.ts` e `src/lib/metaRota.ts`):**
   - `grafoInstitucional(codigo)` agora emite `url`, `logo`, `email` e `jobTitle` no domínio e idioma corretos (`https://linvuu.com` / `contato@linvuu.com` / inglês no `.com`; `https://linvuu.com.br` / `contato@linvuu.com.br` / português no `.com.br`), preservando `sameAs` cruzado entre os dois domínios e o endereço físico verdadeiro (`São José dos Campos, SP, BR`).
   - `pessoa(...)` em `metaRota.ts` agora localiza `knowsAbout` para inglês no `.com`.
   - Verificado no JSON-LD da home `.com`: nenhuma propriedade `"url"` aponta para `https://linvuu.com.br` (aparece apenas em `sameAs`).
2. **Correção de `BreadcrumbList` em `/curso/:id` (`src/lib/metaRota.ts` L415):**
   - Corrigido o bug no `.com.br` que apontava o nível 2 do breadcrumb de cursos para `/livros` (`"Livros"`); agora aponta para `/cursos` (`"Cursos"`).
3. **Link interno para `/russo-online` na home `.com` (`src/lib/metaRota.ts` L609):**
   - Adicionado link `<a href="/russo-online">Live Russian classes with a teacher</a>` no HTML pré-renderizado da home `.com`.

---

## 5. Validações Executadas (100% Verdes após a última edição)

| Comando | Resultado |
|---|---|
| `node scripts/gerar-lastmod.mjs` | **OK** — 236 de 236 URLs com data verificável |
| `node scripts/seo.mjs` | **OK** — `br.xml` (190 URLs) e `com.xml` (46 URLs) + `robots*.txt` + `llms*.txt` |
| `node --import tsx scripts/inventario-seo.mjs --check` | **OK** — 236 URLs, **0 erros** |
| `node --import tsx scripts/testar-titulos.ts` | **OK** — 81 títulos (35–60 chars) e 70 descrições (120–160 chars) |
| `node --import tsx scripts/testar-dominio.ts` | **OK** — 47 regras + middleware HTTP (`linvuu.vercel.app` 301 e preview `X-Robots-Tag`) |
| `node --import tsx scripts/testar-duvidas.ts` | **OK** — 3 páginas, 182 trechos validados |
| `node --import tsx scripts/testar-inventario-seo.ts` | **OK** — 3.680 sessões, 236 URLs no sitemap (`conforme`) |
| `node --import tsx scripts/testar-gramatica-guias.ts` | **OK** — 125 guias (`en 28 · es 14 · fr 14 · it 14 · de 26 · ru 15 · br 14`) |
| `npm run lint` (`tsc --noEmit`) | **OK** — 0 erros de TypeScript |
| `npm run build` | **OK** — catálogo validado, `travas-en` intacto (1.473 arquivos), Vite build, **238/238** páginas pré-renderizadas, `validar-prerender.mjs` `ok: true`, Brotli ok |
| `node scripts/testar-bots-ia.mjs` | **OK** — 72 checagens locais (HTTP 200 + `<h1>`) |
| `npm run audit:rotas-dominios -- --atualizar-mapa` | **OK** — 590 páginas rastreadas no `.com.br` e 196 no `.com`; canonical, hreflang, reciprocidade, órfãs e idioma sem falhas |

---

## 6. Pendências Manuais (Ações do Usuário após Deploy)

1. **Publicar e validar bots em produção:**
   - Fazer commit e deploy do repositório para a Vercel.
   - Rodar em seguida: `node scripts/testar-bots-ia.mjs --producao`
2. **Vercel Dashboard:**
   - Conferir em *Security / Firewall / Bot Management* que o modo Challenge / Bot Protection **não** bloqueia os bots verificados (`Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Applebot`).
3. **Google Search Console (`linvuu.com.br` e `linvuu.com`):**
   - **Sitemaps:** reenviar `https://linvuu.com.br/sitemap.xml` e `https://linvuu.com/sitemap.xml`.
   - **Inspeção de URL → Solicitar indexação:** priorizar as 20 URLs com impressões na página 1–2 listadas na Seção 3, mais os destinos canônicos de `/portugues` (`/curso/br` no `.com`) e `/en` (`https://linvuu.com/`).
4. **GitHub (`FelipeNascimentoRosa/Linvuu`):**
   - Alterar a URL *Website / Homepage* do repositório nas configurações (engrenagem em *About*) de `https://linvuu.vercel.app` para `https://linvuu.com.br`.
