import { useRef, useState } from 'react';
import { casos, chaves, plurais, formas, guias, palavra, trilhas } from '../lib/casosRu';

const passos = ['Função', 'Singular', 'Plural'];
const perguntas = ['Qual é o papel do trecho destacado?', 'Complete a frase no singular.', 'Agora passe para o plural.'];
const ordem = (t: number) => casos.map((_, c) => 6 * t + c);
const misturar = (ids: number[]) => {
  const copia = [...ids];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

function Frase({ molde, grupo }: { molde: string; grupo: string }) {
  const [antes, depois] = molde.split('_');
  return <p className="caso-frase" lang="ru">{antes}{grupo.split(' ').map((parte, i) => {
    const [base, fim] = parte.split('|');
    return <span key={parte}>{i > 0 && ' '}{!antes && !i ? base[0].toUpperCase() + base.slice(1) : base}<mark>{fim}</mark></span>;
  })}{depois}</p>;
}

function finais(grupo: string) {
  return grupo.split(' ').map(p => p.split('|')[1]).map((f, i) => (i ? 'Substantivo ' : 'Adjetivo ') + (f ? '−' + f : '∅')).join(' · ');
}

export default function CasosRusso() {
  const [fila, definir] = useState<number[]>([]);
  const [historico, salvar] = useState<boolean[]>([]);
  const [escolha, marcar] = useState<number>();
  const [ordens, ordenar] = useState<number[][]>([]);
  const topo = useRef<HTMLHeadingElement>(null);
  const retorno = useRef<HTMLDivElement>(null);
  const n = historico.length;
  const passo = n % 3;
  const pos = Math.floor(n / 3);
  const id = fila[pos];
  const t = Math.floor(id / 6);
  const c = id % 6;
  const cena = trilhas[t]?.cenas[c];
  const feito = escolha !== undefined;
  const fim = fila.length > 0 && !cena;
  const erradas = fila.filter((_, i) => historico.slice(i * 3, i * 3 + 3).includes(false));
  const opcoes = !cena ? [] : passo === 0 ? [cena.papel, ...cena.outras] : formas(t, c, passo - 1);
  const [antes, foco, depois] = (passo === 2 ? plurais[t][c] : cena?.pt)?.split('_') ?? [];
  const focar = () => requestAnimationFrame(() => topo.current?.focus());
  function iniciar(ids: number[]) {
    definir(ids);
    salvar([]);
    marcar(undefined);
    ordenar(Array.from({ length: ids.length * 3 }, () => misturar([0, 1, 2])));
    focar();
  }
  function responder(i: number) {
    marcar(i);
    requestAnimationFrame(() => retorno.current?.focus());
  }
  function seguir() {
    salvar([...historico, escolha === 0]);
    marcar(undefined);
    focar();
  }
  const titulo = cena ? perguntas[passo] : fim ? 'Seu mapa dos casos' : 'A mesma palavra, seis funções';
  return <section id="casos-russos" className="ru-diag ru-lab caso-ru" aria-labelledby="caso-titulo">
    <div className="caso-topo">
      <small>Simulador dos seis casos{cena && ' · Situação ' + (pos + 1) + ' de ' + fila.length}</small>
      <ol>{passos.map((nome, i) => <li key={nome} aria-current={cena && i === passo ? 'step' : undefined}>
        {cena && i < passo ? '✓' : i + 1} {nome}
      </li>)}</ol>
      <h2 ref={topo} tabIndex={-1} id="caso-titulo">{titulo}</h2>
    </div>
    {!fila.length && <>
      <p>Descubra o papel da palavra em português. Depois faça o adjetivo e o substantivo concordarem em russo. Escolha um grupo para percorrer os seis casos.</p>
      <div className="caso-menu">{trilhas.map((trilha, i) => <button key={trilha.nome} onClick={() => iniciar(ordem(i))}>
        <b>{trilha.nome}</b><span lang="ru">{palavra(trilha.cenas[0].formas[0])}</span><small>{trilha.tipo}</small>
      </button>)}</div>
      <button className="ru-link" onClick={() => iniciar(misturar(trilhas.flatMap((_, i) => ordem(i))))}>Misturar as 24 situações</button>
    </>}
    {cena && <>
      <p className="caso-pt">{antes}<mark>{foco}</mark>{depois}</p>
      {passo > 0 && <>
        <b>{casos[c]} · {chaves[t][c]}</b>
        <p>Forma de referência · <span lang="ru">{palavra(trilhas[t].cenas[0].formas[0])}</span></p>
        {!feito && <p className="caso-frase" lang="ru">{cena.frases[passo - 1].replace('_', '_____')}</p>}
      </>}
      <div className="ru-escolha" role="group" aria-labelledby="caso-titulo">
        {ordens[n].map(i => <button key={i} disabled={feito} lang={passo ? 'ru' : 'pt-BR'}
          className={feito && !i ? 'caso-certa' : escolha === i ? 'caso-erro' : ''}
          onClick={() => responder(i)}>{feito && !i ? '✓ ' : escolha === i ? '× ' : ''}{opcoes[i]}</button>)}
      </div>
      {feito && <div className="ru-retorno" tabIndex={-1} ref={retorno}>
        <strong>{escolha === 0 ? 'Você acertou' : 'Vamos rever'} · {casos[c]}</strong>
        {!passo ? <p><b>{chaves[t][c]}</b> O trecho em destaque responde a essa pergunta.</p> : <>
          {escolha !== 0 && <p>A forma escolhida corresponde a {casos.filter((_, k) =>
            palavra(trilhas[t].cenas[k].formas[passo - 1]) === opcoes[escolha]).join(' ou ').toLowerCase()} {passo === 1 ? 'no singular' : 'no plural'}.</p>}
          {cena.formas.slice(0, passo).map((grupo, i) => <div className="caso-linha" key={i}>
            <b>{passos[i + 1]}</b><br/><small>{finais(grupo)}</small>
            <Frase molde={cena.frases[i]} grupo={grupo} />
          </div>)}
          {cena.formas.slice(0, passo).some(f => f.endsWith('|')) && <p>∅ indica uma terminação zero. Nada é acrescentado ao radical.</p>}
          {passo === 2 && <p>{cena.regra}</p>}
          {passo === 2 && <details><summary>Consultar os seis casos deste grupo</summary>
            {trilhas[t].cenas.map((x, i) => <p key={i}><b>{casos[i]}</b><br/><span lang="ru">{x.formas.map(palavra).join(' → ')}</span></p>)}
          </details>}
        </>}
        <button className="btn btn-primary" onClick={seguir}>{passo === 0 ? 'Formar o singular' : passo === 1 ? 'Passar ao plural' : pos + 1 === fila.length ? 'Ver resultado' : 'Próxima situação'}</button>
      </div>}
      {pos > 0 && <details><summary>Encerrar antes do fim</summary><button className="ru-link" onClick={() => {
        definir(fila.slice(0, pos)); salvar(historico.slice(0, pos * 3)); marcar(undefined); focar();
      }}>Ver resultado das situações concluídas ({pos})</button></details>}
    </>}
    {fim && <>
      {passos.map((nome, i) => <p className="ru-faixa" key={nome}><b>{nome}</b>Acertos · {historico.filter((ok, k) => ok && k % 3 === i).length} de {fila.length}</p>)}
      {erradas.length ? <>
        <p>Volte às frases que pedem atenção. Os links abrem os guias da Linvuu.</p>
        {erradas.map(e => <p key={e}><a href={'/gramatica/ru/' + guias[e % 6]}>{casos[e % 6]} · {trilhas[Math.floor(e / 6)].nome}</a> · {passos.filter((_, k) => !historico[fila.indexOf(e) * 3 + k]).join(', ')}</p>)}
        <button className="btn btn-primary" onClick={() => iniciar(erradas)}>Rever só as dificuldades ({erradas.length})</button>
      </> : <p>Agora troque o substantivo de uma frase por outro do mesmo gênero e diga as duas versões sem consultar a tabela.</p>}
      <p><button className="ru-link" onClick={() => iniciar([])}>Escolher outro grupo</button></p>
    </>}
  </section>;
}
