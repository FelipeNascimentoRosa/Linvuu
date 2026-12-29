import { AULAS_GRATIS, precosDo } from '../config/planos.ts';

type PerguntaAssinatura = { pergunta: string; resposta: string; comEmail?: true };

export function perguntasDaAssinatura(codigo: 'pt-BR' | 'en'): { titulo: string; itens: PerguntaAssinatura[] } {
  const precos = precosDo(codigo);
  if (codigo === 'en') {
    return {
      titulo: 'Questions about the subscription',
      itens: [
        { pergunta: 'Can I try it without a card?', resposta: `The first ${AULAS_GRATIS} lessons of every course are free, with no card required.` },
        { pergunta: 'What does the subscription include?', resposta: 'You get self-study access to Brazilian Portuguese, Spanish, French, German and Russian with explanations in English. Use the books to check a rule, then practise it with dialogues and exercises.' },
        { pergunta: 'Will I meet a teacher?', resposta: 'The subscription covers independent study. Private Russian lessons with Felipe are arranged separately and taught in Portuguese.' },
        { pergunta: 'How do I practise speaking?', resposta: 'Listen to a synthetic voice, pause and answer. The first lesson lets you compare your own reply with examples. It does not record or grade your pronunciation.' },
        { pergunta: 'What currency are the prices in?', resposta: `US dollars: ${precos.mensal} a month or ${precos.anual} for 12 months, paid by card.` },
        { pergunta: 'Is paying safe?', resposta: 'Payment is processed by Stripe. Linvuu never sees or stores your card number.' },
        { pergunta: 'What if I do not like it?', resposta: 'You get a full refund within 7 days. Write to', comEmail: true },
        { pergunta: 'How do I cancel?', resposta: 'The monthly plan can be cancelled any time with the manage button on this page. The 12-month plan is a one-time payment and does not renew.' },
      ],
    };
  }
  return {
    titulo: 'Dúvidas sobre a assinatura',
    itens: [
      { pergunta: 'É seguro pagar?', resposta: 'O pagamento é processado pela Stripe, que também cuida do cartão. A Linvuu não vê nem guarda o número do seu cartão.' },
      { pergunta: 'E se eu não gostar?', resposta: 'Você tem reembolso integral em até 7 dias. É só escrever para', comEmail: true },
      { pergunta: 'Como cancelo?', resposta: 'Nos planos Mensal e Plus, pelo botão de gerenciar nesta página ou em /conta, quando quiser. O plano Anual de 12 meses é pagamento único: não renova sozinho.' },
      { pergunta: 'Posso experimentar sem cartão?', resposta: `As ${AULAS_GRATIS} primeiras aulas de cada curso são gratuitas, sem cartão.` },
      { pergunta: 'Como funcionam o Pix e o parcelamento?', resposta: `Você pode parcelar o plano anual em até 12× de ${precos.anualMes} (${precos.anual}) no cartão ou pagar à vista no Pix por ${precos.anualPix}.` },
    ],
  };
}
