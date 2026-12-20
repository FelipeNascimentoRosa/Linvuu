# Lote 02 · Do livro à aula
Escopo em src/components/EntradaLivro.tsx, src/components/PonteLivro.tsx, src/pages/Dia.tsx, src/livros.css, src/config/ctas.ts e scripts/testar-biblioteca.mjs. A primeira prática acompanha a autoavaliação feita no livro. Sem alterar URLs, contas, pagamento ou progresso.

## Decisão pedagógica
Quem indicou que precisou do exemplo recupera o trecho com pista. Quem indicou que conseguiu falar recebe uma variação e pode abrir uma pista. Ambos podem pular. A primeira tentativa incorreta explica a escolha sem bloquear o avanço. O acerto libera a continuação normal e não concede nenhum crédito de progresso.

O estado de navegação da SPA contém somente código de idioma e modo. A prática depende de navegação PUSH, do mesmo idioma e domínio e da sessão 1. Abrir diretamente, recarregar ou voltar pelo histórico não reaplica a atividade. Nenhum dado novo na conta, localStorage ou na URL. O componente de aula normal monta apenas após avançar ou pular. A retomada da própria aula continua sob responsabilidade do fluxo existente.

## Verificação
Node scripts/testar-biblioteca.mjs em 390 px para apoio, 1440 px para variação e 320 px para pular. Sete cursos, dois domínios simulados. Contadores com consentimento são ponte_tentativa, ponte_continuar e ponte_pular. São ações agregadas e não um indicador de fluência. O conteúdo novo é uma proposta editorial sem revisão linguística humana independente.

### Primeiro toque durante a abertura
Na validação em produção o primeiro toque rápido podia coincidir com a limpeza de áudio durante a inicialização da conta. Escopo da correção em src/components/EntradaLivro.tsx e scripts/testar-biblioteca.mjs. Isolar a reprodução pública, conservar o cancelamento por navegação e por troca de botão. Não alterar a revogação de mídia privada.
