# LEIA-ME — os dois sites da Linvuu: nacional (.com.br) e internacional (.com)

> Leia antes de qualquer tarefa. Um único projeto na **Vercel** atende os dois domínios e decide pelo **Host** da requisição (`server/dominio.ts`, `src/i18n/locales.ts`). Render não hospeda mais nada. O código é o mesmo, mas **os dois são produtos diferentes**: língua, moeda, catálogo completo, sitemap e plano de trabalho são separados.
> Toda afirmação sobre um domínio diz **qual** domínio. Número somado dos dois nunca aparece sozinho: sempre `.com.br X · .com Y`.
> Fatos atualizados em 29/11/2026 com base em `docs/COBERTURA-IDIOMAS.md` e `public/sitemap*.xml`. Quando um fato mudar, atualize este arquivo no mesmo PR.

## Lado a lado

| | **Nacional — linvuu.com.br** | **Internacional — linvuu.com** |
|---|---|---|
| Perfil no código | `br` | `global` |
| Público | quem fala português | quem fala inglês |
| Interface e explicações | português | inglês |
| Moeda | reais (R$) | dólares (US$) |
| Preços (`docs/PRECOS-DEFINIDOS.md`) | fonte única em `docs/PRECOS-DEFINIDOS.md` e `src/config/planos.ts` (BRL) | fonte única em `docs/PRECOS-DEFINIDOS.md` e `src/config/planos.ts` (USD) |
| Código FUNDADORES | existe (50% no mensal) | **não existe** |
| Cursos completos | os 6: inglês, espanhol, alemão, francês, italiano, russo (todos explicados em português) | **5**: **português do Brasil (248/248), russo (312/312), alemão (288/288), espanhol (248/248) e francês (248/248)** |
| Cursos parciais | nenhum | **italiano** (120 de 248 sessões / 30 de 62 aulas em inglês; gramática disponível) |
| Livros (`/livros`) | existem (em português) | não existem: `/livros` → 301 para o .com.br |
| `/ex-alunos-udemy` | existe | 301 para o .com.br |
| `/portugues`, `/curso/br`, `/gramatica/br` | 301 para o .com | existem (português para estrangeiros) |
| URLs no sitemap | **57** (`public/sitemap.xml` / `sitemap-brasil.xml`) | **30** (`public/sitemap-global.xml` / `sitemap-internacional.xml`) |
| Páginas com o HTML real (prerender) | **57 de 57** | **30 de 30** |
| E-mail exibido | `contato@linvuu.com.br` | `contato@linvuu.com` |

## O que não existe (e nunca se cria sem ordem do Felipe)
- Interface ou explicação em espanhol, ou em qualquer língua que não seja português (.com.br) e inglês (.com).
- `/es/...` e `/en/...` são endereços antigos: respondem 301 para a página atual, num salto só. Não ganham página, sitemap, hreflang nem pedido de indexação.
- Curso parcial no sitemap do .com (`it` enquanto incompleto): fica fora de propósito (regra `explicacaoCompleta` em `metaRota.ts`) até ter todas as aulas em inglês.

## Regras por domínio
- **Lote nacional** não pode piorar o .com, e **lote internacional** não pode mudar o .com.br. Se o código é compartilhado, o PR prova os dois lados com teste automatizado ou `curl`.
- No .com nada aparece em português e no .com.br nada aparece em inglês, com uma exceção: o conteúdo que o aluno estuda (o idioma-alvo).
- No .com, só aparece o que existe em inglês. Livro, gramática ou aula que só existem em português **não são oferecidos** lá.

## Como conferir cada domínio (sempre os dois, separados)
```bash
node scripts/conferir-prerender.mjs                 # produção: imprime .com.br X/57 e .com Y/30
node scripts/conferir-prerender.mjs http://127.0.0.1:4398   # local
curl -s https://linvuu.com.br/sitemap.xml | grep -c '<loc>'  # 57
curl -s https://linvuu.com/sitemap.xml | grep -c '<loc>'     # 30
```
Smoke completo: skill `verificar-site` (relata cada domínio em separado).

Lotes do .com, regras do aluno falante de inglês, trava do conteúdo traduzido e progresso: **[LEIA-ME-INTERNACIONAL.md](LEIA-ME-INTERNACIONAL.md)**.
