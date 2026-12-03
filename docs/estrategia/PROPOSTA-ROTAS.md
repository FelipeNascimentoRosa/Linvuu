# Proposta de rotas (NÃO executada)

Escrita em 02/12/2026 pelo agente B (fluxo e design). A TRAVA do Search Console está ativa: nada aqui foi feito. Cada item descreve o que mudaria, por que ajuda quem usa o site e o que pode acontecer no SEO. Só o Felipe libera.

Tudo o que a PR `feat/site-fluxo-design` mudou foi feito **sem tocar em URL, redirect, `vercel.json`, `robots*.txt`, `sitemap*.xml`, DNS ou Cloudflare**: só links, ordem de blocos e estilo.

## 1. Trilha «Início › Livros › Russo» nas páginas de curso do .com.br
- **O que é hoje:** na página `/curso/ru` (e nos outros cursos) do .com.br, a trilha de navegação e o JSON-LD `BreadcrumbList` dizem «Início › **Livros** › Russo» (posição 2 aponta para `/livros`). No .com a posição 2 é «Courses» (`/cursos`). A causa está em `src/lib/metaRota.ts` (linha do `BreadcrumbList` do curso) e em `src/components/Navegacao.tsx`, que troca «Cursos» por «Livros» quando o idioma é pt-BR.
- **Por que atrapalha:** quem clica em «Livros» na trilha, dentro de um curso, cai numa página de gramáticas escritas e não volta para a lista de cursos. É um dos motivos de o site parecer «mal organizado».
- **Proposta:** posição 2 = «Cursos» → `/cursos` nos dois domínios; `Navegacao.tsx` deixa de trocar o rótulo.
- **Impacto no SEO:** muda o JSON-LD e o texto da trilha em uma URL por curso (6 no .com.br, 5 no .com), sem mudar nenhuma URL. Risco baixo, mas é dado estruturado de página indexada: só depois de liberar a trava, e conferindo `testar-seo-publico.ts` e `testar-paridade-meta.mjs` (que podem travar o comportamento atual: não verifiquei).

## 2. Nomes «dia» na URL e «aula/sessão» na tela
- **O que é hoje:** a URL é `/curso/ru/dia/1`, a tela diz «Aula 1 · sessão 1 de 4». O aluno vê dois vocabulários.
- **Proposta:** **não mudar agora.** Renomear `/dia/` para `/aula/` exigiria 301 em centenas de URLs (só o russo tem 312 sessões) e reabriria a indexação. O custo para o SEO é maior do que o ganho de clareza. Se um dia for feito: um redirect 301 por curso, sitemap novo e janela de observação no GSC.
- **Alternativa sem URL:** padronizar a palavra na tela («sessão») nos textos das páginas de curso. Não é rota; fica como tarefa de texto.

## 3. Duas vitrines de cursos: `/` e `/cursos`
- **O que é hoje:** a home tem catálogo e `/cursos` tem outro catálogo, com o mesmo conjunto de cartões. O menu do .com.br não chegava em `/cursos` (começava em «Livros»); a PR agora põe «Cursos» como primeiro item.
- **Proposta:** nenhuma mudança de URL. Se o Felipe quiser uma só vitrine, a opção é `/cursos` virar a única e a home mostrar só os três ou quatro idiomas mais pedidos com «Ver todos os cursos» → `/cursos`. Isso tira conteúdo da home (risco de ranking da home) e só deve ser feito com medição de GSC aberta.

## 4. Atalho de entrada «começar» sem escolher idioma
- **Ideia:** uma URL curta tipo `/comecar` que leve ao idioma mais provável do visitante (pelo domínio, ou pelo último curso aberto).
- **Por que não propor agora:** a PR já deixa a Aula 1 a 3 cliques da home no caso do português no .com e a 4 cliques nos demais (ver `MEDICAO-FLUXO.md`). O que falta para 3 é conteúdo (áudio no primeiro passo da Aula 1), não rota. Criar `/comecar` seria uma URL nova sem ganho medido.
