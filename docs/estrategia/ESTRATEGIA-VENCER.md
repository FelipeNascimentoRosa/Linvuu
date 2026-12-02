# Estratégia: ser a aula grátis que o aluno decide pagar

Escrito em 02/12/2026 para mim mesmo e para os dois agentes de execução. Regra de honestidade: cada afirmação diz se foi **verificada** (vi na página pública, hoje) ou é **hipótese**. Ninguém promete «impecável» nem «vencemos»: prometemos método, medição e iteração até os números melhorarem.

## 1. Teste lado a lado (o que foi possível)
Limites: só superfícies públicas, sem criar conta e sem pagar. Não vi lição interna paga de nenhum concorrente, não vi preços atuais (mudam por região) e não testei a qualidade do conteúdo deles.

| | Duolingo | Babbel | Busuu | Pimsleur | **Linvuu hoje** |
|---|---|---|---|---|---|
| Promessa (verificado) | «grátis. divertido. eficaz.», lições curtinhas, pontos, níveis, mascote | «começar a falar em três semanas», 25 mi de assinaturas, 200 especialistas, reconhecimento de voz | «vida real», 120 mi de usuários, feedback da comunidade, A1–C1 | «30 minutos por dia», sem livro, sem gramática, áudio com resposta, uso no carro | aula em etapas, gramática comparada com a sua língua, áudio em cada frase |
| Antes da 1ª lição (verificado no Duolingo) | seletor de idioma + 4 telas (saudação do mascote, «vamos começar a festa», pesquisa «como soube do Duolingo?») antes de qualquer exercício | hipótese: questionário de objetivo | hipótese: questionário de nível | hipótese: compra antes do áudio | **a medir (agente B)**: do clique na home ao primeiro áudio |
| Gamificação | central | leve (hipótese) | sequência de dias | desafios diários | **nenhuma, de propósito** |
| Gramática | quase invisível | «dicas de gramática» | lições de gramática | recusa gramática | **explicada, comparada com a língua materna** |
| Fala | microfone/exercícios | reconhecimento de voz | feedback humano | «Voice Coach» | autoavaliação com resposta-modelo (sem reconhecimento) |
| Revisão | por sequência | revisão de conteúdo | repetição espaçada (hipótese) | flash cards, Speed Round | **FSRS em tudo o que foi praticado, com data da próxima volta** |
| Áudio | sim | sim | pessoas reais | é o produto | **100% dos botões da sessão 1 com MP3; 12 cursos** |

## 2. Onde dá para ganhar (e onde não)
**Não disputamos:** escala, gamificação, comunidade, marca. Perderíamos.
**Disputamos o adulto que quer entender por que a frase é assim e lembrar dela daqui a uma semana.** Nossas cartas reais, hoje: contraste com a língua materna em cada passo; FSRS completo; áudio em cada frase; acessibilidade comprovada; sem infantilização; 12 cursos em dois mercados.
**Onde perdemos hoje (honesto):** fala (nem reconhecimento de voz nem modo mãos-livres, que é o trunfo do Pimsleur); exercícios quase só de reconhecimento e sem ligação com o passo; feedback de uma linha; Aula 2 ainda com 20 de 36 sessões reprovadas na régua; sem número de aluno real; navegação do site «mal organizada» segundo o Felipe.

## 3. Tese
«Em 30 minutos você ouve, entende o porquê, pratica de verdade e sai sabendo quando vai rever.» Cada decisão abaixo serve a essa frase; o que não serve, não entra.

## 4. Portões de «melhor» (medidos, nada de opinião)
Conteúdo (Aulas 1–2 = dias 1–8, 12 cursos): os portões A–G de `PROMPT-aulas-1-e-2.md`. Resumo: auditor com 0 reprovações; ≥ 2 exercícios ligados a cada passo; ≥ 40% de produção; vocabulário 8–15 sem cortar nada (divide em 1.1/1.2); feedback em duas camadas; a11y verde; nenhum passo > 750 caracteres; eventos de medição.
Fluxo/design: (i) cliques da home até o primeiro áudio ≤ 3 e ≤ 10 s; (ii) nenhuma tela sem uma ação principal clara; (iii) mesmo template por tipo de página; (iv) mobile 360 px sem rolagem horizontal; (v) a11y e visual verdes; (vi) contraste e tokens só de `tokens.css`.
Comparação: a tabela da seção 1 é refeita ao final de cada rodada, só com o que foi verificado.

