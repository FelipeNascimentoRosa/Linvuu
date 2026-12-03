# Medição do fluxo: antes e depois

Medido em 02/12/2026 com `node scripts/medir-fluxo.mjs` (Playwright sobre `dist/` servido por `server.ts`, Host simulado de cada domínio, desktop 1280×800 e celular 390×844; páginas também a 360×740). Dados brutos: `medicao-fluxo-antes.json` (main `44fb23b7`) e `medicao-fluxo-depois.json` (branch `feat/site-fluxo-design`). Capturas: `capturas/antes-*.png` e `capturas/depois-*.png`.

Como ler: **clique** = clique ou toque; **rolagem** = gesto de rolar estimado para o alvo aparecer livre na tela (o aviso de cookies cobre o rodapé do celular); **segundos** = tempo de máquina em rede local, sem leitura humana (não é medida de laboratório). O alvo da jornada é o primeiro botão de áudio da Aula 1 (clique nele incluído). O aviso de cookies não foi dispensado, como o visitante novo o vê.

## 1. Jornadas até o primeiro áudio da Aula 1 (portão i: ≤ 3 cliques e ≤ 10 s)

| Jornada | Curso | Antes (cliques / rolagens, desktop · celular) | Depois |
|---|---|---|---|
| J1 botão principal do topo da home | ru no .com.br | 5 / 1 · 5 / 1 | **4** / 2 · **4** / 1 |
| J1 botão principal do topo da home | br no .com | **não chega**: o botão levava ao espanhol e a página do curso não tinha botão de começar | **3** / 2 · **3** / 2 |
| J3 cartão do catálogo na home | ru no .com.br | 3 / 6 · 3 / 10 | 3 / 4 · 3 / 6 |
| J3 cartão do catálogo na home | br no .com | 3 / 3 · 3 / 7 | 3 / 3 · 3 / 3 |
| J4 chegada direta na página do curso | ru no .com.br | 3 / 1 · 3 / 1 | 3 / 2 · 3 / 1 |
| J4 chegada direta na página do curso | br no .com | **sem botão para começar** | 4 / 2 · **3** / 1 |
| J2 link secundário do palco da home | ru / br | 4 (ru) · 4 (br) | 5 · 5 (agora é «ver o curso», de propósito; não é o caminho principal) |
| J5 áudio de demonstração da home (referência, não é a Aula 1) | ru / br | 2 · 2 | 2 · 1 (o português passou a ser a aba inicial no .com) |

Segundos (máquina, rede local): todas as jornadas ficaram entre 0,7 e 5,8 s, antes e depois; o portão de 10 s passa. Os valores de 4–6 s do .com no desktop vêm da espera de renderização dos botões de áudio, que o script agora aguarda (ver limites).

Resultado do portão (i): **passa** para o português no .com (3 cliques) e para qualquer idioma que o visitante escolha pelo cartão do catálogo (3 cliques, agora com menos rolagem). **Não passa** para o russo pelo topo da home (4: aba do idioma, botão, «Continuar», áudio). O que falta é conteúdo, não rota: o primeiro passo da Aula 1 («O plano de hoje») é só texto e o primeiro áudio está no passo 2. Se o passo 1 trouxer um botão de áudio, o russo cai para 3. Isso é do agente A (`content/**`, `src/components/aula/**`).

## 2. Telas sem ação principal na primeira tela (portão ii)

Critério do script: nenhum botão/link de ação ou campo de formulário livre (não coberto) na primeira tela, fora cabeçalho, rodapé e aviso de cookies. Legais (`/privacidade`, `/termos`) ficam de fora. É um critério mecânico; ver a nota abaixo.

| | Antes | Depois |
|---|---|---|
| .com.br, celular 360 | /curso/ru/dia/1, /curso/ru/dia/9, /gramatica/ru, /livros, /livros/ru, /sobre, /por-que-linvuu, /contato, /assinatura, /russo-online, /ex-alunos-udemy (**11**) | /curso/ru/dia/1, /gramatica/ru, /livros, /livros/ru, /contato, /assinatura, /ex-alunos-udemy (**7**) |
| .com.br, desktop | /curso/ru/dia/1, /livros, /sobre, /por-que-linvuu, /contato, /assinatura, /russo-online, /ex-alunos-udemy (**8**) | /curso/ru/dia/1, /contato, /assinatura, /ex-alunos-udemy (**4**) |
| .com, celular 360 | /cursos, /curso/br, /curso/br/dia/1, /curso/br/dia/9, /gramatica/br, /livros, /livros/br, /assinatura (**8**) | /cursos, /curso/br, /curso/br/dia/1, /gramatica/br, /livros, /livros/br, /assinatura (**7**) |
| .com, desktop | /curso/br, /curso/br/dia/1, /livros, /assinatura (**4**) | /curso/br/dia/1, /assinatura (**2**) |

