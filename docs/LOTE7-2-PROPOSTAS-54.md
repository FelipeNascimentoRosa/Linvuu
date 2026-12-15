# Lote 7.2 — 5 propostas editoriais de transferência para expandir o piloto 5.4

Data: 15/12/2026 · Priorização baseada no relatório MUSE (`14/12/2026`) e no acervo publicado em `content/gramatica-paginas/`.
**Escopo estritamente editorial:** nenhuma expansão automática foi aplicada ao código ou ao bundle das páginas de gramática.

## Regra de rejeição (qualidade pedagógica)

- Foram descartados itens em que **duas alternativas plausíveis** seriam aceitas no uso real e o código marcaria uma como erro (ex.: `very` vs. `really` com adjetivo comum graduável como *good* ou *expensive*; em vez disso, a lacuna de intensificador usa adjetivo extremo como *exhausted*, onde `very` é gramaticalmente rejeitado e `absolutely` / `really` é inequívoco).
- Nenhum exercício foi copiado de sessão paga; todas as frases vêm diretamente dos JSONs públicos dos guias.

## Matriz das 5 propostas prioritárias

| # | URL (demanda GSC 14/12/2026) | Nível | Língua de apoio | Situação | Frase do guia e lacuna | Respostas válidas (única inequívoca) | Razão de cada erro | Pista | Variação oral (transferência) | Resposta possível | Fonte do áudio (verificada em `public/audio/`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `https://linvuu.com.br/gramatica/fr/passe-compose` (64 imp., pos. 14,95) | A1–A2 | pt-BR | Contar quando chegou ao encontro em francês | «Je ___ arrivé il y a dix minutes.» *(Cheguei faz dez minutos.)* | **`suis`** | `ai`: *arriver* é verbo de movimento da lista de *être*; `est`: sujeito é *je* (1ª pessoa), não *il/elle*. | Verbos de deslocamento (*aller, venir, arriver, partir*) usam o auxiliar *être*, não *avoir*. | «E se você quiser perguntar se a pessoa já comeu?» | «Tu as déjà mangé ?» | **Parcial:** 17 verbos isolados em `public/audio/v2/fr/` e `fr/` (ex.: `parler` `1144d7fb`); frase completa **pendente em `Linvuu-Audio`**. |
| 2 | `https://linvuu.com.br/gramatica/it/pronomes-diretos-e-indiretos` (48 imp., pos. 23,38) | A1–A2 | pt-BR | Contar que telefonou para um amigo ontem | «___ ho telefonato ieri.» *(Telefonei para ele ontem.)* | **`Gli`** | `Lo`: pronome direto (o verbo *telefonare a qualcuno* pede indireto); `Le`: refere-se a «para ela», não «para ele». | *Telefonare* pede «a alguém» (*telefonare a lui*): na 3ª pessoa masculina indireta entra *gli*. | «E se fosse para telefonar para uma amiga ontem (mesma estrutura indireta)?» | «Le ho telefonato ieri.» | **Sem MP3 público** da frase em `public/audio/it/`; **pendente em `Linvuu-Audio`**. |
| 3 | `https://linvuu.com.br/gramatica/en/very-really-quite-so-such` (46 imp., pos. 6,93) | A1–A2 | pt-BR | Descrever cansaço extremo após um voo | «I’m ___ exhausted after that flight.» *(Estou absolutamente exausto depois desse voo.)* | **`absolutely`** | `very`: não combina com adjetivos extremos (*exhausted, amazing, freezing*); `such`: pede substantivo (*such a long flight*). | *Exhausted* já significa «muito cansado»; com adjetivos fortes, use *absolutely* (ou *really*). | «E se você quiser dizer que a localização do hotel era absolutamente perfeita?» | «The location was absolutely perfect.» | **Parcial:** 3 palavras isoladas em `public/audio/en/` e `v2/en/` (`small`, `tired`, `funny`); frase completa **pendente em `Linvuu-Audio`**. |
| 4 | `https://linvuu.com.br/gramatica/en/present-perfect-ever-never-already-yet` (25 imp., pos. 10,24) | A1–A2 | pt-BR | Confirmar ao colega que já enviou o contrato | «Don’t worry, I’ve ___ sent the contract to the client.» *(Não se preocupe, já enviei o contrato.)* | **`already`** | `yet`: em perguntas ou negativas no fim da frase, não no meio de afirmativa; `ever`: usado em perguntas de experiência (*Have you ever...*) ou negativas. | Em frase afirmativa, antes do particípio para indicar algo já concluído, entra *already*. | «E se você quiser perguntar se a pessoa já terminou a apresentação?» | «Have you finished the presentation yet?» | **Sem MP3 público** da frase em `public/audio/en/`; **pendente em `Linvuu-Audio`**. |
| 5 | `https://linvuu.com/gramatica/br/comparing-instructions-por-and-para` (6 imp., pos. 6,17) | A1–A2 | en | Pedir recomendação e comparar pratos no restaurante | «O peixe é ___ do que a carne hoje.» *(The fish is better than the meat today.)* | **`melhor`** | `mais bom`: em português não se usa *mais bom* para comparar; `maior`: refere-se a tamanho, não qualidade. | O comparativo de *bom* é irregular, como *good → better*: usa-se *melhor*, nunca *mais bom*. | «And if you want to say the fish is lighter and cheaper than the meat?» | «O peixe é mais leve e mais barato do que a carne.» | **Sem MP3 público** da frase em `public/audio/br/`; **pendente em `Linvuu-Audio`**. |

## Próximo passo técnico antes de ativar no código

1. **`Linvuu-Audio`:** gerar e publicar MP3s públicos das 5 frases-âncora e das 5 variações orais (total de 10 frases) antes de exibir botão de áudio nos desafios (`Lote 6` / `conteudo-pedagogia`).
2. **Pacote JS:** manter os dados de cada desafio carregados sob demanda por `slug` do guia, sem inchar o bundle das demais 120+ páginas de gramática.

## Pedido fechado de áudio para `Linvuu-Audio` (10 MP3s públicos pendentes — sem gerar/publicar ainda)

| # | Idioma | Texto exato | Papel |
| --- | --- | --- | --- |
| 1 | `fr` | `Je suis arrivé il y a dix minutes.` | Âncora (guia 1) |
| 2 | `fr` | `Tu as déjà mangé ?` | Variação (guia 1) |
| 3 | `it` | `Gli ho telefonato ieri.` | Âncora (guia 2) |
| 4 | `it` | `Le ho telefonato ieri.` | Variação (guia 2) |
| 5 | `en` | `I’m absolutely exhausted after that flight.` | Âncora (guia 3) |
| 6 | `en` | `The location was absolutely perfect.` | Variação (guia 3) |
| 7 | `en` | `Don’t worry, I’ve already sent the contract to the client.` | Âncora (guia 4) |
| 8 | `en` | `Have you finished the presentation yet?` | Variação (guia 4) |
| 9 | `br` | `O peixe é melhor do que a carne hoje.` | Âncora (guia 5) |
| 10 | `br` | `O peixe é mais leve e mais barato do que a carne.` | Variação (guia 5) |