## 5. Dois agentes, duas pistas (sem se pisar)
**Agente A — escrita/conteúdo** (worktree `C:\Users\felip\Linvuu-wt-aula12`, branch `feat/aulas-1-2-comprar`)
- Dono de: `content/idiomas/**`, `scripts/compor-aulas.mjs` (novo), `scripts/auditar-pedagogia-aulas.ts`, `src/lib/aula/**`, testes de conteúdo.
- Tarefa 1 (bloqueante): script `compor-aulas.mjs` com `--separar` e teste de ida e volta byte a byte nas aulas 1–2 de todos os cursos. Sem isso, não edita conteúdo.
- Depois: `ru` (dias 1–8), um PR por curso, ordem do prompt. Campo opcional `passo` ligando exercício ao passo; produção ≥ 40%; feedback em duas camadas; vocabulário excedente vai para a parte 1.2, nada é cortado.
- Entrega: PR Draft por curso com tabela Antes × Agora do auditor e a lista «precisa de falante nativo».
**Agente B — rotas e design** (worktree `C:\Users\felip\Linvuu-wt-siteux`, branch `feat/site-fluxo-design`)
- Dono de: `src/pages/**`, `src/components/**` (exceto `components/aula/**` e `Sessao.tsx`), CSS Modules, `src/config/ctas.ts` (CTAs novos entram na lista fechada).
- Tarefa 1: medir o fluxo atual (Playwright, desktop e 390 px, os dois domínios): cliques e segundos da home até o primeiro áudio da Aula 1; telas sem ação principal; links que levam a 301. Guardar a medição em `docs/estrategia/MEDICAO-FLUXO.md`.
- Depois: reorganizar o **caminho** (home → curso → Aula 1 → fechamento → Aula 2 → paywall) para cumprir os portões (i)–(vi). «Rotas» aqui = fluxo e navegação.
- **PROIBIDO sem ordem do Felipe (TRAVA ATIVA do Search Console):** criar, renomear ou remover URL; mexer em redirects, `vercel.json`, `robots*.txt`, `sitemap*.xml`, DNS. Se a melhoria exigir mudar URL, o agente descreve a proposta em `docs/estrategia/PROPOSTA-ROTAS.md` e para.
- Entrega: PR Draft com antes/depois da medição, capturas desktop e celular, e `testar:a11y`, `validar:design`, visual verdes.
**Regras comuns:** CLAUDE.md e `.claude/rules/*`; preços só de `planos.ts`; domínios (`/livros/br` só no .com); sem mascote; sem tradução PT→EN; `feat/precos-ab` intacta; nada de merge sem ordem; relatório com a saída real dos comandos.

## 6. Ciclo até ficar melhor
1. Medir (baseline). 2. Mudar uma coisa por vez, na pista certa. 3. Re-medir com o mesmo comando. 4. Atualizar a tabela da seção 1 só com fatos. 5. Parar quando todos os portões da seção 4 estiverem verdes **e** o Felipe testar no celular. Depois disso, a única prova que falta é tráfego real: conclusão de sessão, retorno no dia 1 e dia 7 (FSRS) e conversão no paywall do dia 9.

## 7. Riscos conhecidos
- Conteúdo novo sem revisão de falante nativo pode ter erro; fica marcado no PR.
- Reconhecimento de voz de verdade (Web Speech API) varia por navegador e idioma; entra só como experimento medido, nunca como promessa.
- Aula 2 e dias 6–8 estão no mesmo escopo; o Lote 2 (aulas 3+) continua pausado.
