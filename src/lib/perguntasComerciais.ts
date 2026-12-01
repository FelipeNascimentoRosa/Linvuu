import { FUNDADORES, PRECOS } from '../config/planos';

type Codigo = 'pt-BR' | 'en';

/**
 * Perguntas sobre condições comerciais da página inicial. Cada resposta usa só fatos já publicados na oferta
 * (src/config/planos.ts e src/config/oferta-publica.ts); os valores vêm das mesmas constantes que alimentam a seção de planos,
 * então um preço mudado lá muda aqui. No APK não há compras: a lista é vazia.
 * Texto já no idioma do domínio (.com.br em reais, .com em dólares); as perguntas gerais continuam em perguntasHome.ts.
 */
export function perguntasComerciais(codigo: Codigo): [string, string][] {
  if (import.meta.env?.VITE_ALVO === 'apk') return [];
  const P = PRECOS[codigo];
  if (codigo === 'en') {
    return [
      ['How does the annual plan work?', `Twelve months of access to every course for ${P.anual}, paid once. It does not renew automatically.`],
      ['Does the monthly plan renew by itself?', `Yes. The monthly plan costs ${P.mensal} a month and renews automatically. You can cancel in 2 clicks, any time.`],
      ['How does the refund work?', 'Every plan includes a full refund within 7 days.'],
      ['Do I need a card to try the free lessons?', 'No. The first two lessons of every course and the first two chapters of every book are free, with no card.'],
      ['Are the B1 and B2 books available yet?', 'Not yet. We are producing books for the B1 and B2 levels. The current books cover A1 and A2, with 2 free chapters each.'],
    ];
  }
  const lista: [string, string][] = [
    ['Como funciona o pagamento do plano anual?', `O plano Anual custa ${P.anual} em até 12× de ${P.anualMes} no cartão ou boleto, ou ${P.anualPix} à vista no Pix (${P.anualPixMes} por mês). É pagamento único, sem renovação automática.`],
    ['O plano mensal renova sozinho?', `Sim. O Mensal custa ${P.mensal} por mês, renova automaticamente e você cancela em 2 cliques na conta. O Linvuu Plus, ${P.plus} por mês, inclui todos os cursos e um encontro mensal ao vivo em grupo, e também cancela em 2 cliques.`],
    ['Como funciona o reembolso?', 'Você tem reembolso integral em até 7 dias.'],
    ['Preciso de cartão para testar as aulas grátis?', 'Não. As duas primeiras aulas de cada curso e os dois primeiros capítulos de cada livro são grátis, sem cartão.'],
  ];
  if (FUNDADORES) lista.push(['Ex-aluno da Udemy tem condição especial?', `Sim. Ex-alunos da Udemy usam o código ${FUNDADORES.codigo}: ${FUNDADORES.precoMes} por mês no plano Mensal, para sempre. O código vale até ${FUNDADORES.validade}.`]);
  lista.push(['Os livros dos níveis B1 e B2 já estão disponíveis?', 'Ainda não. Estamos produzindo os livros dos níveis B1 e B2. Os livros atuais cobrem o A1 e o A2, com 2 capítulos grátis em cada um.']);
  return lista;
}
