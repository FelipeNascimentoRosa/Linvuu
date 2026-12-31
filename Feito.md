# Feito — Linvuu — 27/12/2026

## Plano GLOBAL de 20 lotes · ler antes de editar

O domínio .com ensina em inglês. O .com.br ensina em português. O histórico abaixo também contém planos antigos com numeração própria. Atualizar o registro após cada entrega. Não refazer o GLOBAL-12 ao chegar à sequência dele.

| Entrega | Resultado e evidência |
|---|---|
| Base · #833–838 | Cobrança e entrega, licenças de PDFs, isolamento do pacote e busca internacional. Conferir pendências históricas abaixo antes de afirmar que houve compra externa ou que os repositórios são privados. |
| Conteúdo · #839–844 | 20 guias de contraste em inglês, curadoria aberta, cinco guias de 200 palavras, 15 diálogos, 50 situações de viagem incluindo 25 oficinas de fala. |
| GLOBAL-01 · #845 · 189492712 | Jornada consentida, início apenas com aula disponível, atribuição de compras e coortes. Worker a29821f2-f21c-43d1-9256-fd900f0e9652. |
| GLOBAL-02 · #846 · 71333d9e8 | Busca local, 135 destinos, teclado, 404 e retorno com filtros. Worker 2367007e-c600-4154-b756-0da5ab7353c1. |
| GLOBAL-03 · #847 · 066c59194 | Foco, áudio, consentimento, prática direta. Abrir o primeiro resultado após digitar passou de cinco ações para uma no teste. Worker 89eef4ff-2ea9-475d-9006-a0c05b119d08. |
| GLOBAL-04 · #848 · b38a68293 | Dez situações na home em cinco idiomas. Em 390 × 844, sem banner, primeira resposta de 1.394 para 641 px. Worker 5df25353-993c-4d52-b06e-0eb639c444ab. |
| GLOBAL-12 antecipado · #849 · 75be7c182 | Capítulos públicos 1 e 2 em inglês, exercícios e retorno das sessões 2 e 5. Teste de autorização simulado. Worker 07357235-2562-4100-83c4-6f7d565be814. |
| GLOBAL-05 · diagnóstico | Catálogo, 20 exemplos por objetivo, tarefas B1, áudio ou leitura, produção autodeclarada, troca de objetivo sem perder respostas. Roteamento gratuito e de conta, nova tentativa de áudio. Ver scripts/testar-global05.ts, qa-global05.mjs e testar-demo-br.mjs. |

Inventário GLOBAL-05 em 27/12. Português brasileiro, espanhol e francês têm 248 sessões cada. Alemão tem 288, incluindo 16 marcadas B2. Russo tem 312. Total de 1.344 sessões. As duas primeiras aulas somam oito sessões gratuitas. Duração de 30 minutos por sessão é a prevista pelo material. Preços vêm de src/config/planos.ts. A classificação é do conteúdo, sem certificação do aluno.

Medição. O diagnóstico registra guide_attempt com page diagnostic ao concluir a autoavaliação com consentimento. Medir quantos desses navegadores iniciam uma sessão do idioma escolhido em até 30 minutos. Não confundir com tentativas da home. Testes técnicos não demonstram aumento de vendas, aprendizagem ou tráfego. Não há exportação atual de eventos neste resumo.

2026-12-27 · GLOBAL-05 publicado #851 main 10da56535 Worker 87f103ff-93b1-456d-9375-e99491a41d7b. CI 13/13. QA em produção nos cinco idiomas, quatro objetivos, 320/390/1440 px. CSS 49,9 kB. Ambos os catálogos, prontidão e sitemaps 200. Acesso de assinante simulado. Sem conversão real medida. GLOBAL-06 publicado, veja o registro final. Registro local das versões e testes em Linvuu-review/plano-30/Feito.md.

## Histórico dos demais planos

Leia este registro antes de planejar ou editar. Atualize com data, evidências, pendências e versão publicada a cada entrega. Confira apenas o que pode ter mudado. Não confunda o plano atual de 30 lotes com os anteriores.

