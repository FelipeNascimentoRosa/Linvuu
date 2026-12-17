import css from './SessaoCiclos.module.css';

/** Uma janela para a situação. O desenho nunca é necessário para resolver a fala. */
export function Janela({ idioma, mudou }: { idioma: string; mudou: boolean }) {
  const rua = idioma === 'fr' || idioma === 'it';
  const gato = idioma === 'ru';
  const suco = idioma === 'en';
  return (
    <svg className={css.janela} viewBox="0 0 400 340" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="340" fill="var(--ceu)" />
      <circle cx={mudou ? 278 : 118} cy="134" r="78" fill="var(--sol)" />
      <path d="M-400 160H0L54 91l48 46v65l65-51 61 15 30-49 73 10 69-48h400v261H0Z" fill="var(--lago)" />
      <path d="M-400 202H0l101-34 91 41 100-51 108 48h400v134H0Z" fill="var(--bosque)" />
      <g fill="var(--nata)">
        <path d="M31 141h11v17H31zm21 0h11v17H52zm281 0h15v24h-15zm24 0h15v24h-15z" />
        <path d="M297 78l6 19 19 6-19 6-6 19-6-19-19-6 19-6zM91 153l4 13 13 4-13 4-4 13-4-13-13-4 13-4z" />
      </g>
      {!rua && <>
        <path d="M-400 245h1200v95H-400z" fill="var(--mesa)" />
        <ellipse cx="208" cy="260" rx="137" ry="17" fill="var(--sombra)" />
        {!gato && Array.from({ length: 20 }, (_, i) => <path key={i} d="M0 0h50v53a25 25 0 0 1-50 0Z" transform={`translate(${(i - 6) * 50} 0)`} fill={i % 2 ? 'var(--nata)' : 'var(--coral)'} />)}
      </>}
      <g stroke="var(--tinta)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        {suco ? <>
          <path d="M126 121h123l-13 128q-48 18-97 0Z" fill="var(--nata)" />
          <path d="M140 164h95l-9 78q-38 12-78 0Z" fill={mudou ? 'var(--ceu)' : 'var(--mel)'} stroke="none" />
          <ellipse cx="187" cy="121" rx="62" ry="10" fill="var(--nata)" />
          <path d="M195 171l26-82 39-11" strokeWidth="15" fill="none" />
          <path d="M195 171l26-82 39-11" stroke="var(--menta)" strokeWidth="6" fill="none" />
          <path d="M153 178l23 4-5 22-22-4zm46 23 17 11-12 19-18-12z" fill="var(--nata)" stroke="none" />
          {!mudou && <g><path d="M272 181c-68-31-65 54-35 76 12 8 27-1 37 3 49 16 78-115-2-79Z" fill="var(--coral)" />
            <path d="M272 181q-4-23-17-31" fill="none" /><path d="M271 173q5-35 45-33-8 33-45 33" fill="var(--menta)" />
            <path d="M239 200l-5 13" stroke="var(--nata)" /></g>}
        </> : gato ? <>
          <path d="M265 236q80 2 46-62" strokeWidth="20" fill="none" />
          <path d="M128 250l-8-152 50 38q30-9 59 0l48-38-5 152Z" fill="var(--tinta)" />
          <path d="M156 175h12m56 0h12m-46 14 7 6 7-6" stroke="var(--sol)" />
        </> : rua ? <>
          <path d="M51 283q10-92 82-92t83 92" fill="var(--coral)" />
          <path d="M201 290q6-112 83-112t86 112" fill="var(--menta)" />
          <circle cx="142" cy="151" r="44" fill="var(--sol)" /><circle cx="273" cy="142" r="44" fill="var(--mesa)" />
          <path d="M95 164q-10-89 77-55l15 25-46-4-29 38ZM232 122q54-62 87 6l6 68-26-25-15-48Z" fill="var(--tinta)" />
          <path d="M159 147v5m93-17v5m-81 27q-5 9-14 4m87-17q8 10 16 3" fill="none" />
        </> : <>
          <ellipse cx="198" cy="245" rx="114" ry="15" fill="var(--nata)" />
          <ellipse cx="284" cy="188" rx="35" ry="29" fill="none" strokeWidth="16" stroke="var(--nata)" />
          <path d="M116 152h163q-5 92-83 92t-80-92Z" fill="var(--coral)" />
          <ellipse cx="197" cy="152" rx="82" ry="17" fill="var(--nata)" />
          <ellipse cx="197" cy="155" rx="64" ry="10" fill="var(--tinta)" stroke="none" />
          <path d="M177 125c18-18-14-24 5-39m22 39c17-17-9-21 5-35" stroke="var(--nata)" fill="none" />
          <path d="M165 186q30 34 63 0" stroke="var(--nata)" fill="none" />
        </>}
      </g>
    </svg>
  );
}
