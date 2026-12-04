# Glossário e a trava G12

Publicado em 03/12/2026 com a revisão de Felipe Nascimento Rosa nos 7 idiomas (`content/glossario/revisoes.json`). O prompt-mestre exige revisão linguística humana (G12) e a trava continua valendo: editar qualquer palavra depois fecha a página do idioma até nova revisão.
As ~3.000 palavras vieram do workspace de rascunho (`linvuu-lote-final/glossario`), não dos livros.

## Publicar um idioma (quem revisou roda, depois de ler o idioma inteiro)

```powershell
npm run glossario:revisar -- en --revisor "Seu nome"
npm run glossario:revisar -- --status
```

O comando grava revisor, data e o hash do conteúdo em `content/glossario/revisoes.json`. Ao entrar na `main`, o idioma
aparece em `/glossario/<idioma>`, no hub `/gramatica`, no sitemap e na API. Editar qualquer palavra depois fecha a página sozinha.
Português (en, es, fr, it, de, ru) vai ao `.com.br`; o `br` (inglês) vai ao `.com`.

## O que o revisor deve olhar
- `de` e `es` têm 1 palavra repetida cada; títulos e descrições foram reescritos sem a afirmação «mais usadas» (não há fonte de frequência).
- Russo precisa de falante nativo.
- Áudio por palavra não existe no armazenamento do site: a página nasce sem áudio.

## Testes
`npm run testar:glossario` (no CI): sem revisão tudo é 404; com revisão há meta, HTML sem JavaScript e domínio certo; editar depois da revisão fecha; revisão mal formada não vale.