- 01 — PRs #833 e #834 integrados. Pagamento e entrega publicados nos dois domínios. Compra externa de teste ainda pendente.
- 02 — PR #835 integrado. Worker f2ce176d-69bb-491f-8021-4fc673f455ec. Licenças nos sete PDFs e isolamento do pacote. O repositório principal público ainda expõe fontes pagas.
- 03 — PR #837. Prática diária por fuso, 400 dias, marcos 7/30/90 e retomada por conta. No teste com Firestore emulado e login simulado, celular e desktop recuperaram sete dias e posição 4. O aparelho Android físico ainda não foi validado. Consulte o PR e a Cloudflare para o estado da publicação.

## Prioridade comercial internacional

Captura do Search Console enviada por Felipe em 26/12/2026, linvuu.com, Web, filtro de três meses. 691 impressões, 2 cliques, CTR 0,3%, posição média 43,5. O gráfico visível começa em 05/11. Priorizar visibilidade por consulta e página. No trabalho de aquisição, separar .com de .com.br e comparar páginas elegíveis, indexadas, consultas, países, posição, impressões, CTR, início de aula e pagamento. Verificar se há demanda em inglês para as páginas oferecidas, com atenção ao português brasileiro. Não extrapolar o mercado mundial como impressões possíveis nem atribuir a causa ao design sem evidência.

### 26/12/2026 — Frente internacional antecipada do lote 27, PR #838

Inspeção Google confirmou indexação e canonical de /curso/br, /gramatica/ru e /gramatica/br/sounds-and-spelling. Exportação de 14/12 orientou os três destinos. Curso brasileiro ligado a quatro guias, francês com entrada B1 e russo com os seis casos. Verificar publicação no PR e Worker. Comparar os 28 dias posteriores por página e consulta quando o conector voltar a fornecer desempenho. Sem alteração de sitemap. Não considerar o lote 27 completo.

### 26/12/2026 — PR #839 — Perguntas em inglês

PR #838 publicado no Worker e45da999-0997-4d67-a250-81dbc234ff79. Continuação com cinco guias, dez escolhas comentadas e cinco tarefas de produção. Fontes internas em content/gramatica por aula/sessão (br 2/1, es 12/3, fr 23/1, de 29/2, ru 16/3). Discussões de origem no Reddit, respectivamente r/Portuguese/1j7tkyh, r/Spanish/1i2w5ul, r/French/f8fj3n, r/German/1l3kizj e r/LearningRussian/rbthqh. Não são dados de volume de busca. Conferir publicação no PR e no Worker. Sitemap internacional de 54 para 59. Medir indexação e cliques após rastreio.

### 26/12/2026 — Expansão internacional pré-indexação: repositórios públicos de idiomas e 20 guias no .com

PR #839 publicado e validado no Worker `de9a8620-647f-4d3a-9d99-bb982594bb05` (13/13 checks, QA live 360/1440 10/10 OK, sitemaps `.com` 59 e `.com.br` 232). Antes do envio ao Search Console, auditados 18 repositórios públicos e corpora de idiomas via API do GitHub (`REPOS_FINAL.md` §6, separando Domínio Público/CC0/CC-BY/MIT de armadilhas AGPL/GPL/NC), publicada a biblioteca curada de repositórios abertos e coleções em domínio público em `linvuu.com/materiais-gratuitos#open-library` (FSI 17 U.S.C. § 105, Project Gutenberg estante 46, Standard Ebooks CC0, LibriVox, Tatoeba CC BY 2.0 FR / CC0, Open English WordNet CC BY 4.0) e expandidos os guias de contraste em inglês de 5 para 20 (4 por idioma em `br`, `es`, `fr`, `de` e `ru`), com tabelas acessíveis, áudio MP3 público quando disponível, JSON-LD `Article` + `LearningResource` + `BreadcrumbList`, `llms.txt` internacional sincronizado e sitemap `linvuu.com` ampliado de 59 para 74 URLs (`.com.br` mantido em 232).

### PR #841 — Guias de bolso internacionais
Após #840 (Worker 5aa1abee-faef-4c95-b4c4-bb96b3cf8942), cinco listas em inglês, dez palavras por rodada. FrequencyWords, Hermit Dave, OpenSubtitles 2018, 525f9b560de45753a5ea01069454e72e9aa541c6. Listas adaptadas e glossas CC BY-SA 4.0. Frequência de formas em legendas, não de lemas ou de toda a língua. Sem importar código externo. Sitemap internacional 79, brasileiro 232. Conferir PR, produção e indexação separadamente.

