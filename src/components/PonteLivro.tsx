import { useState } from 'react';
import { analytics } from '../lib/analytics';
import { registrarCta } from '../lib/cta';
import '../livros.css';

type Questao = [pedido: string, frase: string, certa: string, outra: string, pista: string, explicacao: string];
type Modo = 'apoio' | 'variar';
const pratica: Record<string, Record<Modo, Questao>> = {
  ru: {
    apoio: ['Complete “uma mesa e uma cadeira”.', 'Стол и ___.', 'стул', 'стол', 'A cadeira tem a letra у, com som de “u”.', 'Стол é mesa. Стул é cadeira. A ordem das palavras acompanha a do pedido.'],
    variar: ['Agora diga “uma cadeira e uma mesa”, nessa ordem.', '___ и стол.', 'Стул', 'Стол', 'Troque a primeira vogal de стол por у.', 'Стул vem primeiro porque você começou pela cadeira. И liga as palavras.'],
  },
  de: {
    apoio: ['Pergunte onde fica o quarto.', 'Wo ist ___ Zimmer?', 'das', 'der', 'Aprenda o par das Zimmer.', 'Zimmer é neutro. Aqui você pergunta onde está o quarto, por isso usa das Zimmer.'],
    variar: ['Em vez do quarto, pergunte onde está o preço.', 'Wo ist ___ Preis?', 'der', 'das', 'Preis é masculino.', 'O artigo acompanha o substantivo. Das Zimmer vira der Preis, e Wo ist continua igual.'],
  },
  fr: {
    apoio: ['Peça pão e vinho, nessa ordem.', 'Du ___ et du vin, s’il vous plaît.', 'pain', 'vin', 'Pão começa com p nos dois idiomas.', 'Pain é pão e vin é vinho. Aqui, du indica uma quantidade indefinida de cada um.'],
    variar: ['O pão acabou. Peça somente vinho.', 'Du ___, s’il vous plaît.', 'vin', 'pain', 'A palavra começa com o mesmo som de “vinho”.', 'Você retirou du pain et da frase. Du vin já basta para pedir vinho.'],
  },
  en: {
    apoio: ['Complete o pedido de café para levar.', 'A coffee ___, please.', 'to go', 'for here', 'Para levar é to go.', 'To go indica que você vai levar o café. For here indica que vai ficar.'],
    variar: ['Mudou de ideia e vai tomar o café no local. Como responde ao atendente?', '___, please.', 'For here', 'To go', 'Here significa “aqui”.', 'For here é para consumir no local. To go é para levar.'],
  },
  it: {
    apoio: ['Cumprimente a senhora Rossi usando Lei.', 'Come ___, signora Rossi?', 'sta', 'stai', 'Na forma de cortesia, retire o i final.', 'Com Lei, use sta. A forma stai acompanha tu.'],
    variar: ['Agora fale com Luca, seu amigo, usando tu.', 'Come ___, Luca?', 'stai', 'sta', 'Com tu, a forma termina em i.', 'Você mudou a pessoa com quem fala. Come sta? passa a Come stai?'],
  },
  es: {
    apoio: ['Diga que tem 21 anos.', 'Tengo ___ años.', 'veintiún', 'veintiuno', 'Antes de años, retire o o final e marque o acento no ú.', 'Antes do masculino años, veintiuno se reduz a veintiún.'],
    variar: ['Responda à pergunta sobre sua idade sem repetir años.', 'Tengo ___.', 'veintiuno', 'veintiún', 'Sem o substantivo, use o número inteiro.', 'Com años, diga veintiún años. Sem ele, diga veintiuno.'],
  },
  br: {
    apoio: ['Order one cheese bread.', 'Um pão ___ queijo, por favor.', 'de', 'e', 'Use de to connect the words in the name of this snack.', 'Pão de queijo is one snack. Pão e queijo means bread and cheese.'],
    variar: ['Ask for bread and cheese as two separate items.', 'Pão ___ queijo, por favor.', 'e', 'de', 'Use the Portuguese word for “and”.', 'E means “and”. With de, you would be asking for pão de queijo, a cheese bread.'],
  },
};

export default function PonteLivro({ id, modo, seguir }: { id: string; modo: Modo; seguir: () => void }) {
  const apoio = modo === 'apoio';
  const en = id === 'br';
  const [pistaAberta, abrir] = useState(apoio);
  const [resposta, responder] = useState('');
  const [pedido, frase, certa, outra, pista, explicacao] = pratica[id][modo];
  const correto = resposta === certa;
  const opcoes = ['de','es','br'].includes(id) === apoio ? [outra,certa] : [certa,outra];
  const titulo = apoio ? (en ? 'Try it with a hint' : 'Retome com uma pista') : (en ? 'Try a different order' : 'Mude uma parte da frase');
  return <section className="ponte-livro" data-modo={modo} aria-labelledby="ponte-titulo">
    <small>{en ? 'From your book' : 'Do seu livro'}</small>
    <h1 id="ponte-titulo">{titulo}</h1>
    <p>{pedido}</p>
    <p className="ponte-frase" lang={en ? 'pt-BR' : id}>{correto ? frase.replace('___', certa) : frase}</p>
    {!correto && <div className="ponte-opcoes">{opcoes.map(opcao =>
      <button type="button" key={opcao} lang={en ? 'pt-BR' : id} aria-pressed={resposta === opcao} onClick={() => {
        if (!resposta && analytics.choice() === 'yes') registrarCta('ponte_tentativa');
        responder(opcao);
        if (opcao !== certa) abrir(true);
      }}>{opcao}</button>)}</div>}
    <div role="status">
      {correto ? <p><strong>{en ? 'That works. ' : 'Acertou. '}</strong>{explicacao}</p> :
        pistaAberta && <p>{resposta && <strong>{en ? 'Try again. ' : 'Tente de novo. '}</strong>}{pista}</p>}
    </div>
    {!pistaAberta && !correto && <button type="button" className="ponte-pular" onClick={() => abrir(true)}>{en ? 'Show a hint' : 'Ver uma pista'}</button>}
    <button type="button" data-seguir className={correto ? 'btn btn-primary' : 'ponte-pular'} onClick={() => {
      if (analytics.choice() === 'yes') registrarCta(correto ? 'ponte_continuar' : 'ponte_pular');
      seguir();
    }}>{correto ? (en ? 'Continue lesson 1 →' : 'Continuar a aula 1 →') : (en ? 'Skip to the lesson' : 'Ir direto para a aula')}</button>
  </section>;
}
