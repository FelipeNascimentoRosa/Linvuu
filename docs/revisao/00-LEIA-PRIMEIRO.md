# Revisão de 03/12/2026: o que está no ar e o que olhar

Leia nesta ordem. Cada arquivo tem uma lista de conferência com os endereços reais.

| Arquivo | Assunto | O que você precisa fazer |
|---|---|---|
| [01-layout-gramatica.md](01-layout-gramatica.md) | Layout do pacote aplicado nas 3 telas da gramática | Abrir os endereços e marcar o que não gostou |
| [02-tabelas-de-erro.md](02-tabelas-de-erro.md) | 48 tabelas de "erro típico" quebradas no pacote + 70 sem tabela | Decidir: refazer você no pacote ou eu a partir dos livros |
| [03-revisao-espacada.md](03-revisao-espacada.md) | As 10 decisões da spec do SRS, uma a uma | Conferir a página /revisao e uma sessão de treino |
| [04-lcp.md](04-lcp.md) | LCP: o que foi medido e o que não está provado | Nada agora; decidir se a próxima frente é esta |
| [05-pendencias.md](05-pendencias.md) | Tudo o que ficou aberto, com dono | Responder as decisões marcadas "VOCÊ" |

## Escada de cada entrega (protocolo de verdade)

| PR | Entrega | Degrau | Prova |
|---|---|---|---|
| #733 | CI da main válido de novo | EM PRODUÇÃO | Os pushes voltaram a rodar os jobs |
| #734 | 15 guias de russo + baralho de russo | EM PRODUÇÃO | 15/15 com 200; 106 cartões |
| #735 | Página /revisao (fuzz ligado, "1 dia") | EM PRODUÇÃO | 200 no .com.br, 301 no .com; sitemap 169 |
| #736 | Layout dos livros no guia e na lista do idioma | EM PRODUÇÃO | Classes `gg-*` servidas em produção |
| este PR | Hub /gramatica no desenho da referência + busca nos guias | ver o PR | build 215/215; testes no corpo do PR |

## O que NÃO foi aplicado da referência, de propósito

- **Fotos no topo** (`public/idiomas/*.jpg`): são recortes das capas. Na primeira tela viram o maior
  elemento da página, e a LCP é justamente o problema aberto. No lugar, cada idioma tem um bloco de cor
  com a sigla.
- **Saudação na língua estudada nos cartões** ("Hello", "Hola"...): seria texto na língua-alvo escrito
  por mim, e a regra é só copiar de `content/`.
- **"Fazer as 2 aulas grátis" no hub**: copy de venda só sai de `oferta-publica.ts`.
- **Next.js**: o site é React + Vite com prerender; portei o desenho, não o framework.