### 26/12/2026 — PR #842 — Escuta para iniciantes
PR #841 publicado no Worker fde66818-512a-4181-afb6-440f2fc5b5fe. Cinco páginas de prática auditiva, 15 cenas das duas primeiras aulas, 30 gravações existentes em public/audio. Transcrição, velocidade reduzida, compreensão, fala e retorno à sessão de origem. Referência de interação: otacke/h5p-dictation (áudio lento), sem reutilização de código. Pontuação local à página. Sitemap 84/232. Confirmar deploy e resultados separadamente.

### PR #843 — Roteiro de viagem em inglês
PR #842 publicado no Worker 7299f42a-0e30-4e76-a407-5f96da3adb65. Lotes A a E: voo e aeroporto, passaporte e bagagem, hotel e hostel, farmácia, ônibus e metrô. 25 páginas, 200 frases, índice no menu, voz do dispositivo conforme disponibilidade, busca e salvos no navegador. Referência de interação johnpc/phrasepack, sem copiar código. Sitemap 110/232. Sem alteração de credenciais, Udemy ou envio ao Search Console. Confirmar publicação no Worker.

### PR #844 — Lote 8 do roteiro de viagem, não confundir com o plano de expansão global
#843 publicado, Worker 51bcad6a-e76d-40ae-8d2a-67d5fe26d41f. Lote 8 acrescenta 25 oficinas em inglês, 200 frases, gramática contrastiva e segundo desafio de produção, 135 URLs globais e 232 brasileiras. Conferir publicação no PR e Worker. Plano global de 20 lotes separado em C:/site/Linvuu-review/plano-30/ASTRA-EXPANSAO-GLOBAL-20.md. Sem alegação de progresso medido ou correção automática.
 
## 2026-12-27 · GLOBAL-01 · PR #845
Percurso consentido .com e relatório em docs/GLOBAL-01.md. QA local interceptado aprovado. Histórico real desconhecido sem exportação. Próximo GLOBAL-02, navegação e busca.

## 2026-12-27 · GLOBAL-02
Busca local sob demanda na web em inglês. 85 títulos em src/lib/globalTitles.json e 50 diálogos derivados de travel.ts. Atualizar títulos ao criar páginas e comparar com sitemap. Filtros e posição em memória durante navegação interna, sem persistir buscas. scripts/qa-global02.mjs cobre 320, 390, 1024 e 1440 px, teclado, cinco idiomas e 404. Não há capítulos livres além de br/1 e br/2. GLOBAL-01 publicado em a29821f2-f21c-43d1-9256-fd900f0e9652.

## 2026-12-27 · GLOBAL-03
Busca por teclado, estilos de foco, menu, limpeza da medição do aviso, controles de áudio por cena e salto para prática. Estados em docs/global03-estados.html fora das rotas. QA em scripts/qa-global03.mjs. Comparar com GLOBAL-02 em scripts/qa-global02.mjs. Métrica de produto depende dos dados consentidos.

## 2026-12-27 · GLOBAL-04
Primeira conversa da home web em inglês. FirstTurn usa 10 áudios públicos de listeningClips. Testar com scripts/qa-global04.mjs, incluindo falha, correção, resposta oculta, 5 aulas. Teste de dados em scripts/testar-global04.mjs. Para medir, executar node scripts/global04-report.mjs exportacao.json com array PostHog privado do período pós-publicação e observação completa. Janelas de 30 min por navegador consentido a partir de page_viewed home. guide_attempt home → lesson_started dia 1 no idioma da primeira tentativa. Tempo mediano em segundos desde visualização consentida, sem voz ou respostas. Relatório descritivo. Sem comprovação humana de compreensão ou ganho de conversão.

## 2026-12-27 · GLOBAL-12 antecipado após GLOBAL-04
Amostras HTML em inglês /livros/br/capitulo/1 e /2 com prática inédita e retorno desde /curso/br/dia/2 e /5. Demais seis livros explicados em português no .com.br. QA scripts/qa-global12.mjs e scripts/testar-livros-pdf.ts (simulado). Próximo GLOBAL-05. Não repetir 12.

## 2026-12-27 · GLOBAL-06
Português brasileiro para anglófonos. Sete guias ampliados, 14 tarefas abertas, comparação explicada e voz opcional do dispositivo. Entrada /curso/br#brazil-scenes. Fontes e sessões em docs/GLOBAL-06.md. Testar qa-global06 e qa-global12. Não há URL nova nem correção automática. Continuação no GLOBAL-07 abaixo.

