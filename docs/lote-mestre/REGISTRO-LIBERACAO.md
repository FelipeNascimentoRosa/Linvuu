# Registro da liberação estreita da trava SEO e das exceções datadas

Autor da liberação e das exceções: **Felipe Nascimento Rosa** (dono), 03/12/2026. Registrado pelo executor, conforme a Seção 4 do prompt-mestre.

## 1. Liberação estreita (Seção 4)

A trava ativa de 25/11/2026 (`CLAUDE.md`, «TRAVA ATIVA») **continua valendo**, com uma única liberação aditiva para as rodadas do lote.

**Continua congelado (G7/G10):** qualquer alteração em URL existente, redirect, `public/robots*.txt` (regras), `vercel.json`, DNS, Cloudflare, R2 e qualquer teste de CI.

**Liberado, só aditivamente:**
- Novas rotas criadas pelo lote e suas entradas **novas** nos sitemaps e no `llms.txt`/`llms-full.txt`, sempre geradas por `scripts/seo.mjs` + `src/lib/metaRota.ts` (nunca XML à mão).
- `llms.txt`/`llms-full.txt` regenerados com bump de versão e data.

**Regra de ouro:** nenhum byte de URL existente muda; só se adiciona. Algo existente exige G7.

**Pendência de procedimento (decisão b de 03/12):** enquanto a validação do Search Console estiver pendurada, o commit de sitemap/llms vai **separado** e marcado `AGUARDA-FELIPE`. Você valida a janela.

## 2. Exceções datadas de 03/12/2026 (aceitas por Felipe)

| # | Exceção | Onde | Natureza |
|---|---|---|---|
| E1 | Contagem esperada do sitemap em `scripts/testar-http-seo.ts` passa de 57/30 para 153/44 | PR #729 | Atualização de número: o sitemap cresce com 110 URLs novas (96 no `.com.br`, 14 no `.com`). Não é afrouxamento: o teste continua exigindo igualdade exata |
| E2 | Passos novos no CI: `testar-frases-baralho.ts` (em `ci.yml`) e `testar-frases-e2e.mjs` (em `revisao-web-e2e.yml`); rota `/curso/en/frases` na auditoria de acessibilidade | PR #729 | Adição de teste, nenhum teste removido ou afrouxado |
| E3 | `/gramatica/br/<slug>` passa a valer no `.com` (`src/lib/disponibilidadeDominio.ts`) | PR #729 | Adição de URL; não muda URL existente (decisão c) |

## 3. Pontos que seguem sem decisão

- O #729 mistura o sitemap/llms com o código. Pela decisão (b), o commit de sitemap/llms precisa ser separado e marcado `AGUARDA-FELIPE` antes do merge. **Ainda não separei.**
- Política grátis/pago dos 110 guias (decisão a) em conflito com o que o #729 publica: ver «Coexistência» em `PLANO-EXECUCAO.md`.
