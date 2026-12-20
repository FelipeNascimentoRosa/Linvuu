# Lote 03 · Alfabetização para brasileiros

O percurso abre no guia de alfabeto russo já existente. A página de aulas ao vivo e a revisão de alfabeto do diagnóstico dão acesso direto ao jogo. A meta é levar o aluno da primeira leitura à aula 1 e à escolha de um próximo tema.

O guia contém as 33 letras. O jogo trabalha uma seleção de contrastes, os cinco pares de escrita e três placas. И e Ы são letras vocálicas. Й é consoante. A oposição duro e suave diz respeito à consoante. As gravações são palavras do vocabulário público, não pares mínimos controlados. A pontuação mede escolhas feitas na rodada, sem inferir pronúncia ou domínio das 33 letras.

Respostas incorretas ou com pista entram na revisão. Em caso de falha do MP3, o aluno pode tentar outra vez ou revelar a palavra. A fila só existe durante a visita. O teste final que já havia no guia mantém seu registro separado.

## Verificação

- node --import tsx scripts/testar-cirilico.ts
- node --import tsx scripts/testar-alfabeto.ts
- npm run lint e npm run validar:design
- Chromium local em 320, 390 e 1440 px. Em 390 px, 22 eventos de reprodução nos desafios e 13 nos contrastes. Em 320 px, um erro e uma pista geraram uma revisão de duas palavras. Falha simulada de MP3, acesso pela escrita e recuperação na questão seguinte.
- A reprodução técnica não substitui escuta pedagógica das gravações por professor ou observação com alunos.
