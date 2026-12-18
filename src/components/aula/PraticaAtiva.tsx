import { useEffect, useRef, useState } from 'react';
import { falar } from '../../lib/audio';
import { LOCALE } from '../../i18n';
import css from './SessaoCiclos.module.css';

type Som = 'parado' | 'tocando' | 'carregando' | 'pausa' | 'erro';

export function useEstudio(texto: string, idioma: string, aoOuvir: () => void) {
  const [som, emitir] = useState<Som>('parado');
  const [repetindo, repetir] = useState(false);
  const controle = useRef<AbortController | null>(null);
  function encerrar() {
    controle.current?.abort();
    controle.current = null;
    emitir('parado');
    repetir(false);
  }
  useEffect(() => {
    const ocultar = () => { if (document.hidden) encerrar(); };
    document.addEventListener('visibilitychange', ocultar);
    return () => {
      document.removeEventListener('visibilitychange', ocultar);
      controle.current?.abort();
    };
  }, [texto, idioma]);

  function iniciar(loop: boolean) {
    encerrar();
    const ac = new AbortController();
    controle.current = ac;
    repetir(loop);
    let timer: ReturnType<typeof setTimeout>;
    ac.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
    const tocar = async () => {
      if (ac.signal.aborted) return;
      emitir('carregando');
      const resultado = await falar(texto, idioma, () => {
        if (!ac.signal.aborted) { emitir('tocando'); aoOuvir(); }
      }, ac.signal).catch(() => 'erro');
      if (ac.signal.aborted) return;
      if (loop && resultado === 'ok' && !document.hidden) {
        emitir('pausa');
        timer = setTimeout(tocar, 2000);
      } else {
        encerrar();
        if (resultado === 'erro') emitir('erro');
      }
    };
    void tocar();
  }
  return { som, repetindo, encerrar,
    ouvir: () => controle.current ? encerrar() : iniciar(false),
    alternar: () => repetindo ? encerrar() : iniciar(true) };
}

export function Disco({ pausa }: { pausa: boolean }) {
  const en = LOCALE.codigo === 'en';
  return <div className={css.estudio} data-pausa={pausa}>
    <div className={css.disco} aria-hidden="true"><span>L</span></div>
    <strong>{pausa ? (en ? 'Your turn' : 'Sua vez') : (en ? 'Listen' : 'Escute')}</strong>
  </div>;
}

export function Oficina({ modelo, lang, valor, alterar, apoiar }: {
  modelo: string; lang: string; valor: string; alterar: (v: string) => void; apoiar: () => void;
}) {
  const en = LOCALE.codigo === 'en';
  const [aberta, abrir] = useState(false);
  const palavras = modelo.trim().split(/\s+/);
  const letras = palavras.length === 1;
  const pecas = letras ? Array.from(modelo) : palavras.map(p => p.replace(/[.,!?]/g, ''));
  const ordem = [...new Set(pecas)].reverse();
  const titulo = letras ? (en ? 'Build with letters' : 'Montar com letras') : (en ? 'Build with words' : 'Montar com palavras');
  return <div className={css.oficina}>
    <button type="button" aria-expanded={aberta} onClick={() => { if (!aberta) apoiar(); abrir(!aberta); }}>
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2" y="3" width="6" height="6" rx="1"/><rect x="11" y="3" width="7" height="6" rx="1"/><rect x="2" y="12" width="16" height="5" rx="1"/></svg>
      {titulo}
    </button>
    {aberta && <div role="group" aria-label={titulo}>
      {ordem.map(p => <button type="button" key={p} lang={lang} onClick={() => alterar((valor.trim() + (letras || !valor.trim() ? '' : ' ') + p).slice(0, 120))}>{p}</button>)}
      <button type="button" disabled={!valor} onClick={() => alterar('')}>{en ? 'Clear' : 'Limpar'}</button>
    </div>}
  </div>;
}
