# Lote 3 — Folha de Estados e Registro de Tokens (`SessaoCiclos`)

## 1. Inventário de estilos e isolamento
- **Cascata preservada:** `src/tokens.css` → `src/site-publico.css` → `src/styles.css` → `src/redesign.css` → `src/camadas.css`. Nenhuma folha global nova foi criada.
- **Escopo isolado:** toda a estilização do player em ciclos e da abertura 5.4.1 permanece restrita a `src/components/aula/SessaoCiclos.module.css` (zero vazamento para livros, conta, cobrança ou páginas legais).
- **Cores 100% via tokens (`var()`):** validadas por `npm run validar:design` (contraste AA >= 4,5:1 em texto normal e >= 3:1 em foco/indicadores nos dois temas).

## 2. Famílias de componentes e matriz de estados

| Família | Normal | Foco (`:focus-visible`) | Pressionado / Selecionado (sem depender só de cor) | Carregando / Indisponível | Erro | Acerto | Texto longo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Ação primária (`Button.module.css` / `.btn-primary`)** | `--verde-floresta` / `--papel`, `min-height: 48px` | `outline: 2px solid var(--foco)` | `translateY(0)` sem sombra | `disabled` (`opacity: .5`, `not-allowed`) | — | — | `flex-wrap`, `width: 100%` em `<= 520px` |
| **Opção de resposta (`.pilotoOpcao`)** | Borda `--linha-forte`, fundo `--site-cartao`, `min-height: 44px` | `outline: 2px solid var(--foco)` | `aria-pressed="true"` + borda `2px` + prefixo `✕ ` | Oculta quando `certo === true` | `.pilotoErro` (`--tijolo-claro`, `--tijolo`, borda `3px`) + dica específica | `.pilotoOk` (`--ok-bg`, `--ok`, borda `3px`) + regra em 1 linha | `overflow-wrap: anywhere` |
| **Áudio (`.pilotoSomBtn` / `Audio`)** | Borda `--verde-floresta`, `min-height: 44px` | `outline: 2px solid var(--foco)` | `aria-pressed="true"` (fundo `--verde-floresta`, rótulo `Parar`/`Stop`) | `aria-busy="true"` (`cursor: wait`, `opacity: .75`) | `data-erro="true"` (`--tijolo`) + caminho silencioso sempre visível | — | `flex-wrap` na linha de áudio |
| **Cartão de evocação (`.revelar` / `.nota button`)** | Borda `--linha-forte`, `min-height: 44px` | `outline: 2px solid var(--foco)` | `aria-pressed="true"` + borda `2px` + prefixo `✓ ` (Lembrei) ou `↺ ` (Rever) | — | `data-rever` (`--tijolo`) | `--ok` / `--ok-bg` | `overflow-wrap: anywhere` |
| **Transferência & microinteração (`.pilotoTroca`)** | Solução oculta em `<details>` até o aluno abrir | Padrão nativo de `<summary>` (`min-height: 44px`) | `<details open>` revela frase + botão de áudio verificado | Sem botão de áudio se não houver MP3 | — | `<mark className={css.pilotoTroca}>` destaca só a palavra trocada | `flex-wrap` |
| **Estrela reativa (`EstrelaPiloto`)** | Expressão neutra (`aria-hidden="true"`) | Não focável (decorativa; significado em texto) | — | — | — | `scale(1.1) rotate(-4deg)` em `250ms`; desativado em `prefers-reduced-motion: reduce` | — |

## 3. Registro de tokens usados em `SessaoCiclos.module.css`
`--s-4`, `--s-5`, `--r-pill`, `--site-r-card`, `--site-r-control`, `--site-cartao`, `--site-borda-cartao`, `--papel-claro`, `--home-marfim-forte`, `--verde-floresta`, `--fg-1`, `--fg-2`, `--fg-3`, `--linha`, `--linha-forte`, `--foco`, `--ok`, `--ok-bg`, `--tijolo`, `--tijolo-claro`, `--font-display`, `--font-display-cirilico`.