Notas honestas: as telas de aula (`/dia/1`) não têm ação na primeira tela porque a primeira tela é a leitura do passo (o botão «Continuar» fica abaixo); `/contato` e `/gramatica` são páginas de uso, cuja ação é o próprio conteúdo; `/assinatura`, `/livros` e `/curso/br` no celular .com ainda ficam abaixo da dobra e do aviso de cookies (ver «O que ficou»). Telas com 3 ou mais ações competindo na primeira tela, antes e depois: `/cursos` (desktop), `/materiais-gratuitos` (desktop) e o paywall no desktop (o «Rever agora» da trilha lateral compete com «Criar conta»).

## 3. Fechamento e paywall

| | Antes | Depois |
|---|---|---|
| Paywall (sessão 9, visitante sem conta) no celular, ações visíveis sem rolar | só «Escolher →» (link de plano); o botão «Criar conta» ficava abaixo | **«Criar conta para assinar» e «Já tenho conta»** |
| Fechamento da sessão 1, celular | 0 ações na primeira tela (o botão da próxima sessão exige 2 rolagens) | .com.br: 0 (1 rolagem); .com: 3 ações, incluindo «Go to session 2». **Esta tela é de `components/aula/SessaoCiclos.tsx` (agente A); não foi alterada** |
| Fechamento, desktop | 4 ações competindo («Rever agora», «Abrir a Revisão», «Ir para a sessão 2», livro) | igual no .com; no .com.br a medição pegou a tela antes da troca (flaky, ver limites) |

## 4. Template, celular 360, contraste e links

- **(iii) Template por tipo de página:** a página do curso de português (.com) usava um molde diferente do das outras (`pagina` sem `site-curso`); agora usa o mesmo molde e o mesmo componente de botão (`CursoRetomar`). Antes/depois por inspeção, não por número.
- **(iv) Rolagem horizontal a 360 px:** 0 páginas antes e depois, nos dois domínios (19 + 15 páginas × 2 larguras).
- **(vi) Contraste (axe `color-contrast`):** 0 violações antes e depois, nas mesmas páginas. Tokens: nenhum hex novo fora de `src/tokens.css`.
- **Links internos que respondem 3xx/4xx:** 72 links distintos no .com.br e 74 no .com, **0** com redirecionamento antes e depois. O antes-medido de 404 no .com que apareceu numa versão preliminar do script era erro do script (o `fetch` do Node ignora o cabeçalho Host); corrigido.

## 5. Limites desta medição

- Segundos de máquina, rede local e Chrome sem estrangulamento; a opção `--rede=4g` existe no script mas não foi usada nesta rodada.
- O «antes» foi medido com a primeira versão do script; a diferença para o «depois» é só que o script passou a aguardar a troca de passo e o carregamento dos botões de áudio antes de decidir clicar de novo. Isso explica, no máximo, 1 clique a mais no desktop do .com (J4: 4).
- O fechamento da sessão no desktop do .com.br foi lido antes da tela mudar numa das rodadas («Concluir sessão» ainda na tela); trate esse número como não confiável. O restante do fim de sessão (celular e .com) foi lido depois da troca.
- Só as sessões 1 e 9 foram percorridas; as sessões 2 a 8 não.
- Não foi testado em aparelho real nem medido por pessoas.

## 6. O que ficou

- Russo pelo topo da home: 4 cliques (depende de áudio no passo 1 da Aula 1, agente A).
- No celular, o aviso de cookies cobre cerca de 100 px do rodapé; botões que ficam no último centímetro da tela contam como «abaixo da dobra».
- Telas `/assinatura`, `/livros`, `/livros/:id` (celular) e a chegada pela página do curso do .com no celular precisam de uma segunda rodada de design.
- Fechamento da sessão com 3–4 ações competindo (A).
- Rotas: ver `PROPOSTA-ROTAS.md`.
