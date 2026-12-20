export const etapas = ['A1 · Fundamentos e singular', 'A2 · Plural e movimento', 'B1 · Russo em contexto'];
const quadro = 'plural-possessivos-e-adjetivos-nos-6-casos';
const movimento = 'verbos-de-movimento-e-prefixos';
const reflexivos = 'aspecto-verbal-e-reflexivos';
export type Item = {
  etapa: number; tema: string; guia: string; tarefa: string; frase: string;
  opcoes: string[]; certa: number; motivo: string; montar?: boolean;
};
function q(etapa: number, tema: string, guia: string, tarefa: string, frase: string,
  opcoes: string[], certa: number, motivo: string): Item {
  return { etapa, tema, guia, tarefa, frase, opcoes, certa, motivo };
}
export const itens: Item[] = [
  q(0, 'Alfabeto', 'alfabeto-russo', 'Qual palavra se lê «nos», com som de S no fim?', '', ['СОН', 'НОС', 'НОТ'], 1, 'Н soa como N e С como S. Нос é nariz. Se inverter as letras, сон significa sono ou sonho.'),
  q(0, 'Gênero dos substantivos', 'genero-dos-substantivos', 'Qual destas palavras é feminina?', '', ['слова́рь', 'окно́', 'две́рь'], 2, 'Дверь (porta) é feminina. Словарь (dicionário) é masculino. O sinal brando sozinho não revela o gênero.'),
  q(0, 'Adjetivos', 'genero-dos-adjetivos', 'Você elogia uma foto bonita. Complete a frase.', 'Какая ___ фотография!', ['краси́вая', 'краси́вый', 'краси́вое'], 0, 'Фотография é feminina. O adjetivo acompanha o substantivo em gênero, número e caso.'),
  q(0, 'Nominativo singular', quadro, 'Quem chegou? Complete com “minha irmã”.', 'Приехала ___.', ['мою́ сестру́', 'моя́ сестра́', 'мое́й сестре́'], 1, 'A irmã pratica a ação. Mesmo depois do verbo, o sujeito fica no nominativo.'),
  q(0, 'Acusativo singular', 'caso-acusativo', 'Peça uma água sem gás.', 'Можно ___ без газа?', ['вода́', 'водо́й', 'во́ду'], 2, 'Você pede algo. Вода passa a воду no acusativo e a sílaba forte muda.'),
  q(0, 'Genitivo singular', 'genitivo-o-de-e-a-negacao', 'Diga que está sem ingresso.', 'У меня нет ___.', ['биле́та', 'биле́т', 'биле́ту'], 0, 'Depois de нет, aquilo que falta vai para o genitivo. Билет vira билета.'),
  q(0, 'Dativo singular', 'caso-dativo', 'Você está telefonando para sua mãe.', 'Я звоню ___.', ['ма́му', 'ма́мой', 'ма́ме'], 2, 'Звонить pede a pessoa no dativo. A pergunta é кому? (para quem?).'),
  q(0, 'Instrumental singular', 'caso-instrumental', 'Diga que toma chá com limão.', 'Я пью чай с ___.', ['лимо́на', 'лимо́ном', 'лимо́ну'], 1, 'С com sentido de companhia ou ingrediente pede instrumental. Лимон ganha -ом.'),
  q(0, 'Prepositivo singular', 'caso-prepositivo', 'Você já está na escola.', 'Я сейчас в ___.', ['шко́ле', 'шко́лу', 'шко́лой'], 0, 'Где? indica localização. В школе é na escola. В школу indica destino.'),
  q(1, 'Nominativo plural', quadro, 'Vários trens acabam de chegar.', 'На станцию прибыли ___.', ['поездо́в', 'поезда́', 'поезда́ми'], 1, 'Os trens são o sujeito. O plural de поезд no nominativo é поезда́.'),
  q(1, 'Genitivo plural', 'genitivo-plural-numeros-e-preposicoes', 'Peça cinco livros novos.', 'Мне нужно пять ___.', ['но́вых книг', 'но́вые кни́ги', 'но́вым кни́гам'], 0, 'Com пять nesta construção, tanto o adjetivo quanto o substantivo ficam no genitivo plural.'),
  q(1, 'Acusativo plural', 'caso-acusativo', 'Você encontra os novos alunos na estação.', 'Я встречаю ___ на вокзале.', ['но́вые студе́нты', 'но́вым студе́нтам', 'но́вых студе́нтов'], 2, 'Студенты são pessoas. Para seres animados no plural, o acusativo coincide com o genitivo.'),
  q(1, 'Dativo plural', 'caso-dativo', 'Você escreve aos amigos.', 'Я пишу ___.', ['друзья́ми', 'друзья́м', 'друзе́й'], 1, 'Друзьям indica os destinatários. No plural, procure as terminações -ам ou -ям.'),
  q(1, 'Instrumental plural', 'caso-instrumental', 'Você conversa com os vizinhos.', 'Я разговариваю с ___.', ['сосе́дями', 'сосе́дей', 'сосе́дям'], 0, 'С кем? pede instrumental. Соседи passa a соседями.'),
  q(1, 'Prepositivo plural', 'caso-prepositivo', 'A conversa é sobre viagens.', 'Мы говорим о ___.', ['путеше́ствиями', 'путеше́ствий', 'путеше́ствиях'], 2, 'О чём? introduz o assunto. Путешествия recebe -ях no prepositivo plural.'),
  q(1, 'A pé · agora', movimento, 'Você está a caminho de casa a pé, neste momento.', 'Я сейчас ___ домой пешком.', ['хожу́', 'иду́', 'е́ду'], 1, 'Идти descreve o percurso a pé em uma direção. Ехать supõe transporte.'),
  q(1, 'A pé · rotina', movimento, 'Toda sexta você costuma ir e voltar a pé.', 'По пятницам я ___ в бассейн пешком.', ['хожу́', 'е́зжу', 'иду́'], 0, 'Ходить descreve aqui o hábito de ir a pé e voltar, sem acompanhar um trajeto específico.'),
  q(1, 'Transporte · agora', movimento, 'Você está no ônibus a caminho do trabalho.', 'Я сейчас ___ на работу на автобусе.', ['иду́', 'е́зжу', 'е́ду'], 2, 'Ехать descreve o deslocamento em curso num veículo. A forma com я é е́ду.'),
  q(1, 'Transporte · rotina', movimento, 'Toda semana você vai de trem e volta.', 'Каждую неделю я ___ за город на поезде.', ['е́зжу', 'хожу́', 'е́ду'], 0, 'Ездить expressa aqui viagens habituais de ida e volta em transporte. A forma com я é е́зжу.'),
  q(2, 'Preposições · origem', 'genitivo-plural-numeros-e-preposicoes', 'Você acabou de voltar de uma exposição.', 'Я только что вернулся ___ выставки.', ['от', 'из', 'с'], 2, 'Para o evento, o par é на выставку (para a exposição) e с выставки (da exposição).'),
  q(2, 'Preposições · posição', 'caso-instrumental', 'Procure a farmácia entre o banco e a escola.', 'Аптека между ___.', ['ба́нком и шко́лой', 'ба́нка и шко́лы', 'ба́нку и шко́ле'], 0, 'Между pede aqui o instrumental dos dois pontos de referência.'),
  q(2, 'Verbos reflexivos', reflexivos, 'A reunião começa às nove. O sujeito é a reunião.', 'Собрание ___ в девять.', ['начина́ет', 'начина́ется', 'начина́ют'], 1, 'Мы начинаем собрание significa que iniciamos a reunião. Em Собрание начинается, o evento começa. O sufixo -ся tem vários usos.'),
  q(2, 'Vocabulário · compromisso', 'passado-e-futuro', 'O horário deixou de servir. Peça para remarcar a reunião para sexta.', 'Давайте ___ встречу на пятницу.', ['провести́', 'отмени́ть', 'перенести́'], 2, 'Перенести встречу é remarcar. Отменить é cancelar e провести é realizar.'),
  q(2, 'Vocabulário · transporte', movimento, 'O trem parte às nove e você ainda está longe. Como dizer que teme perder o trem?', 'Боюсь, я ___ на поезд.', ['опозда́ю', 'приеду́', 'переся́ду'], 0, 'Опоздать на поезд é chegar tarde demais para pegar o trem. Пересесть на поезд é fazer uma baldeação para o trem.'),
  { ...q(2, 'Produção guiada · consulta', 'caso-dativo', 'Monte “Quero marcar uma consulta com o médico”. Comece por Я хочу e termine com a pessoa.', '', ['к врачу́', 'Я хочу́', 'к врача́', 'записа́ться', 'записа́ть'], 0, 'Записаться к врачу combina o verbo em -ся com к e o dativo. A oração começa com Я хочу.'), montar: true },
  { ...q(2, 'Produção guiada · interesses', 'caso-instrumental', 'Monte “Minha irmã se interessa por história”. Use sujeito, verbo e complemento, nessa ordem.', '', ['исто́рию', 'интересу́ется', 'исто́рией', 'Моя́ сестра́', 'интересу́ет'], 0, 'Интересоваться pede o instrumental. Историей indica o assunto que interessa à sua irmã.'), montar: true },
];

