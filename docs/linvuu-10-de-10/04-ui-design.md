# 04 — UI, design system e anti "cara de IA"

Leia antes de tocar CSS, componente, layout, cor, fonte, ícone ou tela do APK.

## 1. Sistema de design (verificado na `main`)
- Tokens oficiais: `src/tokens.css`. Cascata em `src/main.tsx`: **tokens → site-publico → styles → redesign → camadas** (`src/site-publico.css`, `src/styles.css`, `src/redesign.css`, `src/camadas.css`; livros e materiais em `src/livros.css`, `src/materiais.css`).
- Marca: verde `#1E3B2F`, papel `#F3F2EE` (neutro desde 12/11/2026; antes era creme `#F5F1E8`), grafite `#1D1F1C`, ocre `#B7791F`. Fontes: Newsreader, Source Sans 3, Literata, Caveat.
- **Proibido criar folha global nova** (nem "redesign2.css"). Ajuste na camada certa ou nos tokens. Hex de cor só em `tokens.css` (exceção legítima: componentes de bandeira). CSS Module de componente usa só `var()`.
- CSS de produção abaixo de 50 kB gzip.

## 2. Validação automática (CI e local)
| Comando | O que garante |
|---|---|
| `npm run validar:design` (`scripts/validar-design.mjs`) | contraste AA 4,5:1 (AAA 7:1 informado) e 3:1 não-texto nos **dois temas**, lido de `src/tokens.css` e `src/redesign.css`; nenhum hex em CSS Module; CSS < 50 kB gzip quando existe `dist/` |
| `node scripts/auditar-visual.mjs <urls>` | detector "cara de IA" (regras do Impeccable, Apache-2.0) na página renderizada: rótulo em caixa-alta acima de título, título desequilibrado, palavra órfã, texto miúdo, espaçamento largo, "01/02/03", cartões aninhados, contraste de leitura. **Meta: 0 ocorrências** em página nova ou mexida (baseline 12/11/2026: 0 em 14 páginas dos dois domínios). Rótulo acima de título é proibido |
| `npm run lint` e `npm run lint:apk` | `tsc --noEmit` web e APK |
| `npm run testar:plataformas` | `src/plataforma/website` × `src/plataforma/apk` (alias `@plataforma`); checkout não vaza para o APK |

## 3. Regras de layout
- Cartões da mesma fileira: altura igual, CTA na base (`margin-top:auto` em coluna flex).
- **Nenhuma seção vazia em produção**; sem conteúdo real, não renderiza. "Chega em breve" é defeito.
- **Um template por tipo de página** (curso, gramática, livro) nos dois perfis. Curso parcial usa a nota honesta de cobertura (modelo: `/curso/es` e `/curso/de` no .com).
- Banner de idioma e de cookies nunca cobrem o cabeçalho.
- Sem flash de "Carregando…" em curso e aula: o conteúdo principal renderiza junto (o servidor já gera meta por rota).
- Revisão espaçada: Web e APK **nunca se importam** (`scripts/testar-isolamento-revisao.mjs`).

## 4. Anti-IA: o que o detector e o Felipe rejeitam
Título que não carrega peso sozinho (rótulo em cima), listas "01/02/03" decorativas, cartões dentro de cartões, parágrafos com ar de template, gradientes e ícones genéricos sem função. Prefira tipografia e espaçamento dos tokens; imagem só se vier de `marca/` ou `content/`.

## 5. Mascotes — PROIBIÇÃO ABSOLUTA
Decisão do Felipe (retirada em 15/11/2026, reforçada em 25/11/2026): **nenhum mascote** em site, APK ou marketing. Isto inclui o Vuu e o Pelmeni.
- **Exclusão concluída em 25/11/2026** (PR `chore/faxina-mascotes-e-legado`): código, CSS, texto, tokens de marca e docs de mascote foram removidos. Restam apenas as **travas negativas** de teste (`scripts/testar-seo-publico.ts`: `!home.includes('Conheça o Vuu')`; `scripts/testar-seo-http.mjs`: `/assets/vuu/vuu.svg` deve responder 404). Não apague essas asserções.
- Não criar, não reintroduzir, não "reaproveitar" arte, nome ou alt text.
- Verificação: `rg -n -i -P "(?<![a-z])vuu|pelmeni|mascot" src server scripts public marca design marketing` deve listar só as duas travas acima (e "mascota", palavra espanhola de conteúdo didático).
- `CLAUDE.md` e `DEEPSEEK.md` antigos ainda falavam do Vuu como marca presente: o `CLAUDE.md` novo não fala, e o `DEEPSEEK.md` aponta para esta regra.