2026-12-28 · GLOBAL-06 publicado #852 main 91853f6e1 Worker f8ecbc5a-c22f-4fb3-af6a-fbb1208bb6b3. CI 13/13. Produção 7 guias, 14 comparações em 320/390/1440, capítulos e retorno em 320/390/1024/1440. Voz pt-BR e alternativa textual verificadas localmente. CSS 49,9 kB. Continuação no GLOBAL-07 abaixo.

## 2026-12-28 · GLOBAL-07
Espanhol para anglófonos em /curso/es#spanish-scenes. Seis oficinas, 12 tarefas, 24 exemplos. Guias novos de pronomes e passado. Catálogo global de 137 URLs, 22 guias de contraste. Variação regional e transferência autodeclarada em docs/GLOBAL-07.md. Próximo GLOBAL-08.
2026-12-28 · GLOBAL-07 publicado #853 main 75d8bbffa Worker fdf0f198-8c70-4252-a2fc-2c18f3d90b50. CI 15/15. QA live repetido após timeout do aviso. Seis oficinas, 24 modelos e coleta interceptada em 320/390/1440. Busca 137 em quatro larguras. Sitemap .com inclui os dois guias, .com.br preservado. Próximo GLOBAL-08.

## 2026-12-28 · GLOBAL-08
Francês em inglês em /curso/fr#french-scenes. Seis gravações conferidas e transcritas, 12 tarefas abertas e 24 modelos. Novos guias de partitivo e negação. Busca global com 139 URLs e 24 guias de contraste. QA local em 320/390/1440 com som, leitura, falha de mídia e teclado. Referências e transição A2–B1 em docs/GLOBAL-08.md. Próximo GLOBAL-09.
2026-12-28 · GLOBAL-08 publicado #854 main 6f9f3b699 Worker 147cba78-8dc4-4445-b7f8-c22f137829ee. CI 13/13. QA produção 6 oficinas em 320/390/1440 e busca 139 em quatro larguras. Ambos os domínios 200 em home, readyz e sitemap. Incluir na próxima branch a espera pela canonical em scripts/qa-global08.mjs ajustada após a primeira execução ao vivo e este registro. Próximo GLOBAL-09.

## 2026-12-28 · GLOBAL-09
Alemão para anglófonos em /curso/de#german-scenes. Restaurante, estação e moradia. Seis montagens com teclado, 12 tarefas abertas e 24 modelos. Novos guias zum Bahnhof × am Bahnhof e Gestern + Perfekt. Catálogo .com com 141 URLs, 26 guias de contraste. Referências em docs/GLOBAL-09.md. Componente de respostas compartilhado com francês. Próximo GLOBAL-10.
2026-12-28 · GLOBAL-09 publicado #855 main c2f394128 Worker 072a4c2e-0cf4-413d-8b10-762a97647c65. CI 13/13 após repetir LinkChecker. Produção DE + FR em 320/390/1440 após espera adicional no QA DE por timeout inicial. Busca 141 em quatro larguras. Home, readyz, sitemap 200 nos dois domínios. Incluir esta linha e ajuste de scripts/qa-global09.mjs na próxima branch. Próximo GLOBAL-10.

## 2026-12-28 · GLOBAL-10
Russo para anglófonos em /curso/ru#russian-scenes. Seis cenas, 12 escolhas explicadas, 12 desafios e 24 modelos. Dois novos guias de cirílico e acusativo. Catálogo .com com 143 URLs e 28 guias de contraste. Autoria de Felipe e Luiza, aulas ao vivo em português, Udemy separada. Ver docs/GLOBAL-10.md. Próximo GLOBAL-11, depois GLOBAL-13 pois o 12 já foi feito.
2026-12-28 · GLOBAL-10 publicado #856 main 570869f20 Worker 6be3f74d-9130-4482-9fb1-9a55ea6c6a72. CI 13/13 após corrigir largura. QA live repetido sem alteração após timeout em 390. Seis cenas em 320/390/1440, busca 143 em quatro larguras, /russo-online em inglês explicita português, duas URLs no sitemap internacional. Ambos os domínios 200 em home, readyz e sitemap. Próximo GLOBAL-11.

