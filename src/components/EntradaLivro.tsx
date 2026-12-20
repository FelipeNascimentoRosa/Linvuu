import { useEffect, useRef, useState } from 'react';
import { falar } from '../lib/audio';
import { analytics } from '../lib/analytics';

type Passo = [string, string, string, string];
type Amostra = { chamada: string; opcoes: [string,string]; passos: [Passo,Passo] };
export const amostras: Record<string, Amostra> = {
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

export function EntradaLivro({ id }: { id: string }) {
  const a = amostras[id];
  const [n, passo] = useState(0);
  const [escolha, escolher] = useState('');
  const [som, estado] = useState('');
  const audio = useRef<AbortController | null>(null);
  const foco = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => audio.current?.abort(), []);
  if (!a) return null;
  const [pergunta, certa, motivo, dica] = a.passos[n];
  const ok = escolha === certa;
  function medir(cta: 'livro_acerto'|'livro_tentativa'|'livro_audio'|'livro_concluido') {
    void analytics.capture('cta_clicked', { cta, study_language: id });
  }
  async function ouvir(texto: string) {
    audio.current?.abort();
    const controle = new AbortController();
    audio.current = controle;
    estado('Carregando áudio…');
    const resultado = await falar(texto, id, fonte => {
      if (!controle.signal.aborted) { estado(fonte === 'gravacao' ? 'Reproduzindo…' : 'Voz do navegador'); medir('livro_audio'); }
    }, controle.signal).catch(() => 'erro');
    if (!controle.signal.aborted) estado(resultado === 'erro' ? 'Não foi possível ouvir. Tente de novo ou continue lendo.' : '');
  }
  return <section className="lvr-treino" aria-labelledby="treino-livro">
    <div className="lvr-etapa"><span>Experimente grátis</span><span>{n + 1} de 2</span></div>
    <h2 id="treino-livro" ref={foco} tabIndex={-1}>{pergunta}</h2>
    {a.opcoes.map(o => <div key={o} className="lvr-par">
      <button type="button" aria-pressed={escolha === o} disabled={ok} onClick={() => {
        if (!escolha) medir('livro_tentativa');
        escolher(o);
        if (o === certa) medir(n ? 'livro_concluido' : 'livro_acerto');
      }}><span lang={id}>{o}</span>{escolha === o && (ok ? ' ✓' : ' ×')}</button>
      <button type="button" aria-label={'Ouvir ' + o} onClick={() => void ouvir(o)}>▶ Ouvir</button>
    </div>)}
    <small role="status">{som}</small>
    <div aria-live="polite">{escolha && <p><strong>{ok ? 'Acertou. ' : 'Tente de novo. '}</strong>{ok ? motivo : dica}</p>}</div>
    {ok && <button type="button" className="btn btn-ghost" onClick={() => {
      audio.current?.abort(); estado(''); escolher(''); passo(1-n); foco.current?.focus();
    }}>{n ? 'Praticar outra vez' : 'Agora troque a situação →'}</button>}
  </section>;
}
