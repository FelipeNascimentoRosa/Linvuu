import { homeText } from '../i18n/home.ts';
import { perguntasComerciais } from './perguntasComerciais.ts';

/** Perguntas que aparecem na página inicial. */
const perguntasHome = [
  ['Preciso saber alguma coisa para começar?', 'Não. Você pode começar do zero. As explicações são em português e a trilha apresenta o idioma passo a passo.'],
  ['Como posso conhecer as aulas?', 'As duas primeiras aulas de cada curso são gratuitas. Você pode experimentar antes de decidir pela assinatura.'],
  ['Quais cursos estão incluídos?', 'A assinatura atual dá acesso aos cursos da Linvuu. Antes de contratar, experimente as duas primeiras aulas de cada curso sem cartão.'],
  ['Quanto tempo preciso reservar?', 'As sessões são organizadas para cerca de 30 minutos. Você pode estudar no seu ritmo e voltar para continuar.'],
];

export function perguntasDaHome(codigo: 'pt-BR' | 'en'): [string, string][] {
  return [
    ...perguntasHome.map(([pergunta, resposta]): [string, string] => [homeText(pergunta, codigo), homeText(resposta, codigo)]),
    ...perguntasComerciais(codigo),
  ];
}
