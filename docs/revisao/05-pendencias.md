# Pendências, com dono

| # | Pendência | Dono | Bloqueia o quê |
|---|---|---|---|
| 1 | Refazer as tabelas de erro (48 quebradas + 48 achatadas): no pacote ou a partir dos livros | **VOCÊ** decide; quem executar refaz | Cartões Errado/Correto em 96 guias |
| 2 | Alemão 12 e 20 fora do site (pacote sem conteúdo utilizável) | Pacote | 2 URLs de alemão |
| 3 | Revisão de falante nativo do russo (15 guias, 106 frases) | **VOCÊ** (contratar ou pedir) | Confiança no conteúdo russo |
| 4 | O .com não tem baralho: os guias do curso `br` não têm frases de ouro no pacote | Pacote | /revisao em inglês |
| 5 | Causa da LCP (ver 04-lcp.md) | Eu, quando você mandar | Nota do Lighthouse |
| 6 | Fotos dos idiomas: só voltam se forem leves e fora da primeira tela | **VOCÊ** decide | Visual do hub |
| 7 | Botão "Voltar" global com 44 px (passa no WCAG AA; a spec pede 48 só na revisão) | Opcional | — |

## Como reimportar quando você refizer o pacote

```powershell
node scripts/gramatica-paginas-importar.mjs <pasta-do-pacote>
npm run testar:gramatica-guias
npm run build
```

O importador é determinístico: reimportar o mesmo pacote dá 0 arquivos mudados (medido com o tar 3).
