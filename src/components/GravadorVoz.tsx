import { useEffect, useRef, useState } from 'react';
import { LOCALE } from '../i18n';

type Estado = 'pedindo' | 'parado' | 'gravando' | 'pronto';
const LIMITE_SEG = 20;

/** Gravador local no navegador (MediaRecorder API): nada sai do aparelho; o aluno compara a própria fala com o modelo. */
export function GravadorVoz({ idioma, aoUsar }: { idioma: string; aoUsar?: (ativo: boolean) => void }) {
  const suportado = typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  const pt = LOCALE.codigo === 'pt-BR';
  const [estado, setEstado] = useState<Estado>('parado');
  const [url, setUrl] = useState<string | null>(null);
  const [segundos, setSegundos] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [erro, setErro] = useState('');

  const geracao = useRef(0);
  const gravacao = useRef<string | null>(null);
  useEffect(() => {
    aoUsar?.(estado === 'pedindo' || estado === 'gravando' || tocando);
  }, [aoUsar, estado, tocando]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const limparTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const pararTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const pararReproducao = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setTocando(false);
  };

  useEffect(() => {
    return () => {
      geracao.current++;
      limparTimer();
      try { if (recorderRef.current?.state === 'recording') recorderRef.current.stop(); } catch { /* encerrado */ }
      pararTracks();
      pararReproducao();
      if (gravacao.current) URL.revokeObjectURL(gravacao.current);
    };
  }, []);

  if (!suportado) return null;

  const pararGravacao = () => {
    limparTimer();
    try {
      if (recorderRef.current && recorderRef.current.state === 'recording') recorderRef.current.stop();
    } catch {
      pararTracks();
      setEstado('parado');
    }
  };

  const iniciar = async () => {
    const token = ++geracao.current;
    setEstado('pedindo');
    setErro('');
    pararReproducao();
    if (url) { URL.revokeObjectURL(url); gravacao.current = null; setUrl(null); }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (token !== geracao.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunksRef.current.push(ev.data); };
      rec.onstop = () => {
        if (token !== geracao.current) return;
        limparTimer();
        pararTracks();
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        chunksRef.current = [];
        if (blob.size > 0) {
          gravacao.current = URL.createObjectURL(blob);
          setUrl(gravacao.current);
          setEstado('pronto');
        } else {
          setEstado('parado');
        }
      };
      setSegundos(0);
      setEstado('gravando');
      rec.start();
      timerRef.current = window.setInterval(() => {
        setSegundos((s) => {
          if (s + 1 >= LIMITE_SEG) { pararGravacao(); return LIMITE_SEG; }
          return s + 1;
        });
      }, 1000);
    } catch {
      if (token !== geracao.current) return;
      pararTracks();
      setEstado('parado');
      setErro(pt
        ? 'Não foi possível acessar o microfone. Libere a permissão no navegador para comparar sua voz.'
        : 'Could not access the microphone. Allow microphone access in your browser to record your voice.');
    }
  };

  const ouvirPropriaVoz = () => {
    if (!url) return;
    if (tocando) { pararReproducao(); return; }
    const el = new Audio(url);
    audioRef.current = el;
    el.onended = () => setTocando(false);
    el.onerror = () => {
      setTocando(false);
      setErro(pt ? 'Não foi possível reproduzir sua gravação neste aparelho.' : 'Could not play your recording on this device.');
    };
    setTocando(true);
    void el.play().catch(() => setTocando(false));
  };

  return (
    <div className="gravador-voz" data-idioma={idioma}>
      {estado === 'pedindo' ? <span role="status">{pt ? 'Aguardando permissão do microfone…' : 'Waiting for microphone permission…'}</span> : estado !== 'gravando' ? (
        <button type="button" className="btn btn-ghost gravador-btn" onClick={() => void iniciar()}>
          {url
            ? (pt ? 'Regravar minha voz' : 'Record again')
            : (pt ? 'Gravar e comparar minha voz' : 'Record & compare my voice')}
        </button>
      ) : (
        <button type="button" className="btn btn-primary gravador-btn" onClick={pararGravacao}>
          {pt ? `Parar gravação (${segundos}s)` : `Stop recording (${segundos}s)`}
        </button>
      )}
      {url && estado === 'pronto' && (
        <button type="button" className="btn btn-ghost gravador-btn" onClick={ouvirPropriaVoz}>
          {tocando ? (pt ? 'Parar reprodução' : 'Stop playback') : (pt ? 'Ouvir minha voz' : 'Play my voice')}
        </button>
      )}
      <span className="gravador-nota" aria-live="polite">
        {estado === 'gravando'
          ? (pt ? 'Gravando só neste aparelho…' : 'Recording on this device only…')
          : (pt ? 'Gravação local (fica só neste aparelho)' : 'Local recording (stays on this device)')}
      </span>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
