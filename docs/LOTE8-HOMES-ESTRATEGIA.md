# Lote 8 — Homes, identidade comercial, /russo-online e hipóteses estratégicas

Data: 15/12/2026 · Base: `origin/main` (`5e7ac6aa`) + diagnóstico MUSE (`14/12/2026`).

## 1. Avaliação das Homes (referência Home 1.5)

| Superfície | Métrica GSC (MUSE 14/12/2026) | Pergunta principal | Prova | Próxima ação e esforço |
| --- | --- | --- | --- | --- |
| `linvuu.com.br/` | 21 cliques · 533 impressões · CTR 3,94% · pos. 8 | «Ouça a frase. Entenda a lógica.» + troca de palavra («Você sabe a frase. E quando muda uma palavra?») | Áudio verificado (`public/audio/v2/`), 2 guias reais com áudio em `HomeMetodo`, `ComparadorFraseViva`, `DiagnosticoNivel` | 1 clique até `/curso/<id>/dia/1` (2 aulas grátis, sem cartão) |
| `linvuu.com/` | 0 cliques · 17 impressões · pos. 11,35 | «Hear the phrase. See how it works.» (preservada sem redesenho simultâneo) | Áudio verificado em 5 idiomas (`br`, `es`, `de`, `fr`, `ru`) + `ComparadorFraseViva` | 1 clique até `/curso/<id>/dia/1` |

## 2. Revisão editorial de confiança e autoria

- **`Sobre`, `PorQue`, `Contato`, `ExAlunosUdemy`, `Avaliacoes`, `Newsletter`:** credenciais da SPbGU (2021–2022), atuação na TV Globo (2022), ensino desde 2018 e avaliações da Udemy (4,74 em 72 avaliações, texto original preservado, sem confundir curso gravado com aula ao vivo) permanecem consistentes com `AGENTS.md`.
- **`/russo-online` (Linvuu 5.3):**
  - `src/config/aulas-russo.ts`: textos de `lead`, `quemTitulo`, `relatosTitulo`, `testeTitulo/teste/testeLink`, `ctaTitulo/cta/ctaBotao/ctaMensagem/ctaAlternativa` alinhados em `pt-BR` e `en`, com data `7 November 2026` em inglês e sem promessa de turma, preço, horário ou aprovação no TRKI.
  - `src/pages/AulasRusso.tsx`: link `/contato` exibido nos dois idiomas junto ao CTA final; Spotify convertido de botão primário para link textual secundário para manter WhatsApp como ação principal.
  - `src/lib/metaRota.ts`: fallback SSR atualizado com o link `/contato`.

## 3. Hipóteses estratégicas (META-1M-2027) — ordenadas por evidência, custo e reversibilidade

| Ordem | Frente | Evidência atual | Custo | Reversibilidade | Próximo experimento seguro |
| --- | --- | --- | --- | --- | --- |
| 1 | **SEO / Descoberta orgânica (guias e glossário)** | GSC BR: 161 indexadas, 33 cliques / 1,69 mil imp.; guias de gramática com impressões e CTR 0% (`in-on-at` 88, `passe-compose` 64, `pronomes it` 48) | Baixo (editorial + links internos) | Alta | Piloto 5.4.1 / 5.4 nos 5 guias de maior demanda (Lote 7.2) + acompanhamento em 14/28 dias |
| 2 | **Plano Anual** | Maior receita por venda sem renovação automática; já visível em `OfertaAtual` e `/assinatura` | Baixo (posicionamento após prova) | Alta | Medir abertura de `/assinatura` e início de checkout após conclusão da Aula 1 (Lote 10) |
| 3 | **Aulas ao vivo `/russo-online` (ponte para B2B / alto ticket)** | Consulta `russian classes near me` com 376 imp. no BR; CTA WhatsApp + `/contato` nos 2 idiomas | Baixo (atendimento direto) | Alta | Medir cliques em WhatsApp vs. `/contato` separadamente de conversas efetivas |
| 4 | **APK (Android / Play Store)** | Canal de retenção e estudo offline/móvel; depende de revisão de paridade e build assinado | Médio (QA Android) | Média | Manter `lint:apk` e `testar:plataformas` verdes antes de qualquer publicação |
| 5 | **B2B / Turmas corporativas** | Sem contrato B2B validado nesta etapa | Alto (venda consultiva e entrega) | Média | Não publicar preços nem páginas comerciais antes de validar demanda real |
| 6 | **Aquisição paga (Meta / Google Ads)** | Base orgânica ainda com baixo volume e funil de retenção em ajuste (Lotes 2–10) | Alto (verba de mídia) | Alta | Adiar mídia paga até confirmar taxa de avanço Sessão 1 → Sessão 2 (Lote 10) |
