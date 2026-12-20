import { registrarCta } from '../lib/cta';
import { ctaValido } from '../config/ctas';
import { useAuth } from '../lib/AuthContext';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

type Passo = [string, string, string, string];
type Amostra = { chamada: string; opcoes: [string,string]; passos: [Passo,Passo] };
export const amostras: Record<string, Amostra> = {
  br: { chamada: 'What goes into pão de queijo? Listen for the two words in its name.', opcoes: ['queijo','pão'], passos: [
    ['At a bakery in Brazil, which word means “bread”?','pão','Pão means bread. Listen for the nasal ending ão.','Queijo means cheese. Try the word that ends in ão.'],
    ['Which word would you use for “cheese”?','queijo','Queijo begins with a k sound. The u in que is silent.','Pão means bread. Listen for the k sound at the start of queijo.']] },
  ru: { chamada: 'Стол ou стул? Uma letra muda o que você lê.', opcoes: ['стул','стол'], passos: [
    ['Qual palavra significa “mesa”?','стол','O о de стол soa como “ô” nesta palavra.','Стул significa cadeira. A letra у soa como “u”.'],
    ['Agora leia “cadeira” em voz alta. Qual é a palavra?','стул','A troca de о por у transforma стол em стул.','Стол é mesa. Procure a letra que tem som de “u”.']] },
  de: { chamada: 'Der ou das? Aprenda o artigo junto com a palavra.', opcoes: ['der Preis','das Zimmer'], passos: [
    ['Na recepção do hotel, você quer saber o preço. Qual expressão usa?','der Preis','Aprenda o par der Preis, “o preço”. Preis é masculino.','Das Zimmer é o quarto. Procure a palavra que começa com P.'],
    ['E como se diz “o quarto”?','das Zimmer','Zimmer é neutro em alemão, mesmo que “quarto” seja masculino em português.','Der Preis é o preço. O artigo de Zimmer é das.']] },
  fr: { chamada: 'Pain e vin têm o mesmo som no final?', opcoes: ['vin','pain'], passos: [
    ['Na padaria, qual palavra significa “pão”?','pain','Em pain, as letras ain formam um único som nasal.','Vin é vinho. Para pedir pão, comece com o som de p.'],
    ['Agora peça “vinho”. Qual palavra você usaria?','vin','O in de vin e o ain de pain soam iguais. Ouça as duas palavras de novo.','Pain é pão. Em vin, o som inicial é o de v.']] },
  en: { chamada: 'Como pedir para levar sem traduzir palavra por palavra?', opcoes: ['To go, please.','Thank you very much.'], passos: [
    ['O café é para levar. O que você diz no balcão?','To go, please.','Nesse pedido, to go significa “para levar”.','Essa frase agradece. Para dizer que vai levar o café, use to go.'],
    ['Você recebeu o café. Como agradece?','Thank you very much.','Thank you very much significa “muito obrigado” ou “muito obrigada”.','To go indica que o pedido é para levar. Procure a expressão de agradecimento.']] },
  it: { chamada: 'Come sta ou come stai? A diferença está em quem você cumprimenta.', opcoes: ['Come sta?','Come stai?'], passos: [
    ['Você encontra um amigo próximo. Como pergunta se ele está bem?','Come stai?','Com tu, a forma é stai. Ouça o i no fim.','Come sta? é a forma de tratamento formal nesta situação.'],
    ['Agora você cumprimenta uma cliente usando Lei. Como pergunta?','Come sta?','Com Lei, use sta. A mudança está no verbo.','Stai acompanha tu. Com Lei, retire o i final.']] },
  es: { chamada: 'Para dizer a idade em espanhol, você usa ser ou tener?', opcoes: ['Soy estudiante','Tengo veintiún años.'], passos: [
    ['Como você diz que tem 21 anos?','Tengo veintiún años.','Use tengo para a idade. Antes de años, veintiuno vira veintiún.','Soy estudiante significa “sou estudante”. Para a idade, use tener.'],
    ['Agora diga que você é estudante.','Soy estudiante','Soy é a forma de ser para yo. Aqui o artigo é dispensável.','Tengo veintiún años informa a idade. Para se apresentar como estudante, use soy.']] },
};

const producao: Record<string, [string,string,string]> = {
  ru: ['Diga “uma mesa e uma cadeira” em russo.', 'Use и para ligar as palavras.', 'Стол и стул.'],
  de: ['Pergunte “Onde fica o quarto?” em alemão.', 'Comece com Wo ist e inclua o artigo.', 'Wo ist das Zimmer?'],
  en: ['Peça um café para levar, com gentileza.', 'Comece com A coffee e acrescente o que praticou.', 'A coffee to go, please.'],
  es: ['Apresente-se como estudante de 21 anos.', 'Ligue as duas ideias com y.', 'Soy estudiante y tengo veintiún años.'],
  it: ['Pergunte à senhora Rossi como ela está.', 'Use a forma de cortesia e chame-a de signora Rossi.', 'Come sta, signora Rossi?'],
  fr: ['Peça pão e vinho em francês.', 'Use du antes de cada alimento e et para ligar os dois.', 'Du pain et du vin, s’il vous plaît.'],
  br: ['Order one cheese bread in Portuguese.', 'Start with um, connect bread and cheese with de, then add por favor.', 'Um pão de queijo, por favor.'],
};

