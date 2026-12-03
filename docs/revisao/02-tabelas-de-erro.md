# Tabelas de "erro típico" no pacote

Medido em 03/12/2026 com um script sobre `content/gramatica-paginas/` (125 guias):

| Situação | Guias |
|---|---|
| Tabela íntegra (todas as linhas com Errado, Certo e Por quê em células separadas) | **0** |
| Tabela quebrada (linha inteira numa célula só) | **48** |
| Sem tabela: o erro vem só em parágrafo, às vezes com a tabela achatada dentro | **48** (en/es/fr/it/de) |
| Sem seção de erro no pacote | 22 (8 de russo, 14 do curso `br`) |

## Como a quebra aparece

Exemplo real (`en/verbo-to-be-apresentacoes`, linha 1), tudo numa célula:

> Yes, I’m. / Yes, it’s. Yes, I am. / Yes, it Nunca se contrai o verbo no fim de uma resposta curta afirmativa. is.

O "is." final pertence à coluna do meio: o extrator do PDF juntou as três colunas por linha visual. Não dá
para separar com regra sem inventar o corte. Por isso o site mostra essas linhas como lista, sem rótulos
Errado/Correto, que seriam falsos.

## Duas saídas

1. **Você refaz no pacote** (o `compilar.py` já reconstrói as Frases de ouro por geometria x/y; a mesma
   técnica serve para a tabela de 3 colunas do erro típico). Eu reimporto, e o site passa a mostrar os
   cartões Errado/Correto/Por quê sem mudar código.
2. **Eu refaço a partir de `content/livros-privado/<id>`**, como fiz com o russo no #734: texto limpo do
   livro, com teste que exige que cada frase publicada exista igual no livro.

## Lista completa

Gerada por `erros.cjs` (scratchpad da sessão). Quebradas: todas as 48 com cabeçalho "ERRADO CERTO POR QUÊ" numa célula.
Sem tabela (en/es/fr/it/de):
en: this-that, there-is, in-on-at, contaveis, present-continuous, modais, was-were, comparativos, going-to,
present-perfect, ing-ou-to, phrasal-verbs, relativos, perguntas-indiretas, zero-first-conditional,
second-third-conditional, voz-passiva, discurso-indireto, modais-deducao, formacao-de-palavras ·
es: reflexivos, comparacao-por-para · fr: genero, verbos-er, possessivos, numeros, reflexivos, passe-compose ·
it: sons, genero, numeros, modais, passato-prossimo, imperfetto · de: sons, pronomes, frase-afirmativa,
substantivos, preposicoes, determinantes, adjetivos, modais, vogal-que-muda, separaveis, weil-dass,
relativas, ordem, formacao. Alemão 12 e 20 seguem fora do site.
