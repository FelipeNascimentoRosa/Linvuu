# Arquivos movidos para `antigo/` (Lote 2)

Itens sem uso em `src/` ou aposentados na reconstrução visual (paleta **Tinta & Cobalto**, zero fotos de pessoas na vitrine e remoção da fonte manuscrita decorativa):

- `antigo/fotos/` (`comece.jpg`, `imersao.jpg`, `pratica.jpg`, `CREDITOS.md`): fotos antigas de `public/fotos/` sem referência ativa no app nem no site público.
- `antigo/fonts/` (`caveat-nota-500.woff2`, `caveat-OFL.txt`): fonte manuscrita `Caveat Nota`, removida da folha da Home (`src/pages/home-brasileiros.css`) em favor de `Newsreader Variable` + `Source Sans 3 Variable`.

## Itens legados mantidos em seus lugares (referenciados por código ou testes)
Os diretórios abaixo **continuam em uso** em outras páginas ou validações automáticas de CI/SEO e, portanto, não foram movidos neste lote:
- `public/assets/catalogo/*.webp`: validado por `scripts/testar-seo-http.mjs`, `scripts/revisar-publico.mjs` e `src/camadas.css` (catálogo de `/cursos`).
- `public/assets/materiais/rabiscos/*`: usado em `src/pages/MateriaisGratuitos.tsx`.
- `public/brand/linvuu-*.svg`: já recoloridos para Tinta & Cobalto (`#162E5C` / `#F6F7F9`) no PR `#695` e usados no cabeçalho/rodapé.
