# Mapa vivo de rotas, sitemaps e domínios

Referenciado em [`CLAUDE.md`](../CLAUDE.md). A **matriz** (as duas tabelas entre os marcadores) é gerada por
`scripts/auditar-rotas-dominios.mjs` a partir dos sitemaps que o servidor realmente entrega; o texto em volta é regra.
Se a matriz divergir dos sitemaps, o CI falha. Para atualizar: `npm run audit:rotas-dominios -- --atualizar-mapa` e commitar.

## Os dois sites

| | linvuu.com.br | linvuu.com |
|---|---|---|
| Perfil / idioma da interface | `br` · pt-BR | `global` · en |
| Moeda | reais (BRL) | dólares (USD) |
| Quem é o aluno | fala português | fala inglês |
| Sitemap | `/sitemap.xml` (arquivo `content/sitemaps/br.xml`) | `/sitemap.xml` (arquivo `content/sitemaps/com.xml`) |

Um único serviço atende os dois; o que separa é o cabeçalho **Host**, em tempo de execução (`server/dominio.ts`).
Sitemaps e llms.txt nascem de `scripts/seo.mjs`, das mesmas listas de `src/lib/metaRota.ts`.

## Como ler a matriz

- **Exclusivas de um domínio:** `—` em uma das colunas. Ex.: `/livros`, `/ex-alunos-udemy` e `/materiais-gratuitos` só no .com.br (conteúdo em português).
- **Paridade hreflang:** onde a página existe nos dois, o HTML e o sitemap declaram `pt-BR` ↔ `en` e `x-default` (o `x-default` é o inglês quando ele está no cluster). Cada alternado precisa responder 200 no outro domínio e **devolver o link de volta**.
- **Canonical:** sempre a própria URL, no próprio domínio.
- `/es/...` e `/en/...` não existem como interface: só redirecionam (301). Nunca entram em sitemap nem hreflang.

## O que impede indexação prematura

1. **`explicacaoCompleta` (`metaRota.ts`):** o hub `/curso/<id>` só é indexável, e só entra no sitemap, num idioma em que **todas** as sessões do curso estão explicadas nele. Curso parcial não ganha página indexável nem hreflang. É intencional.
2. **Sessões `/curso/<id>/dia/N` são `noindex`** (decisão de 11/11/2026), **exceto a sessão 1** de curso completo no idioma da página; desde 18/11 o código exige `explicacaoCompleta` também na sessão 1.
3. **Gramática** só existe no sitemap onde o arquivo dela existe naquele idioma (`content/gramatica/<id>.json` / `<id>.en.json`).
4. **Italiano no .com:** só as aulas 1 a 17 (sessões 1–68) estão em inglês; as outras 45 estão em preparação (`docs/linvuu-10-de-10/06-operacao-pendencias.md`). Por isso `/curso/it` não está no sitemap do .com.
5. `/excluir-conta` e rotas de conta são `noindex, nofollow`.

## Idiomas: publicados × em preparação

Fonte da verdade: a tabela de cobertura abaixo (contagem de arquivos em `content/idiomas/`). Em preparação = qualquer curso com explicação menor que o total no idioma do domínio; o plano e o texto-fonte pendente ficam em `docs/linvuu-10-de-10/06-operacao-pendencias.md`.

## Matriz (gerada)

<!-- MATRIZ:INICIO (gerada por scripts/auditar-rotas-dominios.mjs; nao edite a mao) -->

### Rotas nos sitemaps

