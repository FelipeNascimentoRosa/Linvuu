# Lote 03 — Entrega de aulas e gramática
Objetivo de conversão da aula gratuita em assinatura. Reduzir operações de leitura por aula e manter a autorização antes do acesso ao conteúdo pago. Escopo em server/billing.ts, server/cf-fs.ts e scripts/testar-infra-aulas.mjs. Nenhuma alteração nos recursos da Cloudflare, nas URLs ou na cobrança.

## Entrega e medição
Na base 0b847eb4 e na alteração do lote, exercitamos os mesmos oito pedidos HTTP com Express e CONTENT_BUCKET simulado. Contagem de chamadas HEAD e GET, com cache inicialmente vazio.

| Pedido | Antes | Depois |
| --- | ---: | ---: |
| Aula de inglês no Brasil | 2 | 1 |
| Repetição imediata | 0 | 0 |
| Aula de francês em inglês | 2 | 1 |
| Aula de português em inglês | 3 | 1 |
| Gramática traduzida | 2 | 1 |
| Aula paga sem login | 1 | 0 |
| Tradução inexistente | 1 | 0 |
| Curso em domínio incompatível | 0 | 0 |
| Total | 11 | 4 |

Redução de 63,6% nesta amostra. Sem extrapolação para fatura, volume real ou latência. O teste adicional de italiano indisponível mantém 404. A autorização continua por pedido. O índice só contém nomes, sem JSON das aulas. O cache por instância limita textos a 8 MiB estimados em UTF-16 e 256 entradas, com expiração de 15 minutos para conteúdo e 30 segundos para ausência. Pode haver novas leituras após expiração ou descarte.

## Operação
Ao adicionar, remover ou traduzir aulas, sincronizar os objetos antes da publicação e regenerar o índice com node scripts/preparar-cf.mjs antes de empacotar o Worker. Publicar só no R2 não atualiza o índice. Validar com node --import tsx scripts/testar-infra-aulas.mjs. A rotina de revisão web usa os mesmos comandos. Para desfazer, restaurar o pacote anterior do Worker. Sem migração de dados.

Validação local aprovada em dez verificações, incluindo isolamento, regressão de compra, livros, áudio, segurança e TypeScript. A aplicação em produção e a medição de consumo após publicação são etapas separadas.
