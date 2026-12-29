# GLOBAL-16 · Retomar uma resposta

Após tentar no dia 1, a pessoa escolhe guardar uma autoavaliação. Se já abriu pista ou exemplo antes de responder, oferecemos a marca assistida. O cartão em /curso/{br,es,fr,de,ru} guarda a última cena avaliada por perfil e idioma no navegador. Mostra um exemplo editorial, nunca a resposta escrita. Visitantes do mesmo perfil de navegador compartilham o registro anônimo. Não há sincronização entre dispositivos. A correção preserva a data original. Sem armazenamento a prática continua, sem persistência.

Sugestão experimental de 24 ou 72 horas decorridas. Duas tarefas alternadas de transferência por idioma, sem gravação. Uma tentativa pode ser interrompida sem apagar o registro anterior. A agenda revisaoWeb e o progresso da conta permanecem independentes. A tela não comprova aprendizagem.

## Medição

Eventos cta_clicked com consentimento. reply_review_start abre a proposta. reply_review_solo e reply_review_help registram a avaliação inicial de cada nova frase, sem revisão retroativa após correção. Proporção independente por tentativa avaliada = solo / (solo + help). Inclui repetições e autorrelato. A origem funcional é o cartão no curso, com page lesson por pertencer à prática do dia 1.

Para análise offline, node scripts/global16-cohort.mjs arquivo.json corteEmMs. Entrada é uma lista sem identificadores, um registro por aluno e curso com first (primeira reply_first_attempt observada em ms UTC) e reviews (lista de at em ms UTC e rating solo ou help). Usar apenas históricos consentidos, deduplicados e completos até o corte. Sem vínculo longitudinal válido não estimar retenção. D1 conta quem avaliou nova frase entre 24 e 48 horas, D7 entre 168 e 192 horas, fim exclusivo. Excluir janelas incompletas. Sem denominador retornar null. Não equivale a retorno geral ao site.

## Testes

- node --import tsx scripts/testar-global16.mjs para dois armazenamentos simulados, perfis, mudança de horário e coortes sintéticas.
- node --import tsx scripts/qa-global16.mjs para Chromium local ou LIVE=1. Cinco idiomas em 390, russo e francês em 320 e 1440, interrupção, correção, segunda cena, 30 dias e bloqueio local.
- node scripts/qa-global15-account.mjs para regressão da abertura.
