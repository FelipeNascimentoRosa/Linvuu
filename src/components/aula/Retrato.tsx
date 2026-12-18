import css from './SessaoCiclos.module.css';

export function Retrato({ nome }: { nome: string }) {
  const n = nome.toLowerCase();
  const longo = /emma|marina|camille|martin|clara|giulia|anna|анна|вера|vera/.test(n);
  const oculos = /martin|ben|макс|max|clara|joão/.test(n);
  const tom = /tom|том|marina|lucas|giulia|anton|антон/.test(n);
  const ruivo = /emma|marco|вера|vera|ben/.test(n);
  const pele = tom ? 'var(--cena-pele-bronze)' : 'var(--cena-pele)';
  const cabelo = ruivo ? 'var(--cena-canela)' : 'var(--cena-vinil)';
  return <svg viewBox="0 0 100 100" aria-hidden="true" className={css.retrato}>
    <circle cx="50" cy="50" r="50" fill={longo ? 'var(--sol)' : 'var(--ceu)'} />
    <g fill={cabelo}>
      {longo && <path d="M19 47Q17 9 51 9Q83 9 82 48L89 83H12Z"/>}
      <ellipse cx="50" cy="39" rx="31" ry="30"/>
      {tom && [26,40,55,69].map((x,i)=><circle key={x} cx={x} cy={i===0 || i===3?27:19} r="13"/>)}
    </g>
    <path d="M7 104Q11 77 48 77Q87 76 94 104" fill={longo?'var(--tinta)':'var(--coral)'}/>
    <path fill={pele} d="M40 68v12q10 14 20 0V68M25 41Q25 19 50 19T75 41V46C86 40 85 60 74 59Q70 76 50 78Q30 76 26 59C15 60 14 40 25 46Z"/>
    <path fill={cabelo} d={longo?'M22 44Q12 11 51 11Q84 11 77 46Q59 40 49 24Q42 36 22 44':'M23 45Q13 9 54 12Q85 11 76 45L68 30Q46 39 33 30Z'}/>
    <g fill="var(--cena-vinil)">
      <ellipse cx="39" cy="49" rx="2.5" ry="4"/><ellipse cx="61" cy="49" rx="2.5" ry="4"/>
      <path d="M32 43Q39 37 44 42M56 42Q64 37 68 43"/>
      <path d="M41 61Q50 65 59 61Q51 75 41 61"/>
    </g>
    {oculos && <g stroke="var(--cena-vinil)" strokeWidth="2" fill="none">
      <circle cx="38" cy="50" r="9"/><circle cx="62" cy="50" r="9"/><path d="M47 49H53"/>
    </g>}
  </svg>;
}