## 2026-12-28 · GLOBAL-11
Biblioteca por intenção em /gramatica, /glossario, /materiais-gratuitos e seis índices de idioma no .com. Vinte entradas de significado, som, situação e regra. Cinco práticas de trem no guia de transporte. Busca local com perguntas em inglês e vínculos dos 28 guias. Tabela do glossário ajustada para 320 px. Mantidas as 143 URLs e a revisão humana. Evidência e QA em docs/GLOBAL-11.md. Próximo GLOBAL-13, GLOBAL-12 já concluído.
2026-12-28 · GLOBAL-11 publicado #857 main 778aa271e Worker 6eae1572-0155-444a-8a99-7db2be1ae91c. CI 13/13 após repetir APK por 429 do Maven. QA live após propagação e espera de carregamento em scripts/qa-global11.mjs. HTML inicial de nove índices, oito percursos em 320/390/1440, busca 143 em quatro larguras. Homes, readyz e sitemaps 200, BR 232. Levar esta linha e a espera do teste na próxima branch. Próximo GLOBAL-13.

## 2026-12-28 · GLOBAL-13
/travel-phrasebook#everyday em cinco idiomas. 50 paradas ampliadas e 25 cenas de cotidiano. Consulta rápida e conversa, duas respostas, correção de mal-entendido, variação sem modelo e aula relacionada. As 400 frases mantêm chaves e áudio originais. Novas cenas em texto. Busca por situação e idioma. Evidência em docs/GLOBAL-13.md. Próximo GLOBAL-14.
2026-12-28 · GLOBAL-13 publicado #858 main 47e13a2a0 Worker 2402792c-09df-4fb7-b274-a8e49778911f. CI 13/13. QA live de 75 cenas em 390 e 40 em 320/1440. Dois caminhos, troca de papel, busca e salvo de hotel russo. Busca 143 em quatro larguras. Dois domínios 200, 143 e 232 URLs. Próximo GLOBAL-14.

## 2026-12-28 · GLOBAL-14
Audioteca em /gramatica/{br,es,fr,de,ru}/beginner-listening-practice#audio-library. 926 MP3 públicos distintos, 59 frases de viagem com MP3, 1.325 pendências únicas para triagem. Rodadas de cinco, repetição com pausa, ditado opcional, pistas, transcrição e revisão. Sem créditos externos. Testes e limites em docs/GLOBAL-14.md. Próximo GLOBAL-15.
2026-12-29 · GLOBAL-14 publicado #859 main 28530f97a Worker 3792573c-97d6-4cb2-b8cd-dedde0e3cd66. CI 13/13. QA live Chromium e WebKit emulados nos cinco idiomas a 390 px, fr e ru a 320/1440. Escuta sem texto contabilizada ao vivo em francês. Homes, readyz e sitemaps 200. Fila local em plano-30/GLOBAL-14/pending.csv. Próximo GLOBAL-15.

## 2026-12-29 · GLOBAL-15
Dia 1 em /curso/{br,es,fr,de,ru}/dia/1 no .com. Três situações por curso com resposta livre, fala ou sinais sem gravação. Áudio opcional no diálogo inicial, explicação gramatical em inglês, comparação com 61 exemplos e nova tentativa de memória. Só a situação fica na aba, por conta e idioma. Não concede progresso de curso. Testes e limites em docs/GLOBAL-15.md. Próximo GLOBAL-16, progresso e retorno útil.
2026-12-29 · GLOBAL-15 publicado #860 main 3551c6af3 Worker ffced0e3-eabe-4db8-8268-1e3c7f0e0504. CI 13/13. QA live 15/15 em 320, 390 e 1440. Busca 143 em quatro larguras. Homes, readyz e sitemaps 200, 143 e 232 URLs. Troca de perfis simulada localmente. Próximo GLOBAL-16.

## 2026-12-29 · GLOBAL-16
Dia 1 → página do curso nos cinco idiomas do .com. Autoavaliação corrigível, lembrete opcional local por perfil, sugestão 24/72 h, dez tarefas de transferência. Agenda existente preservada. D1/D7 somente com coortes maduras, sem estimativa real ainda. Ver docs/GLOBAL-16.md. Próximo GLOBAL-17, autoridade, método e confiança.
2026-12-29 · GLOBAL-16 publicado #861 main a433fd05e Worker d7181d23-8b2a-4507-8817-47891c59a213. CI 13/13. QA live 9/9, armazenamento bloqueado e retorno simulado de 30 dias. Busca 143 em quatro larguras. Homes, readyz e sitemaps 200, 143 e 232 URLs. Próximo GLOBAL-17.

