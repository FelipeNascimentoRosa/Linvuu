# Biblioteca ativa
Experimento no Brasil. Trocar descrições repetidas por perguntas, abrir o livro do idioma com escuta e prática, preservar alfabeto, leitura e PDF. Escopo em src/pages/Livros.tsx, src/pages/MateriaisGratuitos.tsx, src/components/EntradaLivro.tsx, src/livros.css, src/config/ctas.ts e scripts/testar-biblioteca.mjs.
## Hipótese e limites
O aluno pode experimentar uma situação no livro antes da leitura. Medir a proporção de sessões consentidas que chegam ao capítulo 1 ou iniciam a aula, segmentando por idioma e entrada. Cliques de repetição não são alunos distintos. O primeiro acerto encerra o passo 1 e a conclusão encerra o passo 2, inclusive com ajuda. Comparar com uma linha de base antes de ampliar. Não atribuir mudanças no CTR da busca à interação dentro do livro.

## Evidência local
Playwright em 320, 390 e 1440 px, seis livros, 12 MP3 distintos por largura. Confere retorno após erro, progresso, repetição, navegação pelo material e ausência de rolagem horizontal no livro. Reproduzir com node scripts/testar-biblioteca.mjs. Sem alteração no acervo pago, buckets ou domínio internacional. Revisão linguística humana e observação de estudantes pendentes.
