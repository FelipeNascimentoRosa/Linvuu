import { useEffect, useRef, useState } from 'react';
import { falar } from './audio';
import { analytics } from './analytics';

export const AMOSTRA_BR = 'Oi, bom dia. Um café, por favor.';

// O acervo usa o id do curso (br). A etiqueta HTML de idioma continua pt-BR.
export function useAudioDemo(idioma: string, local: 'hero' | 'method' | 'diagnostic', etapa = 0) {
  const atual = useRef<AbortController | null>(null);
  const [tocando, setTocando] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    setErro(false);
    setTocando(false);
    return () => atual.current?.abort();
  }, [idioma, etapa]);

  const tocar = async (texto: string) => {
    atual.current?.abort();
    const pedido = new AbortController();
    atual.current = pedido;
    setTocando(true);
    setErro(false);
    let iniciou = false;
    try {
      const resultado = await falar(texto, idioma, (fonte) => {
        if (iniciou || pedido.signal.aborted) return;
        iniciou = true;
        void analytics.capture('audio_played', {
          page: local === 'diagnostic' ? 'diagnostic' : 'home',
          study_language: idioma, origin: local + '-' + fonte,
        });
      }, pedido.signal);
      if (!pedido.signal.aborted && resultado !== 'cancelado') setErro(resultado === 'erro' || !iniciou);
    } catch {
      if (!pedido.signal.aborted) setErro(true);
    } finally {
      if (!pedido.signal.aborted) setTocando(false);
    }
  };
  return { tocar, tocando, erro };
}