## 2026-12-29 · GLOBAL-17
Autoria, método, contato e FAQ em inglês. /por-que-linvuu#method-sample liga cinco diálogos com áudio às aulas. /sobre distingue cursos digitais e aulas particulares em português. Fontes e limites em docs/GLOBAL-17.md. Próximo GLOBAL-18, oferta e compra acessível.
2026-12-29 · GLOBAL-17 publicado #862 main 1e227864c Worker 11cd241a-9f2b-46c1-9dd0-fc083a369f90. CI 13/13. QA ao vivo 5 diálogos em 320/390/1440, autoria, FAQ, contato dos dois domínios sem envio. Busca 143 em quatro larguras. Homes, readyz e sitemaps 200. Próximo GLOBAL-18.

## 2026-12-29 · GLOBAL-18
Comparação da amostra e assinatura em USD, renovação, cancelamento e retorno à prática na aba por até duas horas. Testes de teclado, falhas e acesso com Stripe simulada, sem cobrança real. Ver docs/GLOBAL-18.md. Próximo GLOBAL-19, área do aluno, suporte e recuperação.

GLOBAL-18 · #863 main cdb55c03a publicado com 13/13. O teste em produção detectou perda da origem em navegação HTML antes do React. Correção complementar recupera apenas caminhos permitidos do mesmo domínio sem parâmetros nem fragmentos.
2026-12-29 · GLOBAL-18 publicado #863 e #864 main bef604f0e Worker 1a36419d-03d4-46e0-a76f-09fc43e6be68. CI 13/13 em ambos. QA live teclado, retorno imediato e normal em 320/390/1440, busca e dois domínios 200. Stripe simulada. Próximo GLOBAL-19.

## 2026-12-29 · GLOBAL-19
Área do aluno em /assinatura, última aula por perfil e navegador, atalhos de plano e suporte, validação em inglês, recuperação com destino permitido e saída segura. Ver docs/GLOBAL-19.md. Perfis e recuperação simulados. Próximo GLOBAL-20, qualidade final e crescimento.
2026-12-29 · GLOBAL-19 publicado #865 main ede37f962 Worker 00db47d1-444c-4633-9674-2a1412933f44. CI 13/13 após repetir paridade (ECONNRESET). QA live seis páginas em 320/390/1440 e axe em 390. Duas esperas iniciais acima de 10s, duas passagens seguintes completas. Assinatura, busca, homes, readyz e mapas OK. Perfis simulados. Próximo GLOBAL-20.

2026-12-29 · GLOBAL-20.1 e 20.2 EM ANDAMENTO, sem publicação. Branch feat/global20-pilot. Ler docs/GLOBAL-20-PLANO.md. LessonLink e contexto da oferta, abertura interativa e áudio do modelo nos cinco cursos internacionais. TypeScript e testar-global18 passaram. Antes de publicar, conferir os cinco SVGs em public/scenes, build, QA scripts/qa-global20.mjs e os 76 percursos de C:/site/Linvuu-review/GLOBAL20/rotas.json. Retomada em C:/site/Linvuu-review/GLOBAL20/RETOMAR.md.

2026-12-29 · GLOBAL-20.1 e 20.2 · PR #866. Piloto local aprovado, publicação ainda pendente. 76/76 origens com idioma, aula, sessão e retorno. Cinco trocas de idioma e situação com recarga, oferta direta sem contexto antigo. QA de cursos 320/390/1440, teclado e axe nas cenas internacionais. Primeira resposta a 390 × 844 em BR 708, ES 671, FR 671, DE 645 e RU 671 px. Cenário inicial ilustrado em cada curso, modelo com áudio sob demanda. Gerador scripts/gerar-cenas.mjs e testes scripts/qa-global20{,-offer}.mjs. Regressões 07 e 18 aprovadas. Ajustado tar da ferramenta Capacitor após alerta de CI. Não inferir vendas ou aprendizagem a partir dos testes.

