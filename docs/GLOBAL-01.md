# GLOBAL-01 · 27/12/2026
D significa desconhecido em todas as etapas. Sem exportação de produção disponível. Os testes não alimentam a tabela.

|Origem|Português BR|Espanhol|Francês|Alemão|Russo|
|---|---|---|---|---|---|
|Viagem|D|D|D|D|D|
|Vocabulário|D|D|D|D|D|
|Escuta|D|D|D|D|D|
|Gramática|D|D|D|D|D|
|Amostra do livro|D|D|D|D|D|
|Curso|D|D|D|D|D|
|Aula|D|D|D|D|D|

## Gerar tabela com observações
Usar JSON privado fora do Git, lista de eventos PostHog com event, timestamp ISO, distinct_id e properties. Exemplo UTC após a janela completa.

    node --import tsx scripts/global01-report.ts eventos.json 2027-01-01 2027-01-08 2027-01-15

O último argumento declara cobertura exclusiva. Conferir a exportação antes de interpretar zeros. Pares ausentes ficam desconhecidos. Cada navegador consentido entra uma vez pela primeira página elegível do .com na janela. Colunas independentes nos sete dias seguintes.

- entries é o denominador. attempts e models contam interações na família e idioma iniciais onde houver esses controles. Revelar resposta não demonstra acerto.
- lessons exige sessão disponível no idioma inicial. returns exige nova visualização nesse idioma entre 24 e menos de 168 horas.
- offers e checkouts são do site inteiro. buyers requer checkout anterior ou simultâneo do mesmo plano e confirmação em USD positiva atribuída ao navegador. Não mede receita líquida, reembolsos nem compras sem atribuição.
- Recargas por até 30 minutos usam memória da aba. Recusa e troca de dispositivo limitam a observação. Retirada impede novos eventos do navegador sem desfazer atribuição já enviada no checkout.

Rodar node --import tsx scripts/testar-analytics.ts e node scripts/qa-global01.mjs com servidor local na porta 4399 ou LIVE=1 para o site. Coletor interceptado, envios externos bloqueados.
