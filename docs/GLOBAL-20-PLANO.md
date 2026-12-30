# Linvuu · A mesma turma em lugares diferentes
29/12/2026 · Plano de produto e critérios de avanço

Um aluno abre uma página, encontra uma pessoa com quem falar e tem uma frase para construir. A resposta muda a conversa. O aluno entende o que aprendeu e o que ganha continuando o curso. Esta é a unidade de expansão.

## Ordem de execução

1. GLOBAL-20.1. Preservar origem, idioma, aula e sessão em 25 percursos de gramática e 51 de viagem. Testar a volta em cada um. Trocar de alemão para russo deve substituir o contexto anterior. Uma indicação local jamais concede acesso.
2. GLOBAL-20.2. Cinco aberturas internacionais com uma cena imediatamente praticável. O primeiro botão estava a 1.998, 1.593, 1.822, 1.393 e 1.686 px em BR, ES, FR, DE e RU a 390 × 844. Medir de novo. Preservar a retomada do aluno e a experiência brasileira.
3. Expandir primeiro para a segunda cena de cada curso. Só depois aplicar às viagens, escuta, guias e home. Cada conjunto exige revisão idiomática por falante competente, captura móvel, retorno funcional e comparação com a versão anterior. Adaptar ao português em etapa própria.

## Como produzir sem redesenhar cada página

| Frente | Escolha e alternativa avaliada | Regra de produção |
|---|---|---|
| Tipo | Literata para fala e Source Sans 3 para ações. Newsreader na assinatura. [Fontsource](https://github.com/fontsource/fontsource) para conferir subconjuntos | Reutilizar fontes locais. Fala 560/1,45, títulos 640/1,22, instruções 400/1,55, ações 680/1,2. Validar também Ё, й, ß, œ, ã e acentos de tonicidade. |
| Interface | Variáveis CSS locais, adiar [Style Dictionary](https://github.com/amzn/style-dictionary) até haver consumidores com formatos distintos | Verde profundo ancora a fala, papel marfim dá contraste, menta sinaliza ação e açafrão conduz ao objeto da história. Hipóteses visuais. Sempre combinar cor, texto e forma. |
| Arte | Estudar a composição do [DiceBear](https://github.com/dicebear/dicebear) e criar traços próprios. [flag-icons](https://github.com/lipis/flag-icons) só com país definido e licença preservada | Personagem + expressão + objeto com mão + lugar + luz. Manter a identidade do personagem quando muda o país. Bandeiras situam cidades. Espanhol não pertence a um único país. Ícones com função têm verbo visível. |
| Acesso | [axe-core](https://github.com/dequelabs/axe-core) mais inspeção manual | Teclado até a resposta e a volta, foco visível, alvos de 44 px, áudio opcional com texto, contraste 4,5 para texto comum, zoom, tema escuro, movimento reduzido e cores forçadas. |
| Escala | SVG local com gerador reproduzível. Avaliar [SVGO](https://github.com/svg/svgo) para paths complexos, [Sharp](https://github.com/lovell/sharp) para fotos. Dispensar [ThumbHash](https://github.com/evanw/thumbhash) para desenhos pequenos | Uma entrada por cena com idioma, lugar, personagem, intenção, frase, pista, resposta, curso e origem da arte. Exportar só a cena exibida. Sem biblioteca gráfica no cliente. |

## Contrato editorial e busca

Cada cena deve responder a uma dúvida real de um falante de inglês. A segunda tentativa precisa alterar sentido, interlocutor ou intenção. Um erro pede pista específica. Um acerto por reconhecimento não demonstra fluência. Na revisão, pedir uma resposta sem opções. Evitar inventar voz humana, avaliação de pronúncia ou progresso.

Seguir [Google Imagens](https://developers.google.com/search/docs/appearance/google-images). Imagem contextual em img com dimensões, endereço estável, arquivo descritivo, legenda próxima em HTML e alt que transmita informação exclusiva sem entregar a resposta. Alt vazio se repetir o diálogo. Sem frases desenhadas, duplicação por palavra-chave ou carregamento tardio da imagem principal. Verificar resposta HTTP, tamanho transferido e presença no HTML inicial.

## Decisão de escala

Por idioma, comparar 28 dias antes e depois com dispositivo e origem equivalentes. Medir visitantes elegíveis → primeira tentativa → início de aula → oferta contextual → compra confirmada. Acompanhar também retorno à segunda sessão em sete dias. Usar eventos consentidos e agregados, sem respostas livres. Separar pagamento confirmado de clique e visita de impressão. Registrar numerador e denominador. Sem volume suficiente, observar cinco iniciantes, um por idioma, pedindo que respondam e encontrem a próxima aula sem ajuda. Registrar onde hesitam. Não atribuir causalidade a uma comparação temporal.

Bloquear expansão se houver destino errado, nova barreira de teclado, imagem empurrando a prática para fora da tela, regressão de orçamento ou perda de retomada. Reverter interface e arte independentemente do reparo comercial. A aprovação do piloto não autoriza implantação automática no restante do produto.