## 6. APK
Mesmo código com `VITE_ALVO=apk` (`npm run build:apk`, `tsconfig.apk.json`). Telas e testes: `scripts/testar-*-apk.*` (acessibilidade, estudo, reforço, primeira abertura). Áudio no APK vem por proxy autenticado (ver `05-infra-audio-seguranca.md`). Verificação em aparelho real com assinante é **pendência do Felipe**.

## 7. Critério de saída para 10/10
`validar:design` verde; `auditar-visual.mjs` com 0 ocorrências nas páginas públicas dos dois domínios e nas telas do APK revisadas; Lighthouse CI (`lighthouserc.cjs`) dentro do limiar configurado; `rg -iw -e vuu -e pelmeni` retornando 0 fora de histórico; nenhuma seção vazia nem cartão desalinhado em 375 px e 1280 px.

### Home 1.5 · revisão visual de 14/12/2026
Chrome em 1440 × 900 e 390 × 844. Objetivo comercial: primeira aula iniciada por visita à home, separada por domínio e dispositivo. Acompanhar home_comecar e home_curso junto com lesson_started e practice_completed no mesmo universo de consentimento. Sem estimativa de ganho antes de medir.

| Área | Desktop | Celular | Decisão |
|---|---|---|---|
| Cabeçalho | Marca, cursos e entrada reconhecíveis | Menu compacto | Preservar |
| Abertura | Slogan sem método, última opção isolada | Ação antes da escolha e cookies sobre o áudio em inglês | Explicitar idioma de apoio, agrupar escolha, áudio e aula |
| Cursos | Fotos distinguem cursos, grade internacional incompleta | Catálogo ocupa 4191 px no Brasil e 3386 px no internacional | Reduzir altura das fotos no celular, manter descrição e links |
| Pilares e aula | Método e sequência em blocos sucessivos | Leitura longa até o próximo convite | Aproximar o acesso ao diagnóstico |
| Gramática | Duas amostras no Brasil | Exemplos empilhados | Preservar material próprio de cada domínio |
| Comparador | Repete chamada genérica | Texto longo antes da prática | Encurta a introdução e mantém seleção |
| Diagnóstico | Ação pouco visível abaixo do método | Exige atravessar o catálogo | Atalho na abertura |
| Livros e autoria | Oferta inglesa ambígua, autores pouco identificados | Leitura linear | Identificar livro e autores |
| Planos | Duas opções em inglês deixam área ociosa | Cartões empilhados | Usar largura disponível, preservar valores |
| Avaliações | Convite ocupa apenas a coluna esquerda | Largura suficiente | Equilibrar bloco sem inventar prova social |
| FAQ | Boa separação por perguntas | Acordeões compactos | Preservar |
| Convite final | Destino fixo mesmo após trocar o idioma | Erro persiste após longa rolagem | Manter idioma selecionado |
| Newsletter e rodapé | Navegação agrupada | Colunas longas após o último convite | Manter fora do caminho de início |
Validação local em Chrome: 320, 360, 375, 390, 412, 768, 1024 e 1440 px nos dois domínios, sem rolagem horizontal. A 375 × 667 a ação inicial termina em y=532 com aviso de cookies abaixo. A 320 × 568 é preciso rolar. Seleção por teclado e destinos da aula conferidos nos 6 idiomas BR e 5 EN. Auditor visual do projeto em 390 e 1440 sem ocorrências. home_escolher_idioma mede cliques nas abas, sem inferir início de aula.

### 5.4 — prática antes da teoria
Piloto em dois guias públicos (in/on/at e possessivos em português brasileiro). Três escolhas contextualizadas, correção explicada e repetição oral voluntária. Preservar a leitura, a acessibilidade, os conteúdos pagos e as URLs. Avaliar em celular e desktop nos dois idiomas.

O teste em produção detectou toque perdido no HTML estático antes da montagem do React. Manter o espaço das alternativas e sinalizar o estado desabilitado até a montagem. O teste deve clicar sem espera fixa.

### 17/12/26 — Primeira conversa
Direção aprovada por Felipe. Prioridade para situação real, recuperação sem pista e retorno visual na sessão 1. Conferir áudio, progressão, telas estreitas e troca de largura.
