import {LessonJourney} from './LessonJourney';
import {FirstReply} from './FirstReply';
import {openings} from '../../lib/aula/firstReply';
import { gruposDoCurso } from '../../lib/content';
import { Memoria, Retomada, useDificuldade } from './Memoria';
import { Laboratorio } from './Laboratorio';
import { Retrato } from './Retrato';
import { Disco, Oficina, useEstudio } from './PraticaAtiva';
import { opcoesDeSentido } from '../../lib/aula/sentidos';
import { Janela } from './Janela';
/** Player da aula em ciclos curtos (Web). Mesmo conteúdo da sessão, organizado em etapas pequenas:
 *  abertura → escuta ativa → [passo de teoria → exercícios] → séries → fala → fechamento conectado à revisão e ao livro.
 *
 *  Acessibilidade desde a construção (WCAG 2.2 AA):
 *  - tudo opera por teclado (Tab, Enter, Espaço); ao mudar de etapa o foco vai para o título da etapa;
 *  - revelar o significado usa botão nativo com `aria-expanded`; a resposta aparece numa região `aria-live="polite"`;
 *  - todo trecho no idioma estudado leva `lang`; alvos de toque com no mínimo 44×44 px; cores só de `tokens.css`. */
import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Exercicio, Palavra, SessaoAula } from '../../lib/aulas';
import { LOCALE } from '../../i18n';
import { CAPITULOS_GRATIS, caminhoLivro, livroDoSite } from '../../lib/livros';
import { chaveSessao, lerSessao, salvarSessao } from '../../lib/progresso';
import { EVENTO_VELOCIDADE_AUDIO, definirVelocidadeAudio, falar, lerVelocidadeAudio, parar, temMp3Publico, temVoz, type VelocidadeAudio } from '../../lib/audio';
import { carregarAula } from '../../lib/content';
import { useAuth } from '../../lib/AuthContext';
import { analytics } from '../../lib/analytics';
import { textos } from '../../lib/textos';
import { montarRoteiro, objetivoCurto, primeiraEtapaPendente, type Etapa } from '../../lib/aula/roteiro';
import { pilotoAbertura, pilotoFase2, type PilotoAbertura } from '../../lib/aula/piloto541';
import { palavrasComoExercicios } from '../../lib/aula/itensRevisaveis';
import { SEM_REGISTRO, registrarSessao, type ResultadosSessao, type ResumoRegistro } from '../../lib/aula/registroFinal';
import { gravarSalvoCiclos, lerSalvoCiclos } from '../../lib/aula/ciclosSalvo';
import { dataLonga, textosCiclos } from '../../lib/aula/textosCiclos';
import { concluirDia } from '../AreaAluno';
import { Audio, Conteudo, Exercicios, Gramatica, Narrar } from '../Sessao';
import css from './SessaoCiclos.module.css';

export interface PropsSessaoCiclos {
  sessao: SessaoAula; idioma: string; aula: number; dia?: number; proximo?: string; nomeIdioma?: string; explicacao?: string;
  /** quantas sessões tem a aula (a última leva à próxima aula) */
  sessoesDaAula?: number; compacta?: boolean;
}

const html = (idioma: string) => (idioma === 'br' ? 'pt-BR' : idioma);


/** Marca o trecho «entre aspas» (idioma estudado) com `lang`, para o leitor de tela trocar de voz. */
function TextoComIdioma({ texto, idioma }: { texto: string; idioma: string }) {
  return <>{texto.split(/(«[^»]+»)/).map((parte, i) => (parte.startsWith('«') ? <q key={i} lang={html(idioma)} className={css.estrangeiro}>{parte}</q> : <Fragment key={i}>{parte}</Fragment>))}</>;
}

function CartaoEvocacao({ palavra, idioma, nota, aoNota }: { palavra: Palavra; idioma: string; nota: boolean | undefined; aoNota: (ok: boolean) => void }) {
  const C = textosCiclos();
  const en = LOCALE.codigo === 'en';
  const id = useId();
  const [aberto, setAberto] = useState(false);
  return (
    <li className={css.cartao}>
      <div className={css.termoLinha}>
        <span className={css.palavra} lang={html(idioma)}>{palavra.ru}</span>
        <Audio texto={palavra.audio ?? palavra.ru} idioma={idioma} />
        {palavra.translit && <span className={css.translit}>{palavra.translit}</span>}
      </div>
      {!aberto && (
        <p className={css.evocacaoConvite}>
          {en ? 'Try recalling the meaning before opening the answer.' : 'Tente lembrar o sentido antes de abrir a resposta.'}
        </p>
      )}
      <button type="button" className={css.revelar} aria-expanded={aberto} aria-controls={id} onClick={() => setAberto((a) => !a)}>
        {aberto ? C.esconder : C.revelar}<span className="sr-only">: {palavra.ru}</span>
      </button>
      <div id={id} role="status" aria-live="polite">
        {aberto && (
          <>
            <p className={css.significado}>{palavra.pt}</p>
            <p className={css.autoavaliacaoTag}>{en ? "Self-check (does not count as independent recall)" : "Autoavaliação (não conta como evocação independente)"}</p>
            <div className={css.nota} role="group" aria-label={`${C.comoFoi} ${palavra.ru}`}>
              <button type="button" aria-pressed={nota === true} onClick={() => aoNota(true)}>{C.lembrei}</button>
              <button type="button" data-rever="" aria-pressed={nota === false} onClick={() => aoNota(false)}>{C.rever}</button>
            </div>
          </>
        )}
      </div>
    </li>
  );
}

