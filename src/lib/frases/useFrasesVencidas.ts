import { useEffect, useState } from 'react';
import { armazemFrases, EVENTO_FRASES } from './armazemFrases';

/** Quantas frases de ouro vencem agora para este idioma, lidas só do disco (sem rede). Atualiza quando outra aba ou a própria página grava. */
export function useFrasesVencidas(idioma: string | undefined): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!idioma) return;
    const ler = () => setN(armazemFrases.vencidas(idioma));
    ler();
    window.addEventListener(EVENTO_FRASES, ler);
    window.addEventListener('storage', ler);
    return () => { window.removeEventListener(EVENTO_FRASES, ler); window.removeEventListener('storage', ler); };
  }, [idioma]);
  return n;
}
