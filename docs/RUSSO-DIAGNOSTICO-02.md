# Diagnóstico de russo para brasileiros

Em /russo-online, o link abaixo do WhatsApp leva à atividade. Objetivo comercial: permitir que o visitante conheça a didática e peça horários com uma dificuldade específica, por iniciativa própria. Nenhuma resposta é armazenada ou enviada ao servidor. O link externo inclui o tema recomendado na mensagem editável.

## Sequência definida por Felipe

- A1, 9 itens. Alfabeto, gênero, adjetivos e seis casos no singular.
- A2, 10 itens. Os mesmos seis casos no plural e contraste entre идти, ходить, ехать e ездить.
- B1, 7 itens. Preposições, reflexivos, vocabulário e montagem guiada de frases.

A sequência é interna. O teste oferece feedback imediato e não mede proficiência oficial, fala espontânea ou compreensão oral. Abaixo de dois terços de acertos num bloco encerrado, a interface sugere uma pausa opcional. É uma hipótese didática ainda sem calibração estatística. A recomendação prioriza fundamentos, depois uma lacuna no mesmo caso em ambos os números e por fim o primeiro tema pendente. Questões puladas ficam identificadas. Itens futuros ficam fora do cálculo.

## Regressão

Executar node --import tsx scripts/testar-diagnostico-russo.ts, npm run lint, npm run validar:design e npm run build. Verificar pelo navegador em 320, 390 e 1440 px. Testar resultado parcial e retomada, sequência sem erros, questões puladas, reinício, consulta ao guia e ausência do bloco no inglês. Não enviar mensagens de teste.

Próximo passo pedagógico: verificar com alunos reais quais explicações permitem produzir uma frase diferente no dia seguinte. Manter o recorte brasileiro até haver conteúdo e atendimento equivalentes em outra língua.
