# PROMPT para mim mesmo — Aulas 1 e 2 que eu compraria

Escopo: dias 1–8 (Aula 1 = sessões 1–4, Aula 2 = sessões 5–8; as duas aulas grátis) nos 12 cursos servidos (`br`, `de`, `en`, `es`, `fr`, `it`, `ru` e `de/en`, `es/en`, `fr/en`, `it/en`, `ru/en`). Meta: um aluno que só vê essas 8 sessões entende, pratica, lembra e quer assinar. Site funcionando é a regra: nada de mock, nada de quebrar schema, trava, APK ou domínio.

## 0. Regras que não mudam
- CLAUDE.md manda: branch + PR, nunca na `main`, merge só com ordem do Felipe; `feat/precos-ab` intacta; fila de 3 PRs + 3 rascunhos.
- `dia-*.json` é derivado: editar `aulas/aula-NNN.json` (+ mapa i18n em `de`/`es`); `fr/en`, `it/en`, `ru/en` e `br` o dia servido é a fonte. `node scripts/aulas.mjs <curso>` tem de reproduzir sem diff.
- Lei do .com: pedagogia em inglês nasce em inglês. Nunca traduzir. Só o inventário da língua-alvo (frases, hashes de MP3) é compartilhado.
- Arquivos em inglês têm trava sha256: `travas-en.mjs --atualizar` só com ordem explícita e dito no PR.
- Sem MP3 mapeado, sem botão de áudio. Não inventar palavra fora da lição.
- O CI não valida verdade linguística: todo conteúdo novo sai marcado para revisão de falante nativo no PR.
- Status honesto: implementado → testado → mergeado → deploy → produção.

## 1. Baseline (antes de mexer)
Rodar e guardar a saída: `auditar-pedagogia-aulas.ts --dias=1-8`, `testar:aula-ciclos`, `testar:aula-ciclos:e2e`, `testar:a11y`. Estado conhecido: dias 1–5 com 0 reprovações; dias 6–8 reprovam 20 de 36 (resposta-modelo ausente, < 10 exercícios, mais teoria que prática; `it/en` d6–d7 com 6–7 exercícios; `de` d6–d7 com 9).

## 2. Definição de «eu compraria» (portões objetivos)
A. Auditor: 0 reprovações e ≤ 1 alerta por sessão nos dias 1–8.
B. Cada passo de teoria tem ≥ 2 exercícios **ligados a ele** (campo opcional `passo`); ≥ 40% dos exercícios da aula pedem produção (montar, completar de memória, ditado, fala autoavaliada), no máximo 60% só reconhecimento.
C. Vocabulário 8–15 por sessão, todos com tradução e MP3. Excesso (hoje `ru` d2 = 24, d6 = 27) é dividido, não cortado.
D. Feedback em duas camadas: primeiro uma dica curta, depois a explicação; o item errado volta no mesmo ciclo.
E. Acessibilidade das 8 sessões × 2 domínios × desktop/celular: `testar:a11y` e `testar:aula-ciclos:e2e` verdes, foco no título da etapa, `lang` em todo trecho estrangeiro, alvos ≥ 44 px, tudo por teclado.
F. Clareza: nenhum passo > 750 caracteres, frase média ≤ 22 palavras (medir com textlint + regra própria), contraste com a língua materna preservado.
G. Medição: eventos de início/fim de etapa e de acerto por exercício (com o consentimento que já existe), para, depois do tráfego real, medir conclusão e retenção D1/D7 com o FSRS que agora registra tudo.

## 3. Estrutura 1.1, 1.2… (dividir e unir)
Cada sessão vira partes pequenas e revisáveis, sem mudar o schema servido:
`content/idiomas/<curso>/aulas/partes/aula-001/1.1-escuta.json`, `1.2-teoria-e-pratica.json`, `1.3-producao.json`, `1.4-fechamento.json` (nomes por sessão: 1.x = sessão 1 … 2.x = sessão 5).
- `scripts/compor-aulas.mjs <curso>` junta as partes em `aulas/aula-NNN.json`; `--separar` faz o caminho inverso a partir do JSON atual.
- Teste de ida e volta: `compor(separar(x)) === x` byte a byte para todas as aulas 1–2, antes de qualquer edição de conteúdo. Se não fechar, não prossigo.
- O campo novo `passo` (índice do passo que o exercício treina) é opcional: players antigos e o APK o ignoram. O player em ciclos usa `passo` quando existe e cai no fatiamento atual quando não.

## 4. Execução (um PR por curso, nesta ordem: ru, en, br, es, de, fr, it)
1. Rodar `node scripts/ficha-alvo.mjs <curso> <aula>` (inventário e hashes).
2. Separar em partes; revisar cada passo com a skill `linvuu-pedagogia-qa` e o checklist de erros já vistos (`docs/linvuu-10-de-10/02-pedagogia-qa.md` §4).
3. Reescrever só o que reprova um portão; manter frase-alvo idêntica (hash do MP3).
4. Escrever exercícios ligados ao passo, com produção e dica em duas camadas; nunca fora do vocabulário da lição.
5. Compor, rodar `aulas.mjs`, o auditor e os testes; abrir PR Draft com tabela Antes × Agora e a lista «precisa de falante nativo».

## 5. Ferramentas (só licença MIT/Apache/BSD/MPL-2.0; nada pago)
Skills locais: `linvuu-pedagogia-qa`, `linvuu-acessibilidade`, `linvuu-ui-anti-ia`, `accessibility`, `web-quality-audit`, `verification-before-completion`, `differential-review`. Públicos: `dequelabs/axe-core` (a11y), `microsoft/playwright` (percurso), `GoogleChrome/lighthouse`, `open-spaced-repetition/ts-fsrs` (já em uso), `textlint/textlint` (clareza das explicações). LibreLingo é AGPL: só ler conceitos.

## 6. Validação de cada PR
`npm run lint` · `validar:design` · `build:website` · `build:apk` · `testar:plataformas` · `testar:a11y` · `testar:revisao` · `testar:aula-ciclos` · `testar:aula-ciclos:e2e` · `conteudo --check` · `travas-en` · `auditar-pedagogia --espelho` · auditor dias 1–8 com `--falhar`. Reportar a saída real; o que não rodou, dizer.

## 7. Fora do escopo até ordem do Felipe
Aulas 3 em diante (o Lote 2 das ~2.950 aulas continua pausado), preços/A-B, billing, rotas, SEO, robots, DNS.
