# Baralho e Previsão (preview do pacote novo), 03/12/2026

Fonte: workspace `workspace-b782c981…(3).tar` e o preview `preview-chat-b782c981….space-z.ai`.
O preview é o módulo de repetição espaçada com cinco abas: Treinar, Deck, Previsão, Portar e Prompt-mestre.

## Onde cada aba foi parar

| Aba do preview | No site | Estado |
|---|---|---|
| Treinar | já existia: `/curso/<id>/frases` (FSRS, teclado, áudio, cota de 3 novas por dia) | EM PRODUÇÃO antes de hoje |
| Deck (carteira de frases) | seção **Baralho** da mesma página | IMPLEMENTADO e TESTADO |
| Previsão (14 dias + curva de esquecimento) | seção **Previsão** | IMPLEMENTADO e TESTADO |
| Portar (spec de integração) | não se aplica: o módulo já está integrado | — |
| Prompt-mestre | é documento de processo, não tela do site | — |

## O que mudou em relação ao protótipo (de propósito)

| Protótipo | Aqui | Por quê |
|---|---|---|
| Curva `exp(-t/S)` feita à mão | `forgetting_curve` do `ts-fsrs` com os parâmetros do app | É a curva do FSRS-6. O teste confere a definição: passado um intervalo igual à estabilidade, a chance de lembrar é 90% |
| `recharts` e cores em hex | SVG puro e variáveis de `tokens.css` | Sem dependência nova e sem hex fora do `tokens.css` |
| "o FSRS espalha para nunca empilhar" | removido | Afirmação que o site não mediu |
| 800 frases (5 idiomas) | 850 frases (6 idiomas, com o russo) | O baralho do site vem dos guias publicados |
| Troca de idioma em abas no topo | cada curso tem a sua página (`/curso/<id>/frases`) | Mantém o endereço por idioma |
| Botão "Avançar mais 1 dia" (relógio simulado) | não portado | É ferramenta de demonstração; mexer no relógio do aluno não cabe no site |

## Conferir à mão

- [ ] `/curso/en/frases`: três botões (Treinar, Baralho, Previsão); em Baralho, buscar `voce` acha frases com "você".
- [ ] Depois de treinar 3 frases, Previsão mostra barras nos dias certos e a curva descendo abaixo da linha de meta de 90%.
- [ ] Celular: a tabela rola dentro da caixa; as colunas Estado e Dificuldade somem quando falta espaço.

## Não medido

- Se alunos usam a aba Baralho ou a Previsão (sem evento de uso nelas).
- O ganho de retenção: a curva é uma previsão do modelo, não medida no aluno.