GLOBAL-20 · #866 integrado em 8f8ab5535 após 13/13, 377 páginas pré-renderizadas, regressões 07/18/19 e compra simulada BR/EN. Worker 35c715f3-3ac2-4720-82d8-2617904ebaf4 entregou HTML, mas devolveu 404 nos desenhos. Correção de entrega estática apenas para /scenes/*.svg. Worker local 5/5 HTTP 200 image/svg+xml. QA agora exige decodificação. CSS 49,9 kB gzip de 50 kB. Sem expansão global automática.

2026-12-29 · GLOBAL-20.1 e 20.2 PUBLICADOS. PR #866 13/13 e #868 7/7. main 10594091c com paridade confirmada. Worker d86090a2-2db3-48da-b153-911d9da3b450. Produção 76/76, cinco trocas de conversa, abertura dos SVGs em 320/390/1440 e QA 18/19 aprovados. Homes, readyz e sitemaps HTTP 200 (.com 143, .com.br 232). Registros em C:/site/Linvuu-review/GLOBAL20/live*. Apenas primeira cena ilustrada por curso internacional. Compra e voz simuladas. Próxima etapa observar iniciantes e medir avanço à aula antes de expandir. Incluir este registro no próximo commit.

2026-12-29 · GLOBAL-20.3 · Cinco cursos internacionais, dez cenas e 30 SVGs gerados por scripts/gerar-cenas.mjs. Lia e Leo passam a integrar o elenco. Pista opcional, reação de atenção na nova tentativa, expressão de alegria no acerto e resposta contextual traduzida em src/lib/sceneCast.ts. Fotografias estáticas dentro das ilustrações. QA ampliado em scripts/qa-global20.mjs com troca de cena, teclado, decodificação de cada estado e retorno sem resposta prévia. Sem novos endpoints, fontes ou bibliotecas. O áudio continua no modelo. Alcance da entrega restrito às demonstrações internacionais.

2026-12-30 · GLOBAL-20.3 PUBLICADO #869 (13/13), main e3118f582 com paridade, Worker bf1ece2e-6e4a-46f0-8b83-f4276f363727. 377/377 HTML, 30 SVG idênticos em produção, 76/76 percursos, QA 18 e 20 nas três larguras. Primeiro teste de DE 390 exibiu ErroGeral ao testar pista. Causa não confirmada. Nova matriz completa e 10 sessões DE independentes passaram. Primeira resposta em 390 × 844 a 727/690/690/664/690 px em br/es/fr/de/ru. Homes, readyz e sitemaps 200 nos dois domínios. Evidências locais GLOBAL20/203-live2.log e 203de.log. Próximo GLOBAL-20.4, home internacional. Não há medição de conversão nesta entrega.

2026-12-30 · GLOBAL-20.4 · Home internacional. Dez situações ilustradas com gravações existentes, reação ao erro e ao acerto, produção livre opcional e modelo sob demanda. Novas composições e variações em scripts/gerar-cenas.mjs. scripts/qa-global204.mjs cobre quatro larguras, teclado, troca de idioma e situação, acessibilidade automática e descarte da tentativa. QA 04 e testar-demo-br aprovados localmente. Comparação da entrada padrão a 390×844 e 1440×844 com consentimento dispensado. Primeira alternativa passou de 641 para 564 px e de 622 para 509 px. CTA terminou a 687 e 632 px. Sem inferência de aumento de conversão.

2026-12-30 · GLOBAL-20.4 PUBLICADO #870, CI 13/13. main 41b78f8ee com paridade. Worker 0d879ad3-4c14-4f04-8e4d-9050cd6a0cd0. 377/377 HTML, 48 arquivos SVG idênticos, QA em produção 204/04/20 aprovados. Primeira resposta a 560/564/709/509 px nas larguras 320/390/768/1440 com altura 844, entrada padrão e banner dispensado. Homes, readyz e sitemaps 200 (143 .com, 232 .com.br). Atualização do minimatch do verificador de links e duas dependências. CSS 49,9 kB gzip. Capturas e logs em C:/site/Linvuu-review/GLOBAL204. Resposta livre para comparar com modelo, sem correção automática. Próximo GLOBAL-20.5, aulas. Medir conversão separadamente.

