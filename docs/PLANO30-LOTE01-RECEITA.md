# Plano de 30 lotes — lote 01, pagamento e entrega

Estado desta revisão: implementado e testado localmente; publicação e compra externa são etapas separadas e registradas ao final da execução em `C:/site/Linvuu-review/plano-30/`.

## Alterações

- Falha ao persistir um direito pago retorna erro ao webhook, permitindo nova entrega. O instante da primeira confirmação paga é preservado em transação, mesmo com notificações distintas e fora de ordem.
- `billing_eventos/{eventId}` registra reserva durável e conclusão. A reserva de cinco minutos tem proprietário; outro Worker não confirma um processamento em andamento. Falhas liberam a reserva; interrupções permitem recuperação pela expiração. Recibos concluídos são mantidos, sem TTL automático. A coleção é exclusiva do Admin SDK e está abrangida pela negação padrão das regras existentes.
- Antes de usar a memória local, o acesso consulta o registro compartilhado. Um estorno processado por outro Worker invalida a decisão antiga. Isso acrescenta uma leitura de Firestore por verificação de acesso; o efeito de custo precisa ser acompanhado, sem afirmar economia.
- `/readyz` exige os três bindings privados e todos os preços recorrentes anunciados. Continua devolvendo apenas `{ok, checkedAt}` e `no-store`. `/healthz` continua significando apenas processo vivo. Verificação de binding não prova presença de todos os arquivos.
- O retorno inclui a sessão de Checkout. `/api/billing/confirmacao` exige login, titular correto, domínio correto, pagamento confirmado e acesso ativo. O evento consentido `purchase_verified_client` não é emitido somente por `?ok=1`; não recebe UID ou identificador da sessão. É diagnóstico do retorno, não contador financeiro único. O webhook continua responsável pela conversão financeira.
- Assinaturas e PaymentIntents novos recebem metadata de domínio/plano do servidor para permitir atribuição financeira. Preços, moedas, ofertas e permissões de produção não foram alterados.

## Verificação reutilizada e ampliada

`node --import tsx scripts/testar-homologacao-cfo.ts` executa 14 suítes existentes e novas, sem serviços externos. Inclui os seis caminhos de Checkout, os parâmetros do cupom apenas no mensal BR, assinatura de webhook, Pix pendente, reentregas, estorno, disputa, livros, áudio, sessão 9 em PT/EN e proteção entre contas/domínios.

`node scripts/testar-webhook-worker.mjs` executa o adaptador real `httpServerHandler` no workerd local: bytes UTF-8 intactos, corpo alterado rejeitado, concorrência, reentrega e falha de persistência. A fixture nunca entra no bundle de produção.

Testes adicionais: lint web/APK, segurança, navegador de compra e build/prerender. Nenhuma suíte local é denominada compra real ou entrega de webhook externo.

## Relatório financeiro somente leitura

`node --import tsx scripts/relatorio-cfo.ts --key-file <arquivo-local> --out <relatorio.md>`

Conta Linvuu validada, modo live, apenas GET, sem PII ou credenciais no relatório. Os resultados separam .com.br, .com e não atribuídos; valores em BRL e USD nunca são somados. Anual avulso não é MRR recorrente. O relatório distingue caixa de vendas, taxas e movimentação total do saldo Stripe. Ao atingir 10.000 registros em qualquer consulta, o relatório é interrompido em vez de publicar totais possivelmente incompletos.

Descontos recorrentes especiais, base histórica de churn, custos de infraestrutura/IA e projeção de LTV exigem dados próprios. Denominador zero é “não aplicável”. Documentar ausências; não extrapolar indicadores comerciais de testes.

## Condição para encerramento externo

É necessário confirmar uma compra de teste em ambiente isolado, entrega da notificação e liberação/revogação autenticada nos dois perfis. Não usar uma chave de produção para simular compra nem enviar eventos fictícios ao webhook de produção. A credencial de teste foi solicitada em arquivo local, sem exposição no chat.

Reversão: republicar a versão anterior do Worker. Os recibos são aditivos, não alteram dados de alunos nem exigem apagar registros para reverter.
