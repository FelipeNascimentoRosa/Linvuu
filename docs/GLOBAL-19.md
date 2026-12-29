# GLOBAL-19 · 29/12/2026

No site internacional a área do aluno fica em /assinatura para quem entrou. A navegação móvel e de desktop leva à mesma tela. O último dia aberto com conteúdo disponível é um marcador por conta neste navegador. Sem ele usamos a sugestão de continuidade existente ou o catálogo. O marcador não conclui aulas e não libera conteúdo. O status de assinatura é descartado na troca de titular. A troca também limpa a origem temporária do checkout. A recuperação aceita o caminho de estudo sem parâmetros, sem fragmentos e sem disparar compra.

## Evidências

- node scripts/qa-account19.mjs usa os componentes reais com Firebase e API simulados no navegador isolado. Fluxo de recuperação, janela cancelada, rede ruim, cadastro, alemão dia 1, reabertura, troca de perfil, resposta 401, novo login, cancelamento da exclusão e suporte.
- node --import tsx scripts/testar-global19.ts verifica isolamento, armazenamento indisponível e destinos da recuperação.
- node scripts/qa-global19.mjs testa as seis páginas públicas em 320, 390 e 1440 px e axe-core em 390 px. LIVE=1 para o domínio público. Não envia o email de exclusão. Substitui neste lote o teste legado de exclusão que pressupunha /en e dependia de @axe-core/playwright indisponível.
- Regressão de progresso, sincronização e compra simulada nos dois domínios. Sem conta real, envio de email, exclusão ou validação manual com leitor de tela.