export function EntradaLivro({ id }: { id: string }) {
  const a = amostras[id];
  const [modo, definirModo] = useState<'apoio'|'variar'>('apoio');
  const [etapa, mudar] = useState<'escolha'|'falar'|'modelo'|'fim'>('escolha');
  const [n, passo] = useState(0);
  const [escolha, escolher] = useState('');
  const { carregando } = useAuth();
  const [pedido, solicitar] = useState<{ texto: string } | null>(null);
  const [som, estado] = useState('');

  const foco = useRef<HTMLHeadingElement>(null);

  const en = id === 'br';

  function medir(cta: 'livro_sem_ajuda'|'livro_com_ajuda'|'livro_acerto'|'livro_concluido') {
    void analytics.capture('cta_clicked', { cta, page: 'book', study_language: id });
  }
  function contar(acao: 'inicio'|'exemplo') {
    const chave = 'livro_' + acao + '_' + id;
    if (analytics.choice() === 'yes' && ctaValido(chave)) registrarCta(chave);
  }
  // A primeira resolução de auth interrompe o player compartilhado. Só iniciar depois dela.
  // Um segundo toque substitui o pedido, e a saída da tela aborta o som em curso.
  useEffect(() => {
    if (!pedido || carregando) return;
    const controle = new AbortController();
    void falar(pedido.texto, id, fonte => {
      if (controle.signal.aborted) return;
      estado(fonte === 'gravacao' ? (en ? 'Playing…' : 'Reproduzindo…') : (en ? 'Browser voice' : 'Voz do navegador'));
      void analytics.capture('cta_clicked', { cta: 'livro_audio', page: 'book', study_language: id });
    }, controle.signal).catch(() => 'erro').then(resultado => {
      if (controle.signal.aborted) return;
      estado(resultado === 'erro' ? (en ? 'Audio unavailable. Try again or keep reading.' : 'Não foi possível ouvir. Tente de novo ou continue lendo.') : '');
      solicitar(null);
    });
    return () => controle.abort();
  }, [pedido, carregando, en, id]);
  if (!a) return null;
  const [pergunta, certa, motivo, dica] = a.passos[n];
  const [tarefa, pista, exemplo] = producao[id];
  const ok = escolha === certa;
  return <section className="lvr-treino" aria-labelledby="treino-livro">
    <div className="lvr-etapa"><span>{en ? 'Try it free' : 'Experimente grátis'}</span><span>{etapa === 'escolha' ? n + 1 : 3} / 3</span></div>
    <h2 id="treino-livro" ref={foco} tabIndex={-1}>{etapa === 'escolha' ? pergunta : tarefa}</h2>
    {etapa !== 'escolha' ? <>
      <p>{pista}</p>
      {etapa === 'falar' ? <button type="button" className="btn btn-ghost" onClick={() => {
        mudar('modelo'); contar('exemplo'); foco.current?.focus();
      }}>{en ? 'Say it aloud, then compare' : 'Fale em voz alta e confira'}</button> : <>
        <p lang={en ? 'pt-BR' : id} className="lvr-modelo">{exemplo}</p>
        {etapa === 'modelo' ? <>
          <p>{en ? 'How did it go before you saw the example?' : 'Como foi antes de ver o exemplo?'}</p>
          <div className="lvr-retorno">{[true,false].map(sozinho => <button key={String(sozinho)} className="btn btn-ghost" type="button" onClick={() => {
            medir(sozinho ? 'livro_sem_ajuda' : 'livro_com_ajuda');
            definirModo(sozinho ? 'variar' : 'apoio'); mudar('fim'); foco.current?.focus();
          }}>{sozinho ? (en ? 'I said it' : 'Consegui falar') : (en ? 'I needed the example' : 'Precisei do exemplo')}</button>)}</div>
        </> : <div className="lvr-retorno">
          <Link className="btn btn-ghost" data-cta="livro_aula" state={{ livro: id, modo }} to={'/curso/'+id+'/dia/1'}>{modo === 'apoio' ? (en ? 'Lesson 1 with a hint →' : 'Aula 1 com pista →') : (en ? 'Try a new version in lesson 1 →' : 'Variar a frase na aula 1 →')}</Link>
          <button type="button" className="btn btn-ghost" onClick={() => { passo(0); mudar('escolha'); foco.current?.focus(); }}>{en ? 'Try again' : 'Praticar outra vez'}</button>
        </div>}
      </>}
    </> : <>
    {a.opcoes.map(o => <div key={o} className="lvr-par">
      <button type="button" aria-pressed={escolha === o} disabled={ok} onClick={() => {
        if (!escolha && n === 0) contar('inicio');
        escolher(o);
        if (o === certa) medir(n ? 'livro_concluido' : 'livro_acerto');
      }}><span lang={en ? 'pt-BR' : id}>{o}</span>{escolha === o && (ok ? ' ✓' : ' ×')}</button>
      <button type="button" aria-label={(en ? 'Listen to ' : 'Ouvir ') + o} onClick={() => { estado(en ? 'Loading…' : 'Carregando áudio…'); solicitar({ texto: o }); }}>▶ {en ? 'Listen' : 'Ouvir'}</button>
    </div>)}
    <small role="status">{som}</small>
    <div aria-live="polite">{escolha && <p><strong>{ok ? (en ? 'Correct. ' : 'Acertou. ') : (en ? 'Try again. ' : 'Tente de novo. ')}</strong>{ok ? motivo : dica}</p>}</div>
    {ok && <button type="button" className="btn btn-ghost" onClick={() => {
      solicitar(null); estado(''); escolher(''); if (n) mudar('falar'); else passo(1); foco.current?.focus();
    }}>{n ? (en ? 'Speak without choices →' : 'Agora sem alternativas →') : (en ? 'Next situation →' : 'Agora troque a situação →')}</button>}
    </>}
  </section>;
}
