# Layout da gramática: as 3 telas

Referência: `referencia-nextjs/` do pacote (page.tsx, capitulo.tsx, hub-client.tsx).

## 1. Hub `/gramatica` (este PR)

Endereço: https://www.linvuu.com.br/gramatica e https://linvuu.com/gramatica

| Bloco da referência | No site | Origem dos dados |
|---|---|---|
| Olho dourado + h1 + texto | Sim (h1 mantido igual, para não mexer no SEO) | `Gramatica.tsx` |
| Números (tópicos, frases, idiomas) | Sim: 111 guias, 855 frases de ouro, 6 idiomas no .com.br; 14 guias no .com | `/api/gramatica/guias` (índice publicado) |
| Botões | "Começar pela gramática de inglês" + "Revisar as frases de ouro" (/revisao) | — |
| Cartões por idioma com foto | Cartões com bloco de cor e sigla, nome, nº de guias e níveis | índice |
| "Como cada tópico funciona" (4 passos com ícone) | Sim, ícones próprios do site | texto em português, sem língua-alvo |
| "Por onde começar" | Capítulo 1 de cada idioma | índice |

Conferir:
- [ ] Os números batem com o que você espera (855 frases contra 850 do baralho: o baralho tira duplicadas).
- [ ] No .com, os cartões de russo/francês/etc. dizem "Course topics, A1 to B1" porque lá só há guias do curso `br`.
- [ ] Russo aparece como "A1 · A2" (os capítulos têm nível próprio); os outros como "A1–A2" (nível do livro).

## 2. Página do idioma `/gramatica/<idioma>` (este PR + #736)

Endereço: https://www.linvuu.com.br/gramatica/en

- [ ] Busca sem acento e sem diferenciar maiúsculas, no título e na descrição; o total filtrado é anunciado ao leitor de tela.
- [ ] Capítulos agrupados por nível, número em círculo, título sem repetir o idioma.
- [ ] "N frases de ouro" embaixo de cada capítulo.

## 3. Capítulo `/gramatica/<idioma>/<slug>` (#736, já no ar)

Endereço: https://www.linvuu.com.br/gramatica/en/verbo-to-be-apresentacoes

- [ ] "Capítulo N · idioma explicado em português" acima do título.
- [ ] "Em 30 segundos" em bloco verde com números dourados.
- [ ] Frases de ouro em duas colunas.
- [ ] Erro típico: cartões Errado/Correto/Por quê quando a tabela é íntegra; lista quando está quebrada (ver 02).
- [ ] Prática paga em caixa tracejada com cadeado; anterior/próximo em cartões.

## Testes que cobrem estas telas

- `npm run testar:a11y` (axe, 0 critical/serious, inclui /gramatica e guias)
- `npm run testar:gramatica-guias` (conteúdo, domínio, sitemap, links)
- build com prerender 215/215 (`npm run build`)
