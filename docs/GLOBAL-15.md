# GLOBAL-15 · First reply

Abertura do dia 1 no site em inglês. A entrada fixa no fim das cinco audiotecas preserva também os links originais de cada gravação para o dia de origem. O aluno pode ouvir a primeira deixa ou ler sua tradução, responder por texto ou declarar uma tentativa em fala ou sinais. Só o primeiro diálogo tem gravações. A resposta e o áudio do exemplo ficam atrás de um botão. A gramática aparece após tentativa ou pedido explícito de modelo. As duas mudanças de situação pedem produção livre em texto ou fora da tela.

O comparador local reconhece formulações previstas, sinais de acentuação e alguns enganos específicos. Outras respostas ficam para comparação humana. Não há nota automática nem avaliação de pronúncia. A navegação é independente do progresso. A aba guarda só o índice da situação por idioma e identidade. Não restaura rascunhos, pistas ou modelos.

Eventos com consentimento em cta_clicked por montagem da situação. reply_first_attempt inclui autorrelatos. reply_with_support indica pista ou modelo antes da primeira tentativa. reply_second_attempt indica nova tentativa, inclusive após apagar a resposta. reply_model indica abertura do modelo. reply_new_context indica tentativa na terceira cena mesmo quando o aluno pulou as anteriores. Não inferir domínio dessas contagens.

## Verificação

- node --import tsx scripts/testar-global15.ts confere modelos, armadilhas, transliteração, entradas livres e diálogos.
- node scripts/qa-global15-account.mjs alterna visitante e dois identificadores simulados no componente real. Não autentica no Firebase.
- node --import tsx scripts/qa-global15.mjs usa a porta 4399 ou QA_PORT. LIVE=1 usa o domínio .com. Chromium em 320 px com MP3 bloqueado, 390 px via audioteca e 1440 px. Confere tentativa, pista corretiva, apagar, segunda resposta, autorrelato, transferência, recarga e ausência de avanço indevido.
