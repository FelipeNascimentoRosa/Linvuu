# Lote 04 · Pronúncia e escuta

Na página brasileira de aulas de russo, #escuta-russo oferece a atividade completa e treinos de três itens. Há acesso pela página de aulas, pelo resultado do diagnóstico e pelo fechamento da oficina de cirílico. A próxima aula sugerida é a aula 2, dia 5, com os cumprimentos. A intenção é permitir experimentar o método e continuar o estudo.

São nove palavras do vocabulário e três frases das aulas gratuitas. Reprodução normal e a 0,75×. O texto pode ser consultado sem pontuar. A revisão recupera erros e leituras da rodada. O placar mede reconhecimento, não pronúncia. O gravador opcional usa memória local e descarta a gravação ao fechar ou avançar. Não há envio de voz ou avaliação automática.

## Verificação

- node --import tsx scripts/testar-escuta-ru.ts valida origens, opções e arquivos de áudio.
- Regressões em testar-cirilico.ts e testar-diagnostico-russo.ts. TypeScript e sistema visual.
- Chromium local em 320, 390 e 1440 px. Rodada completa e parcial, modo lento, leitura, revisão, gravação e reprodução com dispositivo simulado.
- MP3 indisponível com recuperação, permissão tardia, microfone recusado e encerramento das trilhas ao fechar. O gravador compartilhado invalida pedidos pendentes ao desmontar.
- A validação automatizada não certifica sotaque, aprendizagem ou a qualidade de um microfone real.