export const sequencias: Record<string, number[]> = {
  'Produção guiada · consulta': [1, 3, 0],
  'Produção guiada · interesses': [3, 1, 2],
};
export type Resposta = 'acerto' | 'erro' | 'pulei';
export function proxima(h: Resposta[]) {
  const etapa = itens[h.length - 1]?.etapa;
  const terminou = h.length === itens.length;
  if (terminou) return 'fim';
  if (etapa === undefined || etapa === itens[h.length].etapa) return 'seguir';
  const bloco = h.filter((_, i) => itens[i].etapa === etapa);
  return bloco.filter(x => x === 'acerto').length * 3 < bloco.length * 2 ? 'pausa' : 'seguir';
}
export function revisao(h: Resposta[]) {
  return itens.filter((_, i) => i < h.length && h[i] !== 'acerto');
}

export function orientar(h: Resposta[]) {
  const pendentes = revisao(h);
  const par = (x: Item) => x.tema.replace(/ singular$/, ' plural');
  const recorrente = pendentes.find(x => x.tema.endsWith(' singular') &&
    pendentes.some(y => y.tema === par(x)));
  const base = pendentes.find(x => itens.indexOf(x) < 3);
  const prioridade = base ?? recorrente ?? pendentes[0];
  let pratica = '';
  if (prioridade) {
    if (base) {
      pratica = [
        'Leia СОН e НОС sem olhar a explicação. Depois escreva as duas palavras de memória.',
        'Combine дверь, словарь e окно com моя, мой ou моё. Confira o gênero no guia.',
        'Descreva uma foto, um livro e uma janela com красивый. Mude a terminação quando necessário.',
      ][itens.indexOf(base)];
    } else if (recorrente) {
      pratica = 'Este caso ficou pendente no singular e no plural. Retome a função do caso e diga a mesma frase primeiro com uma pessoa ou coisa, depois com várias.';
    } else if (prioridade.tema.endsWith(' plural')) {
      pratica = 'Volte à frase no singular e passe o grupo inteiro para o plural. Confira também a terminação do adjetivo quando houver.';
    } else if (prioridade.guia === movimento && prioridade.etapa === 1) {
      pratica = 'Conte como vai ao trabalho hoje e como costuma ir. Repita trocando o trajeto a pé pelo ônibus. Escolha entre идти, ходить, ехать e ездить.';
    } else if (prioridade.etapa === 2) {
      pratica = 'Explique que perdeu o trem, remarque sua consulta e indique onde fica a farmácia. Use três frases ligadas, sem ler as opções.';
    } else {
      pratica = 'Identifique a função do substantivo na frase. Troque-o por outra palavra do mesmo gênero e diga a nova frase sem consultar o modelo.';
    }
  }
  return { prioridade, pratica };
}
