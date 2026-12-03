// Ícones de área: balão de conversa para Idiomas.
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const IconeIdiomas = ({ size = 24 }: { size?: number }) => (
  <svg {...base} width={size} height={size}>
    <path d="M4 5h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H8l-3 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
    <path d="M17 9h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3" />
    <path d="M6 9h5" />
  </svg>
);



export const IconeAspas = () => (
  <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true"><path fill="currentColor" d="M0 20V11C0 4.4 3.4.9 10 0v4C6.8 4.7 5.2 6.4 5 9h5v11H0zm15 0V11c0-6.6 3.4-10.1 10-11v4c-3.2.7-4.8 2.4-5 5h5v11H15z" /></svg>
);

export const Chevron = ({ dir = 'right' }: { dir?: 'left' | 'right' | 'down' }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: dir === 'left' ? 'rotate(180deg)' : dir === 'down' ? 'rotate(90deg)' : undefined }}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

// Ícones das seções do guia de gramática (mesmo traço dos demais). Desenhos próprios, só formas simples.
const sec = { ...base, width: 18, height: 18 } as const;
export const IconeCena = () => (<svg {...sec}><path d="M4 5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" /><path d="M6 9h8M6 12h5" /></svg>);
export const IconeAlerta = () => (<svg {...sec}><path d="M12 3 2 20h20L12 3z" /><path d="M12 10v4M12 17v.5" /></svg>);
export const IconeRaio = () => (<svg {...sec}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" /></svg>);
export const IconeCamadas = () => (<svg {...sec}><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>);
export const IconeFrase = () => (<svg {...sec}><path d="M5 7h5v5H7l-2 4M14 7h5v5h-3l-2 4" /></svg>);
export const IconeErro = () => (<svg {...sec}><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></svg>);
export const IconeLista = () => (<svg {...sec}><path d="M9 6h11M9 12h11M9 18h11" /><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" /></svg>);
export const IconeCadeado = () => (<svg {...sec}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
