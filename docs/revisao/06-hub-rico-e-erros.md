# Hub mais rico, SEO do tripé e tabelas de erro do inglês (03/12/2026, noite)

Pedido: "SEO como Imersão, Gramática e Repetição; o resto aplique; se tiver algo crítico, refaça; a página estava pobre".

## O que mudou no `/gramatica` (.com.br)

| Item | Antes | Agora |
|---|---|---|
| Título e h1 | Gramática de idiomas explicada em português | **Imersão, gramática e repetição em 6 idiomas** |
| Descrição | Tópicos de gramática… com tabelas, exemplos e erros | Gramática de inglês, espanhol, francês, italiano, alemão e russo explicada em português: cena para imersão, regra a partir do erro e revisão espaçada. |
| Topo | Texto sem imagem | Foto do pacote (`uk-towerbridge.jpg`, 88 KB, alt vazio) atrás do texto, com degradê da cor do fundo |
| Cartões dos idiomas | Sigla numa caixa verde | Foto do pacote (640×400, 7–52 KB, `loading="lazy"`), nome, nº de guias, níveis e a saudação do pacote (Hello, Hola, Bonjour, Ciao, Hallo, Привет) |
| Seção nova | — | **Imersão, gramática e repetição**: 3 cartões, o último com link para `/revisao` |
| Seção nova | — | **Todos os guias**: os 111 guias por idioma e nível, em blocos que abrem e fecham. São 111 links internos no HTML do prerender |
| Segundo botão | "Revisar as frases de ouro" | "Experimentar duas aulas grátis", texto vindo de `oferta-publica.ts` (a regra da copy de venda continua) |

No `.com`, o hub ganhou as fotos, a saudação e a lista completa. Não ganhou o tripé, porque lá não existe baralho, e o título continua o mesmo.

## Tabelas de erro típico: o ponto crítico

| Idioma | Antes | Agora | Fonte |
|---|---|---|---|
| Inglês (28) | 8 quebradas e 20 achatadas no parágrafo | **28 íntegras**, 178 linhas Errado / Correto / Por quê | `content/livros-privado/en/cap-NN.md` |
| Alemão (26) | quebradas ou achatadas | igual | O markdown do livro tem a mesma quebra do PDF ("Errado certo por quê" num parágrafo) |
| Espanhol, francês, italiano | quebradas ou achatadas | igual | Não há livro limpo no repositório |
| Russo | já vinha do livro (#734) | igual | — |

O script `scripts/gramatica-erros-livro.mjs` só copia o texto do livro. Ele tira apenas a marcação (`~~`, `*`) e o rótulo de coluna repetido dentro da célula. No capítulo 6, o próprio livro tem uma linha fora da tabela ("in the night") e uma célula continuada na linha de baixo. O script junta as duas pelas marcas do livro.

O teste `testar:gramatica-guias` agora exige que o erro típico de cada guia de inglês seja igual ao do livro, com as 3 colunas preenchidas. Com os dados antigos, ele falha em `en/verbo-to-be-apresentacoes`.

## O que conferir

- [ ] https://linvuu.com.br/gramatica no celular: foto do topo legível, cartões com foto e saudação, tripé e lista completa.
- [ ] https://linvuu.com.br/gramatica/en/in-on-at-horas-dias-e-datas: 6 cartões de erro, o 3º é "in the night → at night".
- [ ] A saudação em russo (Привет) e as fotos são do pacote: troque em `public/idiomas/` se quiser outras.

## Ainda pendente

- Tabelas de erro de **de/es/fr/it** (68 guias): precisam do livro limpo (markdown com a tabela) ou do pacote refeito.
- LCP: a foto do topo do hub pode virar o maior elemento da página. Ela é leve (88 KB) e o hub não é a home, mas vale medir no Lighthouse.