| Rota | .com.br (pt-BR) | .com (en) | hreflang declarado |
|---|---|---|---|
| `/` | sim | sim | en ↔ pt-BR |
| `/assinatura` | sim | sim | en ↔ pt-BR |
| `/contato` | sim | sim | en ↔ pt-BR |
| `/curso/br` | — | sim | — |
| `/curso/br/dia/1` | — | sim | — |
| `/curso/de` | sim | sim | en ↔ pt-BR |
| `/curso/de/dia/1` | sim | sim | en ↔ pt-BR |
| `/curso/en` | sim | — | — |
| `/curso/en/dia/1` | sim | — | — |
| `/curso/es` | sim | sim | en ↔ pt-BR |
| `/curso/es/dia/1` | sim | sim | en ↔ pt-BR |
| `/curso/fr` | sim | sim | en ↔ pt-BR |
| `/curso/fr/dia/1` | sim | sim | en ↔ pt-BR |
| `/curso/it` | sim | — | — |
| `/curso/it/dia/1` | sim | — | — |
| `/curso/ru` | sim | sim | en ↔ pt-BR |
| `/curso/ru/dia/1` | sim | sim | en ↔ pt-BR |
| `/cursos` | sim | sim | en ↔ pt-BR |
| `/ex-alunos-udemy` | sim | — | — |
| `/glossario` | sim | sim | — |
| `/glossario/br` | — | sim | — |
| `/glossario/br/amanha` | — | sim | — |
| `/glossario/br/cafe` | — | sim | — |
| `/glossario/br/hoje` | — | sim | — |
| `/glossario/br/mae` | — | sim | — |
| `/glossario/br/noite` | — | sim | — |
| `/glossario/br/pao` | — | sim | — |
| `/glossario/br/queijo` | — | sim | — |
| `/glossario/br/rua` | — | sim | — |
| `/glossario/de` | sim | — | — |
| `/glossario/de/abend` | sim | — | — |
| `/glossario/de/apfel` | sim | — | — |
| `/glossario/de/haus` | sim | — | — |
| `/glossario/de/milch` | sim | — | — |
| `/glossario/de/tur` | sim | — | — |
| `/glossario/de/wasser` | sim | — | — |
| `/glossario/de/zeit` | sim | — | — |
| `/glossario/en` | sim | — | — |
| `/glossario/en/day` | sim | — | — |
| `/glossario/en/eat` | sim | — | — |
| `/glossario/en/live` | sim | — | — |
| `/glossario/en/meet` | sim | — | — |
| `/glossario/en/morning` | sim | — | — |
| `/glossario/en/night` | sim | — | — |
| `/glossario/en/today` | sim | — | — |
| `/glossario/es` | sim | — | — |
| `/glossario/es/ano` | sim | — | — |
| `/glossario/es/familia` | sim | — | — |
| `/glossario/es/hoy` | sim | — | — |
| `/glossario/es/noche` | sim | — | — |
| `/glossario/es/nunca` | sim | — | — |
| `/glossario/es/siempre` | sim | — | — |
| `/glossario/es/tarde` | sim | — | — |
| `/glossario/fr` | sim | — | — |
| `/glossario/fr/enfant` | sim | — | — |
| `/glossario/fr/lait` | sim | — | — |
| `/glossario/fr/matin` | sim | — | — |
| `/glossario/fr/pain` | sim | — | — |
| `/glossario/fr/rue` | sim | — | — |
| `/glossario/fr/soir` | sim | — | — |
| `/glossario/fr/ville` | sim | — | — |
| `/glossario/it` | sim | — | — |
| `/glossario/it/casa` | sim | — | — |
| `/glossario/it/domani` | sim | — | — |
| `/glossario/it/famiglia` | sim | — | — |
| `/glossario/it/nome` | sim | — | — |
| `/glossario/it/oggi` | sim | — | — |
| `/glossario/it/parlare` | sim | — | — |
| `/glossario/it/sera` | sim | — | — |
| `/glossario/ru` | sim | — | — |
| `/glossario/ru/brat` | sim | — | — |
| `/glossario/ru/chai` | sim | — | — |
| `/glossario/ru/den` | sim | — | — |
| `/glossario/ru/dom` | sim | — | — |
| `/glossario/ru/gorod` | sim | — | — |
| `/glossario/ru/imya` | sim | — | — |
| `/glossario/ru/utro` | sim | — | — |
| `/gramatica` | sim | sim | en ↔ pt-BR |
| `/gramatica/br` | — | sim | — |
| `/gramatica/br/200-most-common-words` | — | sim | — |
| `/gramatica/br/a-gente-vs-nos` | — | sim | — |
| `/gramatica/br/beginner-listening-practice` | — | sim | — |
| `/gramatica/br/comparing-instructions-por-and-para` | — | sim | — |
| `/gramatica/br/connecting-ideas-future-and-personal-infinitive` | — | sim | — |
| `/gramatica/br/essential-irregular-verbs-and-modals` | — | sim | — |
| `/gramatica/br/estar-gerund-vs-a-infinitive` | — | sim | — |
| `/gramatica/br/imperfect-or-simple-past` | — | sim | — |
| `/gramatica/br/nouns-articles-gender-and-number` | — | sim | — |
| `/gramatica/br/numbers-time-dates-and-prices` | — | sim | — |
| `/gramatica/br/object-pronouns-and-their-place` | — | sim | — |
| `/gramatica/br/possessives-demonstratives-and-gostar` | — | sim | — |
| `/gramatica/br/present-tense-negation-and-questions` | — | sim | — |
| `/gramatica/br/reflexives-routines-ir-and-estar-gerund` | — | sim | — |
| `/gramatica/br/saber-vs-conhecer` | — | sim | — |
| `/gramatica/br/ser-or-estar-and-there-is` | — | sim | — |
| `/gramatica/br/ser-pronouns-and-adjectives` | — | sim | — |
| `/gramatica/br/simple-past` | — | sim | — |
| `/gramatica/br/sounds-and-spelling` | — | sim | — |
| `/gramatica/br/tem-vs-ha-there-is` | — | sim | — |
| `/gramatica/de` | sim | sim | en ↔ pt-BR |
| `/gramatica/de/200-most-common-words` | — | sim | — |
| `/gramatica/de/accusative-vs-dative-in` | — | sim | — |
| `/gramatica/de/adjetivos-e-terminacoes` | sim | — | — |
| `/gramatica/de/beginner-listening-practice` | — | sim | — |
| `/gramatica/de/dativo` | sim | — | — |
| `/gramatica/de/der-die-das` | sim | — | — |
| `/gramatica/de/du-ihr-vs-sie` | — | sim | — |
| `/gramatica/de/formacao-de-palavras-e-falsos-amigos` | sim | — | — |
| `/gramatica/de/frase-afirmativa-e-verbo-em-segundo-lugar` | sim | — | — |
| `/gramatica/de/futuro-e-planos` | sim | — | — |
| `/gramatica/de/genitivo-von-e-n-deklination` | sim | — | — |
| `/gramatica/de/gestern-perfekt-word-order` | — | sim | — |
| `/gramatica/de/konjunktiv-ii-pedir-desejar-e-aconselhar` | sim | — | — |
| `/gramatica/de/negacao-nicht-ou-kein` | sim | — | — |
| `/gramatica/de/nicht-vs-kein` | — | sim | — |
| `/gramatica/de/nominativo-e-acusativo` | sim | — | — |
| `/gramatica/de/numeros-horas-e-datas` | sim | — | — |
| `/gramatica/de/oracoes-relativas-der-die-das` | sim | — | — |
| `/gramatica/de/ordem-das-palavras-o-quadro-final` | sim | — | — |
| `/gramatica/de/particulas-modais-doch-mal-ja-eben` | sim | — | — |
| `/gramatica/de/perfekt-o-passado-da-fala` | sim | — | — |
| `/gramatica/de/perguntas-e-respostas` | sim | — | — |
| `/gramatica/de/preposicoes-e-casos` | sim | — | — |
| `/gramatica/de/preteritum-war-hatte-e-modais` | sim | — | — |
| `/gramatica/de/pronomes-e-determinantes` | sim | — | — |
| `/gramatica/de/pronomes-e-presente` | sim | — | — |
| `/gramatica/de/sons-e-letras-do-alemao` | sim | — | — |
| `/gramatica/de/substantivos-genero-artigo-e-plural` | sim | — | — |
| `/gramatica/de/und-aber-oder-denn-sondern` | sim | — | — |
| `/gramatica/de/verbos-modais-e-moldura-verbal` | sim | — | — |
| `/gramatica/de/verbos-separaveis-e-inseparaveis` | sim | — | — |
| `/gramatica/de/vogal-que-muda-e-imperativo` | sim | — | — |
| `/gramatica/de/weil-dass-wenn-als-ob` | sim | — | — |
| `/gramatica/de/weil-vs-denn-word-order` | — | sim | — |
| `/gramatica/de/zum-bahnhof-vs-am-bahnhof` | — | sim | — |
| `/gramatica/en` | sim | — | — |
| `/gramatica/en/can-could-must-have-to-should` | sim | — | — |
| `/gramatica/en/comparativos-e-superlativos-too-enough` | sim | — | — |
| `/gramatica/en/contaveis-incontaveis-e-quantidades` | sim | — | — |
| `/gramatica/en/discurso-indireto-say-ou-tell` | sim | — | — |
| `/gramatica/en/formacao-de-palavras-e-falsos-amigos-do-ingles` | sim | — | — |
| `/gramatica/en/going-to-will-might-planos` | sim | — | — |
| `/gramatica/en/in-on-at-horas-dias-e-datas` | sim | — | — |
| `/gramatica/en/ing-ou-to-e-pronomes-de-objeto` | sim | — | — |
| `/gramatica/en/modais-de-deducao-e-modais-no-passado` | sim | — | — |
| `/gramatica/en/ordem-das-palavras-dois-objetos-e-adverbios` | sim | — | — |
| `/gramatica/en/past-continuous-past-perfect-used-to` | sim | — | — |
| `/gramatica/en/past-simple-regulares-e-irregulares` | sim | — | — |
| `/gramatica/en/perguntas-indiretas-e-question-tags` | sim | — | — |
| `/gramatica/en/phrasal-verbs-separaveis-e-inseparaveis` | sim | — | — |
| `/gramatica/en/possessivos-familia-e-descricao-de-pessoas` | sim | — | — |
| `/gramatica/en/present-continuous-ou-present-simple` | sim | — | — |
| `/gramatica/en/present-perfect` | sim | — | — |
| `/gramatica/en/present-perfect-ever-never-already-yet` | sim | — | — |
| `/gramatica/en/present-perfect-for-since-how-long` | sim | — | — |
| `/gramatica/en/present-simple-rotina-e-habitos` | sim | — | — |
| `/gramatica/en/pronomes-relativos-e-conectores` | sim | — | — |
| `/gramatica/en/second-e-third-conditional-i-wish` | sim | — | — |
| `/gramatica/en/there-is-there-are` | sim | — | — |
| `/gramatica/en/this-that-these-those-e-plurais` | sim | — | — |
| `/gramatica/en/verbo-to-be-apresentacoes` | sim | — | — |
| `/gramatica/en/very-really-quite-so-such` | sim | — | — |
| `/gramatica/en/voz-passiva-e-have-something-done` | sim | — | — |
| `/gramatica/en/was-e-were-passado-do-to-be` | sim | — | — |
| `/gramatica/en/zero-e-first-conditional` | sim | — | — |
| `/gramatica/es` | sim | sim | en ↔ pt-BR |
| `/gramatica/es/200-most-common-words` | — | sim | — |
| `/gramatica/es/beginner-listening-practice` | — | sim | — |
| `/gramatica/es/comparacao-por-e-para-e-conectores` | sim | — | — |
| `/gramatica/es/falsos-amigos` | sim | — | — |
| `/gramatica/es/futuro-e-planos` | sim | — | — |
| `/gramatica/es/genero-e-numero-de-substantivos-e-adjetivos` | sim | — | — |
| `/gramatica/es/gustar-e-verbos-como-gustar` | sim | — | — |
| `/gramatica/es/gustar-me-gusta-vs-me-gustan` | — | sim | — |
| `/gramatica/es/hay-tener-estar-e-localizacao` | sim | — | — |
| `/gramatica/es/lo-la-se-lo-se-la` | — | sim | — |
| `/gramatica/es/negacao-perguntas-e-interrogativos` | sim | — | — |
| `/gramatica/es/por-vs-para-in-spanish` | — | sim | — |
| `/gramatica/es/possessivos-demonstrativos-e-adverbios` | sim | — | — |
| `/gramatica/es/presente-do-indicativo` | sim | — | — |
| `/gramatica/es/preterite-vs-imperfect` | — | sim | — |
| `/gramatica/es/preterito-imperfecto-ou-indefinido` | sim | — | — |
| `/gramatica/es/preterito-perfecto-e-indefinido` | sim | — | — |
| `/gramatica/es/pronomes-de-objeto-e-imperativo` | sim | — | — |
| `/gramatica/es/pronomes-ser-estar-e-artigos` | sim | — | — |
| `/gramatica/es/saber-vs-conocer` | — | sim | — |
| `/gramatica/es/ser-vs-estar-meaning` | — | sim | — |
| `/gramatica/es/sons-e-ortografia-do-espanhol` | sim | — | — |
| `/gramatica/es/verbos-reflexivos-e-rotina` | sim | — | — |
| `/gramatica/fr` | sim | sim | en ↔ pt-BR |
| `/gramatica/fr/200-most-common-words` | — | sim | — |
| `/gramatica/fr/adjetivos-e-comparacao` | sim | — | — |
| `/gramatica/fr/avoir-vs-etre-passe-compose` | — | sim | — |
| `/gramatica/fr/beginner-listening-practice` | — | sim | — |
| `/gramatica/fr/cest-vs-il-est` | — | sim | — |
| `/gramatica/fr/conectores-relativos-e-condicional` | sim | — | — |
| `/gramatica/fr/depuis-vs-pendant` | — | sim | — |
| `/gramatica/fr/du-cafe-vs-un-cafe` | — | sim | — |
| `/gramatica/fr/futuro-pronomes-complemento-y-e-en` | sim | — | — |
| `/gramatica/fr/genero-artigos-e-plural` | sim | — | — |
| `/gramatica/fr/imparfait-ou-passe-compose` | sim | — | — |
| `/gramatica/fr/negacao-e-perguntas` | sim | — | — |
| `/gramatica/fr/numeros-horas-datas-e-precos` | sim | — | — |
| `/gramatica/fr/pas-de-vs-pas-du` | — | sim | — |
| `/gramatica/fr/passe-compose` | sim | — | — |
| `/gramatica/fr/possessivos-e-demonstrativos` | sim | — | — |
| `/gramatica/fr/preposicoes-contracoes-e-lugares` | sim | — | — |
| `/gramatica/fr/pronomes-etre-e-avoir` | sim | — | — |
| `/gramatica/fr/sons-e-ortografia-do-frances` | sim | — | — |
| `/gramatica/fr/verbos-em-er-e-presente` | sim | — | — |
| `/gramatica/fr/verbos-reflexivos-e-rotina` | sim | — | — |
| `/gramatica/fr/y-vs-en-pronouns` | — | sim | — |
| `/gramatica/it` | sim | — | — |
| `/gramatica/it/adjetivos-possessivos-e-demonstrativos` | sim | — | — |
| `/gramatica/it/comparacao-conectores-e-relativos` | sim | — | — |
| `/gramatica/it/futuro-condizionale-e-pedidos-educados` | sim | — | — |
| `/gramatica/it/genero-artigos-e-plural` | sim | — | — |
| `/gramatica/it/imperfetto-ou-passato-prossimo` | sim | — | — |
| `/gramatica/it/negacao-perguntas-e-interrogativos` | sim | — | — |
| `/gramatica/it/numeros-horas-datas-e-precos` | sim | — | — |
| `/gramatica/it/passato-prossimo` | sim | — | — |
| `/gramatica/it/preposicoes-e-artigos-articulados` | sim | — | — |
| `/gramatica/it/presente-are-ere-ire` | sim | — | — |
| `/gramatica/it/pronomes-diretos-e-indiretos` | sim | — | — |
| `/gramatica/it/pronomes-essere-e-avere` | sim | — | — |
| `/gramatica/it/sons-e-ortografia-do-italiano` | sim | — | — |
| `/gramatica/it/verbos-modais-e-reflexivos` | sim | — | — |
| `/gramatica/ru` | sim | sim | en ↔ pt-BR |
| `/gramatica/ru/200-most-common-words` | — | sim | — |
| `/gramatica/ru/alfabeto-russo` | sim | — | — |
| `/gramatica/ru/aspecto-verbal-e-reflexivos` | sim | — | — |
| `/gramatica/ru/beginner-listening-practice` | — | sim | — |
| `/gramatica/ru/caso-acusativo` | sim | — | — |
| `/gramatica/ru/caso-dativo` | sim | — | — |
| `/gramatica/ru/caso-instrumental` | sim | — | — |
| `/gramatica/ru/caso-prepositivo` | sim | — | — |
| `/gramatica/ru/cyrillic-letters-that-look-english` | — | sim | — |
| `/gramatica/ru/genero-dos-adjetivos` | sim | — | — |
| `/gramatica/ru/genero-dos-substantivos` | sim | — | — |
| `/gramatica/ru/genitivo-o-de-e-a-negacao` | sim | — | — |
| `/gramatica/ru/genitivo-plural-numeros-e-preposicoes` | sim | — | — |
| `/gramatica/ru/horas-idade-comparativos-e-conectores` | sim | — | — |
| `/gramatica/ru/idti-vs-khodit-russian-motion` | — | sim | — |
| `/gramatica/ru/passado-e-futuro` | sim | — | — |
| `/gramatica/ru/plural-possessivos-e-adjetivos-nos-6-casos` | sim | — | — |
| `/gramatica/ru/russian-accusative-animate-inanimate` | — | sim | — |
| `/gramatica/ru/ty-vs-vy-and-menya-zovut` | — | sim | — |
| `/gramatica/ru/u-menya-yest-vs-net` | — | sim | — |
| `/gramatica/ru/v-shkolu-vs-v-shkole` | — | sim | — |
| `/gramatica/ru/verbos-de-movimento-e-prefixos` | sim | — | — |
| `/gramatica/ru/verbos-no-presente` | sim | — | — |
| `/guia-de-bolso` | sim | — | — |
| `/guia-de-bolso/ingles` | sim | — | — |
| `/guia-de-bolso/ingles/aeroporto` | sim | — | — |
| `/guia-de-bolso/ingles/cafeteria` | sim | — | — |
| `/guia-de-bolso/ingles/compras` | sim | — | — |
| `/guia-de-bolso/ingles/emergencia` | sim | — | — |
| `/guia-de-bolso/ingles/farmacia` | sim | — | — |
| `/guia-de-bolso/ingles/hotel` | sim | — | — |
| `/guia-de-bolso/ingles/imigracao` | sim | — | — |
| `/guia-de-bolso/ingles/medico` | sim | — | — |
| `/guia-de-bolso/ingles/pedir-informacao` | sim | — | — |
| `/guia-de-bolso/ingles/restaurante` | sim | — | — |
| `/guia-de-bolso/ingles/supermercado` | sim | — | — |
| `/guia-de-bolso/ingles/transporte` | sim | — | — |
| `/livros` | sim | sim | en ↔ pt-BR |
| `/livros/br` | — | sim | — |
| `/livros/br/capitulo/1` | — | sim | — |
| `/livros/br/capitulo/2` | — | sim | — |
| `/livros/de` | sim | — | — |
| `/livros/de/capitulo/1` | sim | — | — |
| `/livros/de/capitulo/2` | sim | — | — |
| `/livros/en` | sim | — | — |
| `/livros/en/capitulo/1` | sim | — | — |
| `/livros/en/capitulo/2` | sim | — | — |
| `/livros/es` | sim | — | — |
| `/livros/es/capitulo/1` | sim | — | — |
| `/livros/es/capitulo/2` | sim | — | — |
| `/livros/fr` | sim | — | — |
| `/livros/fr/capitulo/1` | sim | — | — |
| `/livros/fr/capitulo/2` | sim | — | — |
| `/livros/it` | sim | — | — |
| `/livros/it/capitulo/1` | sim | — | — |
| `/livros/it/capitulo/2` | sim | — | — |
| `/livros/ru` | sim | — | — |
| `/livros/ru/capitulo/1` | sim | — | — |
| `/livros/ru/capitulo/2` | sim | — | — |
| `/materiais-gratuitos` | sim | sim | en ↔ pt-BR |
| `/materiais-gratuitos/alfabeto-alemao` | sim | — | — |
| `/materiais-gratuitos/alfabeto-espanhol` | sim | — | — |
| `/materiais-gratuitos/alfabeto-frances` | sim | — | — |
| `/materiais-gratuitos/alfabeto-italiano` | sim | — | — |
| `/materiais-gratuitos/alfabeto-russo` | sim | — | — |
| `/por-que-linvuu` | sim | sim | en ↔ pt-BR |
| `/privacidade` | sim | sim | en ↔ pt-BR |
| `/revisao` | sim | — | — |
| `/russo-online` | sim | sim | en ↔ pt-BR |
| `/sobre` | sim | sim | en ↔ pt-BR |
| `/termos` | sim | sim | en ↔ pt-BR |
| `/travel-phrasebook` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/airport` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/directions` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/hotel` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/lost-property` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/passport-control` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/pharmacy` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/public-transport` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/restaurant` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/returns` | — | sim | — |
| `/travel-phrasebook/brazilian-portuguese/shopping` | — | sim | — |
| `/travel-phrasebook/french/airport` | — | sim | — |
| `/travel-phrasebook/french/directions` | — | sim | — |
| `/travel-phrasebook/french/hotel` | — | sim | — |
| `/travel-phrasebook/french/lost-property` | — | sim | — |
| `/travel-phrasebook/french/passport-control` | — | sim | — |
| `/travel-phrasebook/french/pharmacy` | — | sim | — |
| `/travel-phrasebook/french/public-transport` | — | sim | — |
| `/travel-phrasebook/french/restaurant` | — | sim | — |
| `/travel-phrasebook/french/returns` | — | sim | — |
| `/travel-phrasebook/french/shopping` | — | sim | — |
| `/travel-phrasebook/german/airport` | — | sim | — |
| `/travel-phrasebook/german/directions` | — | sim | — |
| `/travel-phrasebook/german/hotel` | — | sim | — |
| `/travel-phrasebook/german/lost-property` | — | sim | — |
| `/travel-phrasebook/german/passport-control` | — | sim | — |
| `/travel-phrasebook/german/pharmacy` | — | sim | — |
| `/travel-phrasebook/german/public-transport` | — | sim | — |
| `/travel-phrasebook/german/restaurant` | — | sim | — |
| `/travel-phrasebook/german/returns` | — | sim | — |
| `/travel-phrasebook/german/shopping` | — | sim | — |
| `/travel-phrasebook/russian/airport` | — | sim | — |
| `/travel-phrasebook/russian/directions` | — | sim | — |
| `/travel-phrasebook/russian/hotel` | — | sim | — |
| `/travel-phrasebook/russian/lost-property` | — | sim | — |
| `/travel-phrasebook/russian/passport-control` | — | sim | — |
| `/travel-phrasebook/russian/pharmacy` | — | sim | — |
| `/travel-phrasebook/russian/public-transport` | — | sim | — |
| `/travel-phrasebook/russian/restaurant` | — | sim | — |
| `/travel-phrasebook/russian/returns` | — | sim | — |
| `/travel-phrasebook/russian/shopping` | — | sim | — |
| `/travel-phrasebook/spanish/airport` | — | sim | — |
| `/travel-phrasebook/spanish/directions` | — | sim | — |
| `/travel-phrasebook/spanish/hotel` | — | sim | — |
| `/travel-phrasebook/spanish/lost-property` | — | sim | — |
| `/travel-phrasebook/spanish/passport-control` | — | sim | — |
| `/travel-phrasebook/spanish/pharmacy` | — | sim | — |
| `/travel-phrasebook/spanish/public-transport` | — | sim | — |
| `/travel-phrasebook/spanish/restaurant` | — | sim | — |
| `/travel-phrasebook/spanish/returns` | — | sim | — |
| `/travel-phrasebook/spanish/shopping` | — | sim | — |

### Cobertura de explicação por curso

| Curso | Sessões | Explicadas em português | Explicadas em inglês | Hub indexável no .com |
|---|---|---|---|---|
| br | 248 | — | 248/248 | sim |
| de | 288 | 288/288 | 288/288 | sim |
| en | 248 | 248/248 | 0/248 | não |
| es | 248 | 248/248 | 248/248 | sim |
| fr | 248 | 248/248 | 248/248 | sim |
| it | 248 | 248/248 | 120/248 | não |
| ru | 312 | 312/312 | 312/312 | sim |

<!-- MATRIZ:FIM -->

## A auditoria (`npm run audit:rotas-dominios`)

Sobe o servidor de produção local (precisa de `dist/`, ou seja, `npm run build` antes) e lê os dois domínios pelo Host:

1. **Sitemaps:** toda URL responde 200, está no domínio certo, sem duplicata, sem `noindex`.
2. **Canonical e hreflang:** canonical é a própria URL; o hreflang do HTML é idêntico ao do sitemap; todo alternado existe no outro sitemap e volta (reciprocidade); `x-default` presente.
3. **Órfãs:** rastreio com `linkinator` a partir de `/` em cada domínio; toda URL do sitemap precisa ser alcançada por link interno; link quebrado interno reprova.
4. **Idioma:** `<html lang>` bate com o domínio e o texto visível não mistura português/inglês (palavras-função de cada língua; páginas de ensino do idioma em `ISENTAS_IDIOMA` no script).
5. **Mapa:** a matriz deste arquivo precisa ser igual à gerada agora.

Sai com código 1 em qualquer falha. Medido em 18/11/2026 sobre o build local: 54 URLs no .com.br e 25 no .com, 0 falhas.
