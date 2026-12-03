# Pendências, com dono

| # | Pendência | Dono | Bloqueia o quê |
|---|---|---|---|
| 1 | Tabelas de erro: **inglês feito** (28 íntegras, do livro; ver 06). Faltam de/es/fr/it (68 guias), sem livro limpo no repositório | Pacote ou livro em markdown | Cartões Errado/Correto em 68 guias |
| 2 | Alemão 12 e 20 fora do site (pacote sem conteúdo utilizável) | Pacote | 2 URLs de alemão |
| 3 | Revisão de falante nativo do russo (15 guias, 106 frases) | **VOCÊ** (contratar ou pedir) | Confiança no conteúdo russo |
| 4 | O .com não tem baralho: os guias do curso `br` não têm frases de ouro no pacote | Pacote | /revisao em inglês |
| 5 | Causa da LCP (ver 04-lcp.md) | Eu, quando você mandar | Nota do Lighthouse |
| 6 | Fotos dos idiomas: **aplicadas** no hub (topo + cartões, ver 06). Falta medir a LCP do hub | Eu | Nota do Lighthouse no hub |
| 7 | Botão "Voltar" global com 44 px (passa no WCAG AA; a spec pede 48 só na revisão) | Opcional | — |

## Como reimportar quando você refizer o pacote

```powershell
node scripts/gramatica-paginas-importar.mjs <pasta-do-pacote>
npm run testar:gramatica-guias
npm run build
```

O importador é determinístico: reimportar o mesmo pacote dá 0 arquivos mudados (medido com o tar 3).
