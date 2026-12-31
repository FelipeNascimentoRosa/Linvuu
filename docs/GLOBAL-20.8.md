# GLOBAL-20.8 · Medição do percurso internacional

## Decisões

A unidade do relatório é um navegador que aceitou a análise, com uma entrada observada por coorte. A primeira página elegível é classificada por família e idioma quando o idioma já é conhecido. A origem indica a categoria do site de referência. Google e redes sociais podem incluir tráfego pago. A classificação não envia URL, consulta, identificador da conta ou texto do aluno.

| Medida | Regra e denominador |
| --- | --- |
| Entrada | Primeira página elegível observada no período, por navegador consentido. |
| Aula aberta | Sessão disponível com conteúdo montado em até sete dias após a entrada, dividida pelas entradas. |
| Primeira resposta | Tentativa explícita na Aula 1 depois da abertura da sessão, dividida pelos navegadores que abriram a Aula 1. |
| Retorno ao estudo | Abriu outra vez uma sessão disponível do mesmo idioma pelo menos 24 horas após a primeira aula observada e dentro dos sete dias da entrada. Divide-se por quem abriu aula. |
| Oferta vista | Cartões de planos realmente apareceram na tela. Na série anterior, esse evento seguia o experimento de destaque. Compare diretamente essa etapa só com a nova instrumentação. |
| Checkout aberto | O navegador recebeu o endereço de checkout do servidor após escolher um plano em USD. Divide-se pelas entradas. |
| Compra atribuída | Confirmação de pagamento positiva em USD no webhook para o mesmo navegador e plano, com checkout anterior na janela. Divide-se pelos navegadores com checkout. A visita de retorno à página de sucesso é diagnóstico. |

A compra pode ocorrer na primeira visita. O retorno ao estudo é medido separadamente. O relatório atribui a primeira entrada observada na janela, não a primeira visita de toda a vida do navegador. Trocar de navegador, recusar cookies ou usar bloqueadores reduz a parte observada. O total financeiro do Stripe abrange um universo diferente e permanece separado. O relatório de eventos não calcula receita líquida de estornos.

## Coortes comparáveis

Use janelas consecutivas sem incluir hoje. Para cada janela de entradas, inclua sete dias completos depois do fim. O primeiro período de observação da versão nova começa após publicação e verificação. Para comparar o antes e depois, mantenha a duração, a composição de canais e o perfil observável à vista. Compare contagens e taxas por família e idioma. Avalie se a diferença se repete em mais de uma janela, especialmente se houver poucas compras.

Prepare uma lista JSON privada de eventos com `event`, `timestamp` ISO com fuso, `distinct_id` e `properties`. Preencha o início e o fim exclusivo em UTC e a data até a qual a exportação é completa. Confirme paginação ou exportação integral, pois uma amostra de linhas da interface não representa a população. Guarde o arquivo fora do Git. O programa só imprime grupos agregados.

```powershell
node --import tsx scripts/global208-report.ts C:/site/Linvuu-review/GLOBAL208/eventos.json 2027-01-01 2027-01-08 2027-01-15
```

Quando não há denominador, a taxa é `null`. Dados históricos sem origem são `unobserved`. Os registros entram apenas com `domain=linvuu.com`, `platform=web` e `environment=production`. A propriedade `journey_version=2` identifica a nova versão dos eventos web.

## Testes

Execute `node --import tsx scripts/testar-global208.ts` para as regras da coorte. O roteiro `scripts/qa-global01.mjs` cobre recusa, origem reduzida a categoria, recarga, página bloqueada, visibilidade real dos planos e revogação. A interceptação de rede mantém os eventos do teste fora do projeto de produção. `scripts/testar-conversoes.ts` verifica a medição confirmada no servidor.

## Fontes operacionais

- [Exportações do PostHog](https://posthog.com/docs/data/export)
- [Sessões de Checkout da Stripe](https://docs.stripe.com/api/checkout/sessions/list)