2026-12-30 · GLOBAL-20.5 · Aulas web internacionais BR/ES/FR/DE/RU. Três cenas por abertura no dia 1, 27 novos SVGs locais, tentativas, ajuda e autoavaliação independentes da posição. Caderno em ciclos com progresso calculado dos registros existentes. Nas sessões clássicas, desafio opcional com palavra da sessão ou frase livre, duas produções autodeclaradas e resumo sem contar exercícios pulados como praticados. Dados novos na aba por perfil, idioma e sessão, sem guardar frases. QA scripts/qa-global205.mjs em 320/390/1440 nos cinco idiomas, incluindo dia 1, dia 2 em 390 e dia 5, troca de bloco e recarga. Nenhum ajuste na regra de liberação ou da revisão espaçada.

2026-12-30 · GLOBAL-20.5 PUBLICADO #871, 13/13, main 7187d6dac com paridade, Worker a16bce64-5f1d-47cf-951d-2c9d0a967844. 377/377 páginas. 75 SVGs conferidos. QA 15 passou na repetição após timeout de áudio, 16 passou, 205 passou após espera pela interface e foco em produção. A versão com essas esperas está salva localmente para o próximo commit. Testes nos dias gratuitos 1, 2 e 5 dos cinco cursos, sem percorrer todas as aulas pagas. Homes, readyz e mapas 200, 143 e 232 URLs. Evidências em C:/site/Linvuu-review/GLOBAL205. Próximo GLOBAL-20.6, materiais gratuitos e audioteca.

2026-12-30 · GLOBAL-20.6 · Biblioteca gratuita e audioteca no .com. Seletor dos cinco idiomas liga conversa ilustrada, busca de clipes, vocabulário, viagem e uma dúvida gramatical. As 15 conversas reaproveitam o áudio publicado, reagem à resposta e oferecem produção livre com modelo e link para a sessão gratuita correspondente. O retorno à biblioteca mantém o idioma. Rodadas da audioteca exibem progresso e confirmação de reprodução completa. A resposta escrita permanece na tela. Testes em scripts/qa-global206.mjs.

2026-12-30 · GLOBAL-20.6 PUBLICADO. PRs #872 e #873 com 13/13 cada, main 751c4b23e, Worker be8a983c-35b5-41be-81d3-04ce3ff5f158. Matriz 206 em produção 15/15, áudios reais nos cinco idiomas em 390 px. QA 11 e 14 aprovados, 377/377 HTML, isolamento de conteúdo pago e SEO aprovados. Os sitemaps seguem com 143 e 232 URLs. A primeira rodada pública revelou uma disputa de foco da audioteca, corrigida e conferida no #873. A busca abrange 926 entradas do acervo. Evidências em C:/site/Linvuu-review/GLOBAL206. Próximo GLOBAL-20.7. A medição comercial fica no GLOBAL-20.8.

2026-12-30 · GLOBAL-20.7 · Oferta internacional com comparação de cobrança, passos de cadastro e acesso, contexto de idioma/aula/sessão levado nos links e no retorno Stripe, aviso de retorno sem pagamento, continuação após acesso confirmado. Comparativo de apresentação com a MosaLingua, preços Linvuu preservados. QA scripts/qa-global207.mjs e regressões de checkout e acesso nos dois domínios.

2026-12-30 · GLOBAL-20.7 PUBLICADO, PR #874 com 13/13, main 6f1f5da87, Worker 9a411e09-cc0b-4d31-95ce-3064375ea79c. QA 207 em produção 15/15 na repetição, QA 18 e 76/76 percursos aprovados. A primeira consulta de produção encontrou o link anterior em BR/Dia 8, sem recorrência na matriz seguinte. Checkout, cancelamento, confirmação e liberação simulados nos testes HTTP e navegador. Sitemaps 143 e 232 URLs; 377/377 pré-renderizadas. Preços USD preservados em US$ 19,99 mensais e US$ 149,00 por doze meses em pagamento único. Evidências em C:/site/Linvuu-review/GLOBAL207.

2026-12-30 · GLOBAL-20.8 · Medição da entrada e do percurso web .com. Categoria de referência fechada e consentida, planos observados por visibilidade real, coortes de sete dias com aula aberta, tentativa na Aula 1, retorno ao mesmo idioma e compra confirmada no servidor. Regras em docs/GLOBAL-20.8.md. Exportações e diagnósticos ficam fora do Git.
