# GLOBAL-11 · Finding a useful answer

## Evidence and boundaries

The linvuu.com Search Console export dated 2026-12-26 contains one disclosed query in Consultas.csv, “russian grammar” (52 impressions, no clicks, average position 24.44). This is a historical sample. It does not measure demand for the other prompts. The qualitative sources and teaching decisions are in GLOBAL-06 through GLOBAL-10. No visitor query log was added.

Use the existing canonical page per question. The library links to practice fragments. Filters stay in the dialog. The Portuguese glossary has eight reviewed word pages. The 200-word lists remain lists. No glossary publication gate was changed.

| Language | Rule and example | Word in context | Sound cue |
|---|---|---|---|
| Brazilian Portuguese | A gente vai, singular verb | você | accepting coffee |
| Spanish | Me gustan los libros, agreement | la | solo un café |
| French | Un café, counting servings | pas | Et toi ? |
| German | Gestern bin ich angekommen, second position | die | Und dir? |
| Russian | в школу versus в школе, destination | что | Нет |

The situation shared by the five languages is missing a train. The learner explains the problem and asks for the next departure. Each task is inside the public transport dialogue. Other intents use the reviewed contrast guides, listening clips and word lists already in the site. The first lesson and course outline are available after the four examples.

## Reproduction

- Run node --import tsx scripts/testar-global11.ts for the question inventory, language filters and rankings.
- Run node scripts/qa-global11.mjs during prerender and with LIVE=1 after deployment. The latter checks links in the initial HTTP response before exercising hydrated navigation. For each of three widths, visit nine indexes, open all language panels, verify four intents, follow eight practice paths and return. Each example takes one expansion and practice one additional link from the index.
- Run node scripts/qa-global02.mjs for catalog size, keyboard, empty results, back navigation and restored focus.
- Mobile regression case at 320px was a 335px glossary table. Check it again with and without audio buttons when updating glossary words.
- Check task completion with people separately. A passing test cannot establish increased organic reach, learning or conversion.
