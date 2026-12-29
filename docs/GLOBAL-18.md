# GLOBAL-18 · 29/12/2026

A oferta internacional compara duas aulas gratuitas e o acesso completo aos cinco cursos. A referência de preços continua em src/config/planos.ts. Mensal de US$19.99 com renovação e anual de US$149.00 em uma cobrança. Aulas particulares separadas. Sem alteração de preços, regras de cobrança ou permissões.

O retorno usa sessionStorage por até duas horas na aba. Só guarda o último caminho válido de curso, dia ou gramática e horário. Não guarda respostas, tokens, identidade ou dados financeiros. O vínculo é com a aba, não com uma conta. O link de retorno não concede acesso. Se o navegador rejeitar armazenamento, o aluno ainda pode navegar manualmente. O progresso continua a cargo do mecanismo existente.

Com consentimento, observar view_pricing, select_plan, checkout_started, checkout_returned e purchase_verified_client por domínio e idioma quando conhecido. O último é diagnóstico de confirmação. Receita vem das confirmações únicas no servidor. Não somar reentregas nem atribuir venda ao clique.

## Evidência

- node --import tsx scripts/testar-global18.ts e node scripts/qa-global18.mjs. LIVE=1 verifica apenas páginas públicas e navegação até cadastro sem criar conta.
- node scripts/testar-compra-browser.mjs simula login e checkout local por teclado, retorno sem confirmação, espera e ativação nas duas interfaces.
- node --experimental-test-module-mocks --import tsx scripts/testar-receita-real.mjs e testar-compra-http.mjs. Handlers reais com dependências simuladas. Falha de pagamento, expiração, pendência, confirmação, reentrega, estorno e disputa. Regressões de contrato, webhook, eventos, analytics e acesso.
- Sem credencial de teste verificada nesta sessão. Sem compra, recusa de cartão real, estorno externo ou teste do formulário hospedado na Stripe.
