/** Dados do piloto 5.4.1 (primeira tela da Aula 1, Sessão 1): situação real, escolha com distratores pedagógicos,
 *  som verificado (MP3 público conferido) e transferência para nova frase. Só entra nos cursos piloto; demais usam abertura padrão. */
export interface PilotoAbertura {
  situacao: string;
  objetivo: string;
  frase: string;
  resposta: string;
  fraseCompleta: string;
  audioPrincipal: string;
  opcoes: readonly string[];
  erros: Record<string, string>;
  regra: string;
  varie: string;
  modelo: string;
  audioModelo?: string;
}

const PILOTOS: Record<string, PilotoAbertura> = {
  'en:pt': {
    situacao: 'Você entrou numa cafeteria.',
    objetivo: 'Como pede um suco de maçã?',
    frase: '_ juice, please.',
    resposta: 'Apple',
    fraseCompleta: 'Apple juice, please.',
    audioPrincipal: 'Apple juice, please.',
    opcoes: ['Apple', 'Orange', 'Water'],
    erros: {
      Orange: 'Orange é laranja. Para suco de maçã, use Apple.',
      Water: 'Water é água (não leva juice). Para suco de maçã, use Apple.',
    },
    regra: 'Apple = maçã. Em inglês, o sabor vem antes de juice (suco).',
    varie: 'E se fosse água? Troque Apple juice por Water.',
    modelo: 'Water, please.',
    audioModelo: 'Water, please.',
  },
  'br:en': {
    situacao: 'You walk into a Brazilian café at 9 AM.',
    objetivo: 'How do you greet João?',
    frase: '_!',
    resposta: 'Bom dia',
    fraseCompleta: 'Bom dia!',
    audioPrincipal: 'Bom dia!',
    opcoes: ['Bom dia', 'Boa tarde', 'Boa noite'],
    erros: {
      'Boa tarde': 'Boa tarde is for the afternoon (after noon). At 9 AM, use Bom dia.',
      'Boa noite': 'Boa noite is for evening or night. In the morning, use Bom dia.',
    },
    regra: 'Bom dia literally wishes a good day — used all morning until noon.',
    varie: 'What if it’s 3 PM? Replace dia with tarde.',
    modelo: 'Boa tarde',
    audioModelo: 'boa tarde',
  },
};

export function pilotoAbertura(idioma: string, dia: number | undefined, explicacao: string | undefined): PilotoAbertura | null {
  if (dia !== 1) return null;
  const exp = explicacao || (idioma === 'br' ? 'en' : 'pt');
  return PILOTOS[`${idioma}:${exp}`] ?? null;
}
