# Biblioteca ativa · lote 1

## Entrega
O catálogo leva a uma atividade curta na página de cada livro. No Brasil são seis idiomas. No internacional é português brasileiro com orientação em inglês. Capítulos, PDF e sumário continuam disponíveis sem concluir a atividade. Não há coleta de voz nem avaliação automática de pronúncia.

1. Ouvir e escolher em contexto com explicação após o erro.
2. Reconhecer a expressão na situação seguinte. A resposta pode ser deduzida por eliminação.
3. Montar uma frase sem alternativas, com uma pista escrita, comparar com um exemplo e relatar se precisou dele. A autoavaliação não é prova de domínio. O aluno pode tentar de novo ou abrir a primeira aula.

## Medição
Com consentimento, cada rodada registra a primeira escolha em livro_inicio_ID e a abertura do exemplo em livro_exemplo_ID pelo contador diário agregado da Linvuu. ID é o código do idioma. Uma segunda escolha após erro não soma novo início. Não enviar texto, resposta ou gravação. A contagem é de ações. A razão exemplos/inícios descreve o percurso agregado e pode cruzar dias. Não representa pessoas únicas ou retenção.

O recurso externo de análise é opcional e depende de configuração e consentimento. A lista permitida passou a reconhecer materials, books, book e book_sample. Não assumir que o pacote publicado tenha o provedor ativo. Validar o recebimento no servidor após eventual publicação. Cliques genéricos nos links seguem a política do contador já existente e não têm o mesmo denominador do treino.

## Como decidir o que mudar
Comparar os sites e idiomas separadamente. Para cada teste, registrar a versão, período, volume e incerteza. Não usar a CTR do Google como evidência de efeito de uma atividade exibida depois do clique.

| Lote | Mudança verificável | Evidência necessária |
| --- | --- | --- |
| 1 | Sete atividades com escuta e produção | Testar erro e retomada, modelo oculto, áudio, consentimento, links e acesso ao livro |
| 2 | Fazer a aula continuar o que o aluno tentou no livro | Abrir uma prática relacionada sem perder a opção de começar do zero. Medir se o aluno realiza a primeira ação da aula |
| 3 | Reapresentar a dificuldade em contexto diferente | Novo exemplo revisado por idioma. Comparar evocação antes da pista e retorno em sete dias entre alunos elegíveis |
| 4 | Fazer a oferta explicar o que vem depois da amostra | Mostrar prévia real do conteúdo seguinte, preço e condições. Medir início de checkout e pagamento confirmado separadamente |

Antes de ampliar, observar leitores reais. Pedir que encontrem um idioma, ouçam um exemplo, produzam uma frase diferente e localizem o primeiro capítulo. Anotar quando precisaram de ajuda. Se a atividade dificultar a leitura, encurtar a entrada ou oferecer acesso direto mais visível.

## Verificação
Executar node scripts/testar-biblioteca.mjs, node --import tsx scripts/testar-analytics.ts, node --import tsx scripts/testar-medicao.ts, npm run lint e npm run validar:design. O navegador usa Vite local com dois hosts simulados e intercepta tráfego externo. Uso de FOTOS opcional para capturas. A aprovação técnica não substitui a revisão linguística humana.