function EstrelaPiloto({ feliz }: { feliz: boolean }) {
  return (
    <svg aria-hidden="true" className={`${css.pilotoEstrela} ${feliz ? css.pilotoEstrelaFeliz : ''}`} viewBox="0 0 100 90" fill="none">
      <path d="M5 32l24 6M3 51l19-2M14 68l13-8" stroke="#72efc2" strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(12 56 45)">
        <path d="M52 9Q57 0 63 10L73 28L92 32Q101 34 94 42L80 56L82 76Q83 84 74 80L56 71L36 80Q27 84 29 74L32 55L19 41Q12 33 22 31L42 28Z" fill="#ffcd54" stroke="#fff2ac" strokeWidth="3" />
        <path d={feliz ? 'M40 44q4-9 8 0M64 44q4-9 8 0' : 'M44 39v6M68 39v6'} stroke="#123637" strokeWidth="5" strokeLinecap="round" />
        <path d="M50 51q6 9 13 0" stroke="#123637" strokeWidth="3" strokeLinecap="round" />
        <path d="M36 50h5M72 50h5" stroke="#eb7945" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function normalizarTentativa(frase: string) {
  return frase.normalize('NFC').toLowerCase().replace(/[.,!?¡¿]/g, '').trim().replace(/\s+/g, ' ');
}

function AberturaPiloto({ piloto, idioma, jaAcertou, aoAcertar }: { piloto: PilotoAbertura; idioma: string; jaAcertou: boolean; aoAcertar: () => void }) {
  const C = textosCiclos();
  const dificuldade = useDificuldade('abertura');
  const [escolha, setEscolha] = useState(() => (jaAcertou ? piloto.resposta : ''));
  const mediu = useRef<{ som?: boolean; acerto?: boolean; transf?: boolean }>({});
  const certo = escolha === piloto.resposta;
  const en = LOCALE.codigo === 'en';
  const [tentativa, escrever] = useState('');
  const [comparou, comparar] = useState(false);
  const [consultou, consultar] = useState(false);
  const coincide = comparou && normalizarTentativa(tentativa) === normalizarTentativa(piloto.modelo);
  const retorno = useRef<HTMLParagraphElement>(null);
  const [inicio, fim] = piloto.frase.split('_');
  const [falhaImagem, marcarFalha] = useState(false);
  const cafe = !falhaImagem && ['en', 'br', 'es'].includes(idioma);
  const { som, ouvir, alternar, encerrar, repetindo } = useEstudio(piloto.audioPrincipal, idioma, () => {
    if (!mediu.current.som) { mediu.current.som = true; void analytics.capture('audio_played', { study_language: idioma }); void analytics.capture('cta_clicked', { cta: 'abertura_ouvir', study_language: idioma, lesson: 1 }); }
  });
  return (
    <div className={css.piloto} data-acerto={certo} data-estudio={repetindo} data-cafe={cafe}>
      <div className={css.ilustra}>
        {repetindo ? <Disco pausa={som === 'pausa'} /> : cafe ? (
          <>
            <img className={css.cafeteria} src="/brand/linvuu-cafe.webp" alt="" fetchPriority="high" onError={() => marcarFalha(true)} />
            <span className={css.balao} lang={html(idioma)}>{idioma === 'en' ? 'What can I get you?' : idioma === 'br' ? 'Olá! Tudo bem?' : '¡Hola! ¿Qué desea?'}</span>
          </>
        ) : <Janela idioma={idioma} mudou={coincide} />}
      </div>
      <div className={css.atividade}>
        <div className={css.pilotoTopo}>
          <div>
            <p className={css.pilotoSit}>{piloto.situacao}</p>
            <p className={css.pilotoObj}>{piloto.objetivo}</p>
          </div>
          <EstrelaPiloto feliz={certo} />
        </div>
        <p className={css.pilotoFrase} lang={html(idioma)}>
          {inicio}<strong>{certo ? piloto.resposta : '…'}</strong>{fim}
        </p>
        <div className={css.pilotoSomLinha}>
          <button type="button" className={css.pilotoSomBtn} aria-busy={som === 'carregando' ? 'true' : undefined} aria-pressed={som === 'tocando' || som === 'pausa'} data-erro={som === 'erro' ? 'true' : undefined} onClick={ouvir}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4" /></svg>
            {som === 'tocando' || som === 'pausa' || som === 'carregando' ? C.pararAudio : C.ouvirPedido}
          </button>
          <button type="button" className={css.repetir} aria-pressed={repetindo} onClick={alternar}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 11V8a3 3 0 0 1 3-3h13l-4-4m4 4-4 4M20 13v3a3 3 0 0 1-3 3H4l4 4m-4-4 4-4"/></svg>
            {repetindo ? (en ? 'End loop' : 'Parar ciclo') : (en ? 'Loop' : 'Repetir')}
          </button>
          <span className={css.dica} role={som === 'erro' ? 'status' : undefined}>{som === 'erro' ? (LOCALE.codigo === 'en' ? 'Audio unavailable — try again or continue silently.' : 'Áudio indisponível — tente de novo ou siga em silêncio.') : certo ? (en ? 'Listen again or try the next challenge.' : 'Ouça de novo ou tente a próxima.') : (en ? 'Or pick below' : 'Ou escolha abaixo')}</span>
        </div>
        {!certo && (
          <div className={css.pilotoOpcoes}>
            {piloto.opcoes.map((o) => (
              <button
                key={o}
                type="button"
                lang={html(idioma)}
                className={css.pilotoOpcao}
                aria-pressed={escolha === o}
                onClick={() => { encerrar(); if (!escolha && o !== piloto.resposta) dificuldade(0, piloto.opcoes.indexOf(o)); setEscolha(o); if (o === piloto.resposta) { if (!mediu.current.acerto) { mediu.current.acerto = true; void analytics.capture('cta_clicked', { cta: 'abertura_acerto', study_language: idioma, lesson: 1 }); } aoAcertar(); requestAnimationFrame(() => retorno.current?.focus({ preventScroll: true })); } }}
              >
                {o}
              </button>
            ))}
          </div>
        )}
        <div role="status" aria-live="polite" aria-atomic="true">
          {escolha && (
            <p ref={retorno} tabIndex={-1} className={`${css.pilotoRetorno} ${certo ? css.pilotoOk : css.pilotoErro}`}>
              <strong>{certo ? C.acertou : C.tenteDeNovo}</strong> {certo ? piloto.regra : (piloto.erros[escolha] ?? '')}
            </p>
          )}
        </div>
        {certo && (
          <>
            <div className={css.mudanca}>
              <b>{consultou ? (en ? 'Practise again' : 'Pratique de novo') : (en ? 'Your turn · from memory' : 'Sua vez · de memória')}</b>
              <label htmlFor="nova-fala" className={css.pilotoVarie}>{piloto.varie}</label>
              <Oficina modelo={piloto.modelo} lang={html(idioma)} valor={tentativa}
                apoiar={() => { consultar(true); encerrar(); }}
                alterar={(texto) => { escrever(texto); comparar(false); }} />
              <form onSubmit={(e) => { e.preventDefault(); encerrar(); comparar(true); }}>
                <input id="nova-fala" lang={html(idioma)} autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={120}
                  placeholder={en ? 'Say it or type it here' : 'Fale ou escreva aqui'} value={tentativa}
                  onChange={(e) => { escrever(e.target.value); comparar(false); }} />
                <button type="submit" disabled={!normalizarTentativa(tentativa)}>{en ? 'Check' : 'Verificar'}</button>
              </form>
              <div role="status">{comparou && (coincide
                ? (en ? 'You matched the example!' : 'Você acertou a nova versão!')
                : (en ? 'Different from our example. Try again or compare below.' : 'Ficou diferente do exemplo. Tente de novo ou compare abaixo.'))}</div>
            </div>
            <details onToggle={(e) => { if (e.currentTarget.open) { encerrar(); consultar(true); } if ((e.currentTarget as HTMLDetailsElement).open && !mediu.current.transf) { mediu.current.transf = true; void analytics.capture('cta_clicked', { cta: 'abertura_transferencia', study_language: idioma, lesson: 1 }); } }}>
              <summary className={`link ${css.mais}`}>{C.conferirNova}</summary>
              <div className={css.pilotoSolucao}>
                <strong lang={html(idioma)}>{piloto.modelo.split(' ').map((w, i, arr) => {
                  const mudou = !piloto.fraseCompleta.toLowerCase().includes(w.replace(/[.,!?]/g, '').toLowerCase());
                  return <Fragment key={i}>{mudou ? <mark className={css.pilotoTroca}>{w}</mark> : w}{i < arr.length - 1 ? ' ' : ''}</Fragment>;
                })}</strong>
                {piloto.audioModelo && <Audio texto={piloto.audioModelo} idioma={idioma} />}
              </div>
            </details>
          </>
        )}
      </div>
    </div>
  );
}


type BlocoDialogo = Extract<import('../../lib/aulas').Bloco, { tipo: 'dialogo' }>;
type BlocoGramatica = Extract<import('../../lib/aulas').Bloco, { tipo: 'gramatica' }>;

function TrilhaFases({ etapa, idx, temDialogo, C }: { etapa: Etapa; idx: number; temDialogo: boolean; C: ReturnType<typeof textosCiclos> }) {
  const fases: { id: string; rotulo: string }[] = [
    { id: 'abertura', rotulo: C.faseAbertura },
    { id: 'cena', rotulo: temDialogo ? C.faseCena : (LOCALE.codigo === 'en' ? 'Sounds & letters' : 'Sons e letras') },
    { id: 'escuta', rotulo: C.faseEscuta },
    { id: 'regra', rotulo: C.faseRegra },
    { id: 'pratica', rotulo: C.fasePratica },
    { id: 'fala', rotulo: C.faseFala },
    { id: 'fecho', rotulo: C.faseFecho },
  ];
  const ativa = (() => {
    switch (etapa.tipo) {
      case 'abertura': return 0;
      case 'bloco': return etapa.bloco.tipo === 'dialogo' || (etapa.bloco.tipo === 'alfabeto' && idx === 1) ? 1 : 3;
      case 'escuta': return 2;
      case 'passo':
      case 'apoio': return 3;
      case 'pratica': return etapa.rotulo === 'fala' ? 5 : 4;
      case 'respiro': return 4;
      case 'fala': return 5;
      case 'fechamento': return 6;
    }
  })();
  return (
    <ol className={css.trilhaFases} aria-label={C.etapas}>
      {fases.map((f, i) => (
        <li key={f.id} className={`${css.trilhaItem} ${i === ativa ? css.trilhaAtiva : ''} ${i < ativa ? css.trilhaFeita : ''}`} aria-current={i === ativa ? 'step' : undefined}>
          <span className={css.trilhaPonto} aria-hidden="true">{i < ativa ? '✓' : i + 1}</span>
          <span className={css.trilhaNome}>{f.rotulo}</span>
        </li>
      ))}
    </ol>
  );
}

/** Assinatura Linvuu: frase real que muda uma peça com áudio verificado e destaque do trecho transformado. */
function FraseTransformavel({ piloto, idioma }: { piloto: PilotoAbertura; idioma: string }) {
  const C = textosCiclos();
  const en = LOCALE.codigo === 'en';
  const [variante, setVariante] = useState(0);
  const [som, setSom] = useState<'parado' | 'carregando' | 'tocando' | 'erro'>('parado');
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const opcoes = useMemo(() => {
    const lista = [{
      rotulo: en ? "Before" : "Antes",
      texto: piloto.fraseCompleta,
      sentido: piloto.objetivo,
      audio: piloto.audioPrincipal,
    }];
    if (piloto.modelo && piloto.modelo !== piloto.fraseCompleta) {
      lista.push({
        rotulo: en ? "After" : "Depois",
        texto: piloto.modelo,
        sentido: piloto.varie,
        audio: piloto.audioModelo || piloto.modelo,
      });
    }
    return lista;
  }, [piloto, en]);
  const atual = opcoes[variante] ?? opcoes[0];
  const ouvir = async () => {
    if (som === 'tocando' || som === 'carregando') { ctrl.current?.abort(); parar(); setSom('parado'); return; }
    const ac = new AbortController();
    ctrl.current = ac;
    setSom('carregando');
    const r = await falar(atual.audio, idioma, () => { if (!ac.signal.aborted) setSom('tocando'); }, ac.signal).catch(() => 'erro');
    if (!ac.signal.aborted) setSom(r === 'erro' ? 'erro' : 'parado');
  };
  if (opcoes.length < 2) return null;
  return (
    <div className={css.transforma} role="region" aria-label={C.fraseConstruida}>
      <div className={css.transformaTopo}>
        <span className={css.transformaTag}>{en ? 'Swap one part · see the shift' : 'Troque uma parte · veja o efeito'}</span>
        <div className={css.transformaBotoes} role="group" aria-label={en ? 'Choose phrase variation' : 'Escolha a variação'}>
          {opcoes.map((op, i) => (
            <button key={op.texto} type="button" className={`${css.transformaChip} ${i === variante ? css.transformaChipOn : ''}`} aria-pressed={i === variante} lang={html(idioma)} onClick={() => { ctrl.current?.abort(); parar(); setSom('parado'); setVariante(i); }}>
              <span lang={LOCALE.codigo}>{op.rotulo}: </span>{op.texto}
            </button>
          ))}
        </div>
      </div>
      <div className={css.transformaComparacao}>
        {variante > 0 && (
          <p className={css.transformaAntes} lang={html(idioma)}>
            <span lang={LOCALE.codigo} className={css.transformaSelo}>{opcoes[0].rotulo}</span> {opcoes[0].texto}
          </p>
        )}
        <p key={variante} className={`${css.transformaFrase} ${variante > 0 ? css.transformaDepois : ''}`} lang={html(idioma)}>
          <span lang={LOCALE.codigo} className={css.transformaSelo}>{atual.rotulo}</span>{' '}
          {atual.texto.split(' ').map((w, i, arr) => {
            const mudou = variante > 0 && !opcoes[0].texto.toLowerCase().replace(/[.,!?]/g, '').split(/\s+/).includes(w.replace(/[.,!?]/g, '').toLowerCase());
            return <Fragment key={i}>{mudou ? <mark className={`${css.pilotoTroca} ${css.transformaPalavraNova}`}>{w}</mark> : w}{i < arr.length - 1 ? ' ' : ''}</Fragment>;
          })}
        </p>
        <p className={css.transformaSentido} role="status">
          <strong>{en ? "Meaning shift:" : "Efeito no sentido:"}</strong> {atual.sentido}
        </p>
      </div>
      <div className={css.pilotoSomLinha}>
        <button type="button" className={css.pilotoSomBtn} aria-busy={som === 'carregando' ? 'true' : undefined} aria-pressed={som === 'tocando'} data-erro={som === 'erro' ? 'true' : undefined} onClick={ouvir}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4" /></svg>
          {som === 'tocando' ? C.pararAudio : C.ouvirFala}
        </button>
        {som === 'erro' && <span className={css.dica} role="status">{C.audioIndisponivel}</span>}
      </div>
    </div>
  );
}

/** Cena interativa pós-abertura: uma fala por vez com áudio individual/sequencial, tradução ocultável e opção de ver tudo. */
function CenaInterativa({ bloco, idioma, piloto, aoAvancar }: { bloco: BlocoDialogo; idioma: string; piloto: PilotoAbertura | null; aoAvancar?: () => void }) {
  const C = textosCiclos();
  const en = LOCALE.codigo === 'en';
  const dificuldade = useDificuldade('dialogo');
  const [falaIdx, setFalaIdx] = useState(0);
  const [completo, setCompleto] = useState(false);
  const [anteriorAberta, setAnteriorAberta] = useState(false);
  const [tradAberta, setTradAberta] = useState<Record<number, boolean>>({});
  const [somEstado, setSomEstado] = useState<'parado' | 'carregando' | 'tocando' | 'erro'>('parado');
  const [tocandoCena, setTocandoCena] = useState<number | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => () => { ctrl.current?.abort(); parar(); }, []);

  const linhas = bloco.linhas.map((l: BlocoDialogo['linhas'][number] & { en?: string }) => ({ ...l, pt: l.en || l.pt }));
  const atual = linhas[falaIdx];
  const anterior = falaIdx > 0 ? linhas[falaIdx - 1] : null;
  const [erro, errar] = useState<number | null>(null);
  const [escolhidas, registrar] = useState<number[]>([]);
  const [acerto, confirmar] = useState(false);
  const cartao = useRef<HTMLElement>(null);
  const destino = linhas[falaIdx + 1];
  const limpar = (t: string) => t.toLowerCase().normalize('NFC').replace(/[\s\p{P}]/gu, '');
  const outras = destino && destino.pt && destino.ru ? linhas.map((_, i) => i).filter(i =>
    i !== falaIdx && linhas[i].pt && linhas[i].ru &&
    limpar(linhas[i].ru) !== limpar(destino.ru) && limpar(linhas[i].pt) !== limpar(destino.pt)) : [];
  const mesmoPapel = outras.filter(i => linhas[i].personagem === destino.personagem);
  const banco = mesmoPapel.length ? mesmoPapel : outras;
  const alternativa = banco.length ? banco[falaIdx % banco.length] : undefined;
  const opcoes = alternativa === undefined ? [] : [falaIdx + 1, alternativa];
  if ((falaIdx + (destino?.ru.length ?? 0)) % 2 === 0) opcoes.reverse();
  function ir(i: number, acertou = false) {
    limparAudio();
    setAnteriorAberta(false);
    errar(null);
    confirmar(acertou);
    if (acertou) registrar(prev => prev.includes(i) ? prev : [...prev, i]);
    setFalaIdx(i);
    requestAnimationFrame(() => {
      cartao.current?.focus({ preventScroll: true });
      cartao.current?.scrollIntoView({ block: 'start' });
    });
  }
  const falantePrincipal = linhas[0]?.personagem;

  const limparAudio = () => { ctrl.current?.abort(); parar(); setSomEstado('parado'); setTocandoCena(null); };

  const ouvirLinha = async (i: number) => {
    const l = linhas[i];
    if (!l) return;
    if (somEstado === 'tocando' || somEstado === 'carregando') { limparAudio(); return; }
    const ac = new AbortController();
    ctrl.current = ac;
    setSomEstado('carregando');
    setTocandoCena(i);
    const r = await falar(l.audio ?? l.ru, idioma, () => { if (!ac.signal.aborted) setSomEstado('tocando'); }, ac.signal).catch(() => 'erro');
    if (!ac.signal.aborted) { setSomEstado(r === 'erro' ? 'erro' : 'parado'); setTocandoCena(null); }
  };

  const ouvirCenaInteira = async () => {
    if (tocandoCena !== null) { limparAudio(); return; }
    const ac = new AbortController();
    ctrl.current = ac;
    errar(null);
    confirmar(false);
    setAnteriorAberta(false);
    for (let i = 0; i < linhas.length; i++) {
      if (ac.signal.aborted) break;
      setFalaIdx(i);
      setTocandoCena(i);
      setSomEstado('carregando');
      const r = await falar(linhas[i].audio ?? linhas[i].ru, idioma, () => { if (!ac.signal.aborted) setSomEstado('tocando'); }, ac.signal).catch(() => 'erro');
      if (ac.signal.aborted || r !== 'ok') {
        if (!ac.signal.aborted) {
          setSomEstado(r === 'erro' ? 'erro' : 'parado');
          setTocandoCena(null);
        }
        return;
      }
    }
    if (!ac.signal.aborted) { setSomEstado('parado'); setTocandoCena(null); }
  };

  const ehDaAbertura = (texto: string) => !!piloto && texto.toLowerCase().includes(piloto.fraseCompleta.toLowerCase());
  const ehFalanteB = (p?: string) => !!p && !!falantePrincipal && p !== falantePrincipal;

  return (
    <div className={css.cena}>
      <div className={css.cenaTopo}>
        <div>
          {bloco.titulo && <p className={css.cenaTitulo}>{bloco.titulo}</p>}
          <p className={css.cenaIntencao}>
            {bloco.contexto || (en ? 'Follow each speaker and notice how the phrase shifts.' : 'Acompanhe quem fala e observe como a resposta muda na cena.')}
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => { limparAudio(); setCompleto((v) => !v); }}>
          {completo ? C.modoGuiado : C.verDialogoInteiro}
        </button>
      </div>

      <div className={css.cenaControles}>
        <button type="button" className={css.pilotoSomBtn} aria-busy={somEstado === 'carregando' ? 'true' : undefined} aria-pressed={tocandoCena !== null} data-erro={somEstado === 'erro' ? 'true' : undefined} onClick={ouvirCenaInteira}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4" /></svg>
          {tocandoCena !== null ? C.tocandoCena(tocandoCena + 1, linhas.length) : C.ouvirCenaInteira}
        </button>
        <span className={css.dica} role={somEstado === 'erro' ? 'status' : undefined}>
          {somEstado === 'erro' ? C.audioIndisponivel : C.dialogoSemAudioDica}
        </span>
      </div>

      {!completo && atual ? (
        <div className={css.cenaPalco}>
          {anterior && (
            <div className={css.falaAnteriorWrap}>
              <button type="button" className={css.falaAnteriorBtn} aria-expanded={anteriorAberta} onClick={() => setAnteriorAberta((v) => !v)}>
                <span>{en ? `Previous turn (${anterior.personagem})` : `Fala anterior (${anterior.personagem})`}</span>
                <span>{anteriorAberta ? (en ? 'Hide' : 'Recolher') : (en ? 'Review' : 'Rever')}</span>
              </button>
              {anteriorAberta && (
                <div className={css.falaAnteriorPainel}>
                  <p className={css.falaTextoAnterior} lang={html(idioma)}>{anterior.ru}</p>
                  <p className={css.falaTradAnterior}>{anterior.pt}</p>
                  <button type="button" className={css.revelar} onClick={() => void ouvirLinha(falaIdx - 1)}>
                    {C.ouvirFala}
                  </button>
                </div>
              )}
            </div>
          )}

          <article ref={cartao} tabIndex={-1} aria-label={atual.personagem + " " + atual.ru} className={`${css.falaCard} ${ehFalanteB(atual.personagem) ? `${css.falaB} ${css.falaPosB}` : `${css.falaA} ${css.falaPosA}`}`}>
            <div className={css.roteiro} aria-hidden="true">
              {linhas.map((_, i) => <i key={i} data-atual={i === falaIdx} data-feita={escolhidas.includes(i)} />)}
            </div>
            <div className={css.falaMeta}>
              <Retrato nome={atual.personagem ?? ''} />
              <span className={css.falaAutor}>{atual.personagem || C.faseCena}</span>
              <span className={css.falaNum}>{C.falaDe(falaIdx + 1, linhas.length)}</span>
            </div>
            {ehDaAbertura(atual.ru) && <p className={css.falaBadge}>{C.fraseDaAbertura}</p>}
            <div role="status" className={css.resultado}>
              {acerto && (en ? '✓ That matches. Say it out loud.' : '✓ É isso! Agora diga em voz alta.')}
            </div>
            <p key={falaIdx} className={css.falaTexto} lang={html(idioma)}>{atual.ru}</p>
            <div className={css.falaAcoes}>
              <button type="button" className={css.pilotoSomBtn} aria-busy={tocandoCena === falaIdx && somEstado === 'carregando' ? 'true' : undefined} aria-pressed={tocandoCena === falaIdx && somEstado === 'tocando'} onClick={() => void ouvirLinha(falaIdx)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4" /></svg>
                {tocandoCena === falaIdx && somEstado === 'tocando' ? C.pararAudio : C.ouvirFala}
              </button>
              <button type="button" className={css.revelar} aria-expanded={!!tradAberta[falaIdx]} onClick={() => setTradAberta((t) => ({ ...t, [falaIdx]: !t[falaIdx] }))}>
                {tradAberta[falaIdx] ? C.esconderTraducao : C.verTraducao}
              </button>
            </div>
            {tradAberta[falaIdx] && <p className={css.falaTrad} role="status">{atual.pt}</p>}
            {destino && alternativa !== undefined && (
              <section className={css.replica} aria-label={en ? 'Your turn' : 'Sua vez'}>
                <div className={css.papel}>
                  <Retrato nome={destino.personagem ?? ''} />
                  <div><b>{en ? 'Speak as ' : 'Fale como '}{destino.personagem}</b>
                    <p>{destino.pt}</p></div>
                </div>
                {opcoes.map(i => (
                  <button key={falaIdx + '-' + i} type="button" lang={html(idioma)} data-tentativa={erro === i}
                    onClick={() => { if (i === falaIdx + 1) ir(i, true); else { limparAudio(); if (erro === null) dificuldade(falaIdx+1, i); errar(i); } }}>
                    {linhas[i].ru}
                  </button>
                ))}
                <div role="status" className={css.resultado}>{erro !== null && (
                  <>{en ? 'That means ' : 'Você disse '}<strong>“{linhas[erro].pt}”</strong> {en ? 'Try the other line.' : 'Tente a outra fala.'}</>
                )}</div>
              </section>
            )}
            {!destino && <p className={css.saldo}>{en ? 'Scene complete' : 'Fim da cena'} · {en ? 'Lines you chose' : 'Falas que você escolheu'} {escolhidas.length}/{linhas.length - 1}</p>}
            <div className={css.falaNav}>
              <button type="button" className="btn btn-ghost" disabled={falaIdx === 0} onClick={() => ir(falaIdx - 1)}>{C.falaAnterior}</button>
              {falaIdx < linhas.length - 1
                ? <button type="button" className="btn btn-primary" onClick={() => ir(falaIdx + 1)}>{C.proximaFala}</button>
                : aoAvancar && <button type="button" className="btn btn-primary" onClick={aoAvancar}>{en ? 'Next activity' : 'Próxima atividade'}</button>}
            </div>
          </article>
        </div>
      ) : (
        <ul className={css.cenaLista}>
          {linhas.map((l, i) => (
            <li key={i} className={`${css.falaLinha} ${ehFalanteB(l.personagem) ? css.falaB : css.falaA} ${tocandoCena === i ? css.falaAtiva : ''}`}>
              <div className={css.falaLinhaTopo}>
                <span className={css.falaAutor}>{l.personagem}</span>
                {ehDaAbertura(l.ru) && <span className={css.falaBadge}>{C.fraseDaAbertura}</span>}
              </div>
              <p className={css.falaTexto} lang={html(idioma)}>{l.ru}</p>
              <div className={css.falaAcoes}>
                <button type="button" className={css.pilotoSomBtn} onClick={() => void ouvirLinha(i)}>
                  {tocandoCena === i && somEstado === 'tocando' ? C.pararAudio : C.ouvirFala}
                </button>
                <button type="button" className={css.revelar} aria-expanded={!!tradAberta[i]} onClick={() => setTradAberta((t) => ({ ...t, [i]: !t[i] }))}>
                  {tradAberta[i] ? C.esconderTraducao : C.verTraducao}
                </button>
              </div>
              {tradAberta[i] && <p className={css.falaTrad}>{l.pt}</p>}
            </li>
          ))}
        </ul>
      )}
      {piloto && <FraseTransformavel piloto={piloto} idioma={idioma} />}
    </div>
  );
}

/** Vocabulário guiado (1 palavra por vez) com opção de ver a grade completa. */
function EscutaGuiada({ itens, primeiro, idioma, notas, aoNota }: {
  itens: Palavra[]; primeiro: number; idioma: string; notas: Record<number, boolean>; aoNota: (indice: number, ok: boolean) => void;
}) {
  const C = textosCiclos();
  const en = LOCALE.codigo === 'en';
  const [pos, setPos] = useState(0);
  const [todas, setTodas] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [semSom, setSemSom] = useState(false);
  const dificuldade = useDificuldade('escuta');
  const [escolhaSentido, setEscolhaSentido] = useState<string | null>(null);
  const marcadas = itens.filter((_, k) => typeof notas[primeiro + k] === 'boolean').length;
  const atual = itens[pos];

  const [ouviu, marcarOuvido] = useState(false);
  const [fila, agendar] = useState<number[]>([]);
  const [consultada, consultarAntes] = useState(false);
  const [revisando, revisar] = useState(false);
  const [recuperadas, recuperar] = useState<number[]>([]);
  const painel = useRef<HTMLDivElement>(null);
  const { som, ouvir, alternar, encerrar, repetindo } = useEstudio(atual?.audio ?? atual?.ru ?? '', idioma, () => marcarOuvido(true));
  const tocando = som === 'tocando' || som === 'carregando' || som === 'pausa';
  const [inicioLista] = useState(() => Math.floor(Math.random() * 6));
  const opcoesSentido = useMemo(() => {
    const inicio = (inicioLista + pos * 2) % itens.length;
    const banco = [...itens.slice(inicio), ...itens.slice(0, inicio)];
    const opcoes = opcoesDeSentido(banco, banco.indexOf(atual), en);
    if (!opcoes.length) return [];
    const rotacao = (opcoes.indexOf(atual.pt) + inicioLista + pos + (revisando ? 1 : 0)) % opcoes.length;
    return [...opcoes.slice(rotacao), ...opcoes.slice(0, rotacao)];
  }, [itens, atual, pos, en, revisando, inicioLista]);
  const acertouSentido = !!atual && escolhaSentido === atual.pt;
  const mostrar = aberto || semSom;
  const contraste = itens.find(item => item.pt === escolhaSentido);
  const trocarPos = (novo: number, revisao = false) => {
    encerrar();
    revisar(revisao);
    consultarAntes(false);
    marcarOuvido(false);
    setAberto(false);
    setEscolhaSentido(null);
    setPos(novo);
    requestAnimationFrame(() => {
      painel.current?.focus({ preventScroll: true });
      painel.current?.scrollIntoView({ block: 'start' });
    });
  };
  function escolher(op: string) {
    encerrar();
    setEscolhaSentido(op);
    if (op !== atual.pt) {
      if (!escolhaSentido && !consultada) dificuldade(pos, itens.findIndex(item => item.pt === op));
      agendar(f => f.includes(pos) ? f : [...f, pos]);
      recuperar(r => r.filter(n => n !== pos));
      return;
    }
    setAberto(true);
    if (revisando && !escolhaSentido && !consultada) {
      agendar(f => f.filter(n => n !== pos));
      recuperar(r => r.includes(pos) ? r : [...r, pos]);
    }
  }

  if (todas || !atual) {
    return (
      <>
        <div className={css.escutaBarra}>
          <span className={css.dica}>{C.palavrasMarcadas(marcadas, itens.length)}</span>
          <button type="button" className="btn btn-ghost" onClick={() => setTodas(false)}>{C.voltarUmaPorVez}</button>
        </div>
        <ul className={css.cartoes}>
          {itens.map((p, k) => <CartaoEvocacao key={p.ru} palavra={p} idioma={idioma} nota={notas[primeiro + k]} aoNota={(ok) => aoNota(primeiro + k, ok)} />)}
        </ul>
      </>
    );
  }

  return (
    <div className={css.escutaGuiada}>
      <div className={css.escutaBarra}>
        <span className={css.falaNum}>{C.palavraDe(pos + 1, itens.length)} · {C.palavrasMarcadas(marcadas, itens.length)}</span>
        <button type="button" className="btn btn-ghost" onClick={() => { encerrar(); consultarAntes(true); setTodas(true); }}>{C.verTodasPalavras(itens.length)}</button>
      </div>
      <div className={css.cartaoDestaque} ref={painel} tabIndex={-1} aria-label={C.palavraDe(pos + 1, itens.length)} role="group">
        <div className={css.radio} data-som={som}>
          <div className={css.faixas} aria-hidden="true">
            {itens.map((_, i) => <i key={i} data-atual={i === pos} data-marcada={notas[primeiro+i] !== undefined} />)}
          </div>
          <div className={css.mesaSom}>
            {!semSom && <button type="button" className={css.play} onClick={ouvir} aria-label={tocando ? C.pararAudio : en ? 'Play sound' : 'Ouvir som'}>
              <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="currentColor"><path d={tocando ? 'M7 7H25V25H7Z' : 'M9 4L28 16L9 28Z'} /></svg>
            </button>}
            <div className={css.sinal}>
              <b>{revisando ? (en ? 'Second round' : 'Segunda rodada') : semSom ? (en ? 'Reading' : 'Leitura') : som === 'pausa' ? (en ? 'Your turn' : 'Sua vez') : som === 'carregando' ? (en ? 'Loading…' : 'Carregando…') : som === 'tocando' ? (en ? 'Listen' : 'Escute') : ouviu ? (en ? 'Play again' : 'Ouvir de novo') : (en ? 'Press play' : 'Toque para ouvir')}</b>
              {mostrar ? <div lang={html(idioma)}>{atual.ru}</div> :
                <div className={css.onda} aria-hidden="true">{[18,32,48,26,14,34,54,38,28,46,19,12,25,40,50,36,18,34,20,10].map((h,i) => <i key={i} style={{height:h, animationDelay: '-' + (i % 7) * 93 + 'ms'}} />)}</div>}
              {mostrar && atual.translit && <span>{atual.translit}</span>}
            </div>
          </div>
          <div className={css.mix}>
            {!semSom && <button type="button" aria-pressed={repetindo} onClick={alternar}>
              <span aria-hidden="true">↻ </span>{repetindo ? (en ? 'End loop' : 'Parar ciclo') : (en ? 'Loop' : 'Repetir')}
            </button>}
            <button type="button" aria-pressed={semSom} onClick={() => { encerrar(); setSemSom(s => !s); }}>
              {semSom ? (en ? 'Use audio again' : 'Voltar a usar áudio') : (en ? 'Read instead' : 'Ler sem áudio')}
            </button>
          </div>
          {som === 'erro' && <span role="status">{en ? 'Audio unavailable. Try again or read instead.' : 'Áudio indisponível. Tente de novo ou leia sem áudio.'}</span>}
        </div>

        {opcoesSentido.length >= 2 && (!aberto || acertouSentido) && (
          <div className={css.sentidoBloco}>
            <p className={css.sentidoTitulo}>{en ? 'Which meaning matches this item?' : 'Qual é o sentido deste trecho?'}</p>
            <div className={css.sentidoOpcoes} role="group" aria-label={en ? 'Choose meaning' : 'Escolher sentido'}>
              {opcoesSentido.map((op) => {
                const sel = escolhaSentido === op;
                const ok = sel && op === atual.pt;
                return (
                  <button
                    key={op}
                    type="button"
                    className={`${css.sentidoBtn} ${ok ? css.sentidoBtnOk : sel ? css.sentidoBtnComparar : ''}`}
                    aria-pressed={sel}
                    disabled={aberto || (!ouviu && !semSom)}
                    onClick={() => escolher(op)}
                  >
                    {op}
                  </button>
                );
              })}
            </div>
            {escolhaSentido && (
              <p className={`${css.pilotoRetorno} ${acertouSentido ? css.pilotoOk : css.notaComparar}`} role="status">
                {acertouSentido
                  ? (en ? 'That matches the lesson. Say it aloud, then rate your recall.' : 'É a tradução desta aula. Repita em voz alta e avalie o que lembrou.')
                  : <>{en ? 'You chose ' : 'Você escolheu '}<strong lang={html(idioma)}>{contraste?.ru}</strong> ({escolhaSentido}). {en ? 'Try again. This one will return in round two.' : 'Tente de novo. Este desafio volta na segunda rodada.'}</>}
              </p>
            )}
          </div>
        )}

        <button type="button" className={css.revelar} aria-expanded={aberto} onClick={() => { encerrar(); consultarAntes(true); setEscolhaSentido(null); setAberto((a) => !a); }}>
          {aberto ? C.esconder : C.revelar}
        </button>
        {aberto && (
          <div role="status" aria-live="polite" className={css.cartaoResp}>
            <p className={css.significado}>{atual.pt}</p>
            <div className={css.nota} role="group" aria-label={`${C.comoFoi} ${atual.ru}`}>
              <button type="button" aria-pressed={notas[primeiro + pos] === true} onClick={() => aoNota(primeiro + pos, true)}>{C.lembrei}</button>
              <button type="button" data-rever="" aria-pressed={notas[primeiro + pos] === false} onClick={() => aoNota(primeiro + pos, false)}>{C.rever}</button>
            </div>
          </div>
        )}
        {(fila.length > 0 || recuperadas.length > 0) && <div className={css.revanche}>
          <span role="status">{en ? 'Second round' : 'Segunda rodada'} · {en ? 'Cleared' : 'Recuperadas'} {recuperadas.length}/{fila.length + recuperadas.length}</span>
          {fila.length > 0 && <button type="button" onClick={() => trocarPos(fila.find(n => n !== pos) ?? fila[0], true)}>
            {en ? 'Retry missed items' : 'Rever erros'} ({fila.length})
          </button>}
        </div>}
        <div className={css.falaNav}>
          <button type="button" className="btn btn-ghost" disabled={pos === 0} onClick={() => trocarPos(Math.max(0, pos - 1))}>{C.palavraAnterior}</button>
          <button type="button" className="btn btn-primary" disabled={pos >= itens.length - 1} onClick={() => trocarPos(Math.min(itens.length - 1, pos + 1))}>{C.proximaPalavra}</button>
        </div>
      </div>
    </div>
  );
}

/** Exemplos reais sob demanda no passo de gramática (sem obrigar a passar por um jogo antes). */
function ExemplosGramaticaSobDemanda({ gramatica, idioma }: { gramatica: BlocoGramatica; idioma: string }) {
  const C = textosCiclos();
  const exemplos = gramatica.exemplos ?? [];
  const erros = gramatica.erros ?? [];
  if (!exemplos.length && !erros.length) return null;
  return (
    <details className={css.regraDetalhes}>
      <summary className={`link ${css.mais}`}>{C.verExemplosRegra}</summary>
      <div className={css.regraExemplos}>
        {exemplos.slice(0, 4).map((ex, i) => (
          <p key={i} className={css.regraExItem}>
            <strong lang={html(idioma)}>{ex.ru}</strong> — {ex.pt}
          </p>
        ))}
        {erros.slice(0, 2).map((er, i) => (
          <p key={`e-${i}`} className={css.regraErroNota}>
            {er.errado && <><s>{er.errado}</s> → </>}<strong>{er.certo}</strong>{er.motivo ? ` — ${er.motivo}` : ''}
          </p>
        ))}
      </div>
    </details>
  );
}

/** Aquecimento: até 3 itens de revisões que já venceram. Treino livre: não mexe na agenda (isso é da tela Revisão). */
function Aquecimento({ idioma }: { idioma: string }) {
  const C = textosCiclos();
  const [pronto, setPronto] = useState<{ itens: Exercicio[] } | null>(null);
  useEffect(() => {
    if (import.meta.env.VITE_ALVO === 'apk') return;
    let vivo = true;
    (async () => {
      try {
        const [{ armazemRevisao }, { agendaDoCurso }, { pendentesRevisao }] = await Promise.all([import('../../lib/revisaoWeb/armazem'), import('../../lib/revisaoWeb/agenda'), import('../../lib/revisao/revisaoModelo')]);
        const agenda = agendaDoCurso(idioma, armazemRevisao.ler(idioma));
        for (const item of agenda.itens) {
          const reg = armazemRevisao.ler(idioma).find((r) => r.aula === item.aula && r.sessao === item.sessao && r.bloco === item.bloco);
          if (!reg?.revisao || !item.aula) continue;
          const a = await carregarAula(idioma, item.dia);
          const bloco = a.sessao?.blocos[item.bloco - 1];
          const itens = bloco?.tipo === 'exercicios' ? bloco.itens : bloco?.tipo === 'palavras' ? palavrasComoExercicios(bloco.itens) : null;
          if (!itens) continue;
          const origem = item.tipo === 'erros' ? pendentesRevisao(reg.revisao) : reg.revisao.origem;
          const escolhidos = origem.filter((i) => itens[i] && itens[i].tipo !== 'repeat' && itens[i].tipo !== 'producao' && itens[i].tipo !== 'sentence-ordering').slice(0, 3).map((i) => itens[i]);
          if (escolhidos.length) { if (vivo) setPronto({ itens: escolhidos }); return; }
        }
      } catch { /* sem revisão no aparelho: a abertura segue sem aquecimento */ }
    })();
    return () => { vivo = false; };
  }, [idioma]);
  if (!pronto) return null;
  return (
    <section className={css.aquecimento} aria-labelledby="aquec-t">
      <h3 id="aquec-t">{C.aquecimento}</h3>
      <p className={css.dica}>{C.aquecimentoSub(pronto.itens.length)}</p>
      <Exercicios itens={pronto.itens} idioma={idioma} />
      <p><Link to="/revisao" className="link" data-cta="revisao_web">{C.aquecimentoRev}</Link></p>
    </section>
  );
}

/** Bloco `producao` como fala autoavaliada. O botão de áudio do exemplo só aparece se existir MP3 para ele (sem MP3, sem botão). */
function FalaDoBloco({ etapa, idioma }: { etapa: Extract<Etapa, { tipo: 'fala' }>; idioma: string }) {
  const en = LOCALE.codigo === 'en';
  const modelo = etapa.bloco.exemplo ?? '';
  const [mp3, setMp3] = useState<boolean | null>(modelo ? null : false);
  useEffect(() => { if (modelo) void temMp3Publico(modelo, idioma).then(setMp3, () => setMp3(false)); }, [modelo, idioma]);
  if (mp3 === null) return null;
  const ex: Exercicio = { id: `fala-${etapa.indiceBloco}`, tipo: 'repeat', enunciado: etapa.bloco.enunciado, ...(mp3 ? { audio: modelo } : {}), respostaEsperada: modelo };
  return (
    <div className={css.falaBlocoWrap}>
      <p className={css.autoavaliacaoTag} role="note">
        {en ? 'Speaking self-check: say it aloud before opening the model (no automatic pronunciation score).' : 'Autoavaliação de fala: tente falar antes de abrir o modelo (sem pontuação automática de pronúncia).'}
      </p>
      <Exercicios itens={[ex]} idioma={idioma} autoavaliar />
    </div>
  );
}

function Fechamento({ sessao, idioma, aula, dia, proximo, sessoesDaAula, resultados, completa, aoConcluir, msgFim, frasePiloto }: {
  sessao: SessaoAula; idioma: string; aula: number; dia?: number; proximo?: string; sessoesDaAula?: number; resultados: ResultadosSessao; completa: boolean; aoConcluir: () => void; msgFim: string | null; frasePiloto?: string;
}) {
  const C = textosCiclos();
  const [resumo, setResumo] = useState<ResumoRegistro | null>(null);
  const feito = useRef(false);
  useEffect(() => {
    if (feito.current) return;
    feito.current = true;
    void registrarSessao(idioma, aula, sessao, resultados).then(setResumo);
  }, [idioma, aula, sessao, resultados]);

  const palavras = sessao.blocos.flatMap((x) => (x.tipo === 'palavras' ? x.itens.map((i) => i.ru) : [])).slice(0, 8);
  const regras = sessao.blocos.flatMap((x) => (x.tipo === 'gramatica' ? [x.titulo] : [])).slice(0, 3);
  const numeroSessao = Number(/^S(\d+)$/.exec(sessao.sessao)?.[1] ?? 0);
  const ultimaDaAula = !!sessoesDaAula && numeroSessao === sessoesDaAula;
  const seguinte = ultimaDaAula && aula===1 ? gruposDoCurso(idioma).find(g=>g.aula===2) : undefined;
  const livro = livroDoSite(idioma, LOCALE.codigo);
  const r = resumo ?? SEM_REGISTRO;
  return (
    <div className={css.fecho}>
      {frasePiloto && <p className={css.revisao}><strong>{C.fraseConstruida}</strong><span lang={html(idioma)}>{frasePiloto}</span></p>}
      <p className={css.dica}>{C.fechoSub}</p>
      {(palavras.length > 0 || regras.length > 0) && (
        <ul className={css.chips} aria-label={C.palavrasRegras}>
          {palavras.map((p) => <li key={p} lang={html(idioma)}>{p}</li>)}
          {regras.map((x) => <li key={x} className={css.regra}>{x}</li>)}
        </ul>
      )}
      {r.total > 0 && (
        <p className={css.texto}>
          {r.acertos > 0
            ? C.acertos(r.acertos, r.total)
            : (LOCALE.codigo === 'en'
              ? 'Session reviewed with support — try the next step without opening the answer.'
              : 'Sessão percorrida com apoio — tente a próxima etapa sem abrir a resposta.')}
        </p>
      )}
      <div role="status" aria-live="polite">
        {resumo && r.gravado && (
          <p className={css.revisao}>
            <strong>{C.proxRev}</strong>
            {r.pendentes > 0 && r.proxima ? C.revPendente(r.pendentes, dataLonga(r.proxima)) : r.proxima ? C.revData(dataLonga(r.proxima)) : null}
            {r.pendentes > 0 && <> <Link to="/revisao" className="link" data-cta="revisao_web">{C.irRevisao}</Link></>}
          </p>
        )}
        {resumo && !r.gravado && <p className={css.dica}>{C.revFalha}</p>}
      </div>
      {!completa
        ? <button type="button" className="btn btn-primary" onClick={aoConcluir}>{C.concluir}</button>
        : (
          <div className={css.proximos}>
            <p className={css.feito} role="status">{msgFim ?? C.concluida}</p>
            {seguinte && proximo && <p className={css.texto}>{LOCALE.codigo==='en'?'Next free lesson':'Próxima aula grátis'} · <strong>{seguinte.titulo}</strong></p>}
            {proximo && (
              <Link to={proximo} className="btn btn-primary" data-cta={ultimaDaAula ? 'fim_aula_proxima' : 'fim_sessao_proxima'}>
                {ultimaDaAula ? C.aula2 : C.proxSessao(numeroSessao + 1)}
              </Link>
            )}
            {livro && (
              <Link to={caminhoLivro(livro.id)} className="btn btn-ghost" data-cta="fim_aula_livro" aria-describedby="livro-sub">
                {C.livro(LOCALE.codigo === 'en' ? livro.curto ?? livro.nome : livro.nome.toLowerCase())}
                <small id="livro-sub">{C.livroSub} ({CAPITULOS_GRATIS.length})</small>
              </Link>
            )}
          </div>
        )}
    </div>
  );
}

export function SessaoCiclos(props: PropsSessaoCiclos) {
  const { usuario } = useAuth();
  // Remonte também os estados transitórios e as pistas quando a conta mudar.
  return <CiclosDaConta key={JSON.stringify([usuario?.uid, props.idioma, props.aula, props.sessao.sessao])} {...props} />;
}

function CiclosDaConta({ sessao, idioma, aula, dia, proximo, nomeIdioma, explicacao, sessoesDaAula }: PropsSessaoCiclos) {
  const C = textosCiclos();
  const T = textos(idioma);
  const { usuario } = useAuth();
  const roteiro = useMemo(() => montarRoteiro(sessao), [sessao]);
  const total = roteiro.length;
  const chave = chaveSessao(idioma, aula, sessao.sessao);
  const uidAtual = usuario?.uid ?? null;
  const inicial = useMemo(() => lerSalvoCiclos(chave), [chave, uidAtual]);
  const [idx, setIdx] = useState(() => {
    const bloco=lerSessao(chave)?.bloco??0;
    const retomada=bloco>0?roteiro.findIndex(e=>'indiceBloco' in e&&e.indiceBloco===bloco):-1;
    if (inicial.pos > 0 || retomada>0) return Math.max(retomada, Math.min(inicial.pos, total - 1));
    // Acertar a abertura não conclui o diálogo nem a transferência.
    const temProgresso = Object.keys(inicial.ex).length > 0 || Object.keys(inicial.voc).length > 0;
    return temProgresso ? primeiraEtapaPendente(roteiro, { ex: inicial.ex, voc: inicial.voc }, !!inicial.aberturaOk) : 0;
  });
  useEffect(()=>{
    const retomar=()=>{
      const bloco=lerSessao(chave)?.bloco??0;
      const destino=bloco>0?roteiro.findIndex(e=>'indiceBloco' in e&&e.indiceBloco===bloco):-1;
      setIdx(i=>Math.max(i,destino,Math.min(total-1,lerSalvoCiclos(chave).pos)));
    };
    window.addEventListener('linvuu:retomada',retomar);
    return ()=>window.removeEventListener('linvuu:retomada',retomar);
  },[chave,total,uidAtual,roteiro]);
  const [resultados, setResultados] = useState<ResultadosSessao>({ ex: inicial.ex, voc: inicial.voc });
  const [aberturaOk, setAberturaOk] = useState(() => !!inicial.aberturaOk);
  const piloto = useMemo(() => pilotoAbertura(idioma, dia, explicacao), [idioma, dia, explicacao]);
  const fase2 = useMemo(() => pilotoFase2(idioma, dia, explicacao), [idioma, dia, explicacao]);
  const [completa, setCompleta] = useState(() => lerSessao(chave)?.completa ?? false);
  const [msgFim, setMsgFim] = useState<string | null>(null);
  const [voz, setVoz] = useState<boolean | null>(null);
  const [provisorio, setProvisorio] = useState<'ausente' | 'falha' | null>(null);
  const [vel, setVel] = useState<VelocidadeAudio>(() => lerVelocidadeAudio());
  const [refazer, setRefazer] = useState<number | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const primeira = useRef(true);
  const etapa = roteiro[idx];
  const experimento = dia && (explicacao === 'en' || explicacao === 'pt' || !explicacao)
    ? <Laboratorio key={idx} dia={dia} idioma={idioma} en={(explicacao || (idioma === 'br' ? 'en' : 'pt')) === 'en'} />
    : null;
  const cenaAtiva = fase2 || (etapa?.tipo === 'bloco' && etapa.bloco.tipo === 'dialogo' &&
    ((idioma === 'de' && dia === 4) || (idioma === 'ru' && (dia === 2 || dia === 3))));
  const itensBloco: Exercicio[] = useMemo(() => { const b = sessao.blocos.find((x) => x.tipo === 'exercicios'); return b?.tipo === 'exercicios' ? b.itens : []; }, [sessao]);

  useEffect(() => { gravarSalvoCiclos(chave, { pos: idx, ...resultados, aberturaOk }); }, [chave, uidAtual, idx, resultados, aberturaOk]);
  useEffect(() => { salvarSessao(chave, { bloco: Math.max(lerSessao(chave)?.bloco??0, etapa && 'indiceBloco' in etapa ? etapa.indiceBloco : 0), completa }); }, [chave, completa, etapa]);
  useEffect(() => { parar(); if (primeira.current) { primeira.current = false; return; } tituloRef.current?.focus(); if (fase2) tituloRef.current?.closest('section')?.scrollIntoView({ block: 'start' });
    else window.scrollTo?.({ top: 0 });
  }, [idx, fase2]);
  useEffect(() => { temVoz(idioma).then(setVoz); return () => parar(); }, [idioma]);
  useEffect(() => {
    const ouvir = (e: Event) => { const f = (e as CustomEvent<string>).detail; setProvisorio(f === 'voz-do-navegador' ? 'ausente' : f === 'voz-por-falha' ? 'falha' : null); };
    window.addEventListener('linvuu:fonte-audio', ouvir);
    const aoMudar = (e: Event) => setVel((e as CustomEvent<VelocidadeAudio>).detail === 0.75 ? 0.75 : 1);
    window.addEventListener(EVENTO_VELOCIDADE_AUDIO, aoMudar);
    return () => { window.removeEventListener('linvuu:fonte-audio', ouvir); window.removeEventListener(EVENTO_VELOCIDADE_AUDIO, aoMudar); };
  }, []);

  const guardarPratica = useCallback((indices: number[], respostas: Record<number, boolean>) => {
    // A primeira tentativa vale: refazer a série não troca o que já foi registrado.
    setResultados((r) => {
      const ex = { ...r.ex };
      indices.forEach((orig, pos) => { if (typeof respostas[pos] === 'boolean' && typeof ex[orig] !== 'boolean') ex[orig] = respostas[pos]; });
      return { ...r, ex };
    });
  }, []);
  const notaPalavra = (i: number, ok: boolean) => setResultados((r) => ({ ...r, voc: { ...r.voc, [i]: ok } }));
  const concluir = () => { setCompleta(true); if (dia) setMsgFim(concluirDia(idioma, dia, !!usuario)); };

  const praticaCompleta = (e: Extract<Etapa, { tipo: 'pratica' }>) => e.indices.every((i) => typeof resultados.ex[i] === 'boolean');
  const bloqueada = etapa.tipo === 'pratica' && !praticaCompleta(etapa);

  const titulo = (() => {
    switch (etapa.tipo) {
      case 'abertura': return C.abertura;
      case 'escuta': return C.escute;
      case 'passo': return etapa.gramatica.titulo;
      case 'apoio': return C.apoio;
      case 'pratica': return etapa.rotulo === 'fala' ? C.fala : C.pratique;
      case 'respiro': return C.respiro;
      case 'fala': return C.suaVez;
      case 'fechamento': return C.fecho;
      case 'bloco': return T.rotuloBloco[etapa.bloco.tipo];
    }
  })();
  const meta = (() => {
    switch (etapa.tipo) {
      case 'abertura': return `${C.hoje} · ${sessao.duracaoMin} min`;
      case 'escuta': return C.cartoes(etapa.primeiro + 1, etapa.primeiro + etapa.itens.length, etapa.totalPalavras);
      case 'passo': return C.passo(etapa.n, etapa.de);
      case 'pratica': return etapa.rotulo === 'ciclo' ? C.ciclo(etapa.n, etapa.de) : etapa.rotulo === 'serie' ? C.serie(etapa.n, etapa.de) : null;
      default: return null;
    }
  })();

  const corpo = (() => {
    switch (etapa.tipo) {
      case 'abertura': {
        const { curto, resto } = etapa.objetivo ? objetivoCurto(etapa.objetivo) : { curto: C.semObjetivo(sessao.duracaoMin), resto: '' };
        return (
          <>
            {piloto && LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && openings[idioma] ? <FirstReply id={idioma} uid={uidAtual} rate={vel}/> : piloto ? (
              <AberturaPiloto piloto={piloto} idioma={idioma} jaAcertou={aberturaOk} aoAcertar={() => setAberturaOk(true)} />
            ) : (
              <p className={css.lead}><TextoComIdioma texto={curto} idioma={idioma} /></p>
            )}
            {(piloto ? etapa.objetivo : resto) && (
              <details>
                <summary className={`link ${css.mais}`}>{LOCALE.codigo === 'en' ? 'Keep reading' : 'Continuar lendo'}</summary>
                <p className={css.texto}><TextoComIdioma texto={piloto ? (etapa.objetivo ?? '') : resto} idioma={idioma} /></p>
              </details>
            )}
            {fase2 && piloto && aberturaOk && roteiro[idx + 1]?.tipo === 'bloco' && (roteiro[idx + 1] as Extract<Etapa, { tipo: 'bloco' }>).bloco.tipo === 'dialogo' && (
              <p className={css.ponteCena}>{C.ponteParaCena(piloto.fraseCompleta)}</p>
            )}
            <Aquecimento idioma={idioma} />
          </>
        );
      }
      case 'escuta': return fase2 ? (
        <>
        <EscutaGuiada key={idx} itens={etapa.itens} primeiro={etapa.primeiro} idioma={idioma} notas={resultados.voc} aoNota={notaPalavra} />
        {etapa.n === 1 && (idioma === 'de' || idioma === 'es') && experimento}
        </>
      ) : (
        <>
          <p className={css.texto}>{C.escuteSub}</p>
          <ul className={css.cartoes}>
            {etapa.itens.map((p, k) => <CartaoEvocacao key={p.ru} palavra={p} idioma={idioma} nota={resultados.voc[etapa.primeiro + k]} aoNota={(ok) => notaPalavra(etapa.primeiro + k, ok)} />)}
          </ul>
        </>
      );
      case 'passo': return (
        <>
          {etapa.n === 1 && roteiro.findIndex(e => e.tipo === 'passo') === idx && experimento}
          {etapa.contraste && <aside className={css.contraste} aria-label={C.contraste}><strong>{C.contraste}</strong><p><TextoComIdioma texto={etapa.contraste} idioma={idioma} /></p></aside>}
          <p className={css.texto}><TextoComIdioma texto={etapa.texto} idioma={idioma} /></p>
          <Narrar itens={[etapa.texto]} idioma={idioma} explicacao={explicacao} />
          {fase2 && <ExemplosGramaticaSobDemanda gramatica={etapa.gramatica} idioma={idioma} />}
        </>
      );
      case 'apoio': return <Gramatica b={etapa.gramatica} idioma={idioma} explicacao={explicacao} parte="apoio" />;
      case 'pratica': {
        const itens = etapa.indices.map((i) => itensBloco[i]);
        const jaFeito = praticaCompleta(etapa) && refazer !== idx;
        return (
          <>
            {etapa.rotulo === 'fala' && <p className={css.texto}>{C.falaSub}</p>}
            {jaFeito
              ? <><p className={css.feito} role="status">{C.acertos(etapa.indices.filter((i) => resultados.ex[i] === true).length, etapa.indices.length)}</p><button type="button" className="btn btn-ghost" onClick={() => setRefazer(idx)}>{T.refazer}</button></>
              : <Exercicios key={`${idx}:${refazer === idx ? 'r' : 'n'}`} itens={itens} idioma={idioma} autoavaliar aoFinalizar={(resp) => guardarPratica(etapa.indices, resp)} />}
            {bloqueada && <p className={css.dica}>{C.termine}</p>}
          </>
        );
      }
      case 'respiro': return (
        <div className={css.respiro}>
          <p>{C.respiroTexto(etapa.depois, etapa.de)}</p>
          <button type="button" className="btn btn-primary" onClick={() => setIdx(idx + 1)}>{C.seguirSerie}</button>
        </div>
      );
      case 'fala': return <><p className={css.texto}>{C.falaSub}</p><FalaDoBloco key={idx} etapa={etapa} idioma={idioma} /></>;
      case 'bloco': return cenaAtiva && etapa.bloco.tipo === 'dialogo' ? <CenaInterativa key={idx} bloco={etapa.bloco} idioma={idioma} piloto={piloto} aoAvancar={() => setIdx(idx + 1)} /> : <Conteudo b={etapa.bloco} idioma={idioma} explicacao={explicacao} />;
      case 'fechamento': return (
        <>
          <Fechamento sessao={sessao} idioma={idioma} aula={aula} dia={dia} proximo={proximo} sessoesDaAula={sessoesDaAula} resultados={resultados} completa={completa} aoConcluir={concluir} msgFim={msgFim} frasePiloto={piloto && aberturaOk ? piloto.fraseCompleta : undefined} />
          {etapa.tarefa && <p className={css.tarefa}><strong>{C.tarefa}:</strong> {etapa.tarefa}</p>}
        </>
      );
    }
  })();

  const ultima = idx === total - 1;
  return (
    <Memoria idioma={idioma} dia={dia} etapa={idx} explicacao={explicacao}>
    <div className={`sessao ${css.raiz} ${cenaAtiva ? css.raizFase2 : ''}`}>
      <div className={css.progresso}>
        <div className={css.progressoLinha}>
          <strong>{C.etapa(idx + 1, total)}</strong>
          <button type="button" className="sessao-vel-btn" aria-pressed={vel === 0.75} onClick={() => { const prox: VelocidadeAudio = vel === 0.75 ? 1 : 0.75; definirVelocidadeAudio(prox); setVel(prox); }}>
            {LOCALE.codigo === 'pt-BR' ? (vel === 0.75 ? 'Ritmo do áudio: Devagar (0,75×)' : 'Ritmo do áudio: Normal (1×)') : (vel === 0.75 ? 'Audio pace: Slow (0.75×)' : 'Audio pace: Normal (1×)')}
          </button>
        </div>
        <progress className={css.barra} max={total} value={idx + 1} aria-label={C.progressoLabel} />
        {fase2 && (LOCALE.codigo!=='en'||import.meta.env.VITE_ALVO==='apk') && <TrilhaFases etapa={etapa} idx={idx} temDialogo={roteiro.some((e) => e.tipo === 'bloco' && e.bloco.tipo === 'dialogo')} C={C} />}
      </div>
      {voz === false && <p className="nota">{T.semVoz(nomeIdioma ?? idioma)}</p>}
      <div role="status">{provisorio && <p className="nota nota-audio">{provisorio === 'falha' ? T.provisorioFalha : T.provisorio}</p>}</div>
      <section className={css.etapa} aria-labelledby="etapa-titulo">
        {meta && <p className={css.meta}>{meta}</p>}
        <h2 id="etapa-titulo" ref={tituloRef} tabIndex={-1} className={css.titulo}>{titulo}</h2>
        <Retomada />
        {LOCALE.codigo==='en' && import.meta.env.VITE_ALVO!=='apk' && !(etapa.tipo==='abertura' && piloto && openings[idioma]) &&
          <LessonJourney key={'journey-'+idx} id={idioma} index={idx} steps={roteiro} results={resultados}/>}
        {corpo}
      </section>
      {etapa.tipo !== 'respiro' && (
        <div className="sessao-nav">
          <button type="button" className="btn btn-ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>{C.voltar}</button>
          {!ultima && <button type="button" className="btn btn-primary" disabled={bloqueada} onClick={() => setIdx(idx + 1)}>{etapa.tipo === 'abertura' && roteiro[idx + 1]?.tipo === 'escuta' ? C.comecar : C.continuar}</button>}
        </div>
      )}
    </div>
    </Memoria>
  );
}
