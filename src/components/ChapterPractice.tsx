import {Link} from 'react-router-dom';

export function ChapterPractice({chapter}:{chapter:number}){
 const spelling=chapter===1;
 return <section className="lvr-cena" id="chapter-practice" aria-labelledby="chapter-task">
  <h2 className="lvr-h2" id="chapter-task">{spelling?'Spell your name at reception':'Introduce someone else'}</h2>
  {spelling?<><p>The receptionist asks <span lang="pt-BR">“Como se escreve?”</span> (How do you spell it?). For <span lang="pt-BR">Bia</span>, name each letter separately: <strong lang="pt-BR">bê, i, a</strong>. The first sound in the name is short, but the letter B has its own name.</p>
  <p>Now spell <strong lang="pt-BR">Babi</strong> aloud. Which letter do you need twice?</p></>:<>
  <p><strong lang="pt-BR">Eu sou brasileiro.</strong> A man says “I’m Brazilian.” When you introduce him, say <strong lang="pt-BR">Ele é brasileiro.</strong> The verb changes with the person.</p>
  <p>Now introduce Ana. Say “She’s Brazilian.” Change the pronoun and make the adjective agree.</p></>}
  <details><summary>Check your answer</summary>
   {spelling?<p><strong lang="pt-BR">Bê, a, bê, i.</strong> B comes first and third. Try your own name next.</p>:<p><strong lang="pt-BR">Ela é brasileira.</strong> The verb stays <span lang="pt-BR">é</span> for both “he” and “she”. The adjective ends in <span lang="pt-BR">-a</span> here.</p>}
  </details>
  <p><Link className="btn btn-primary" to={'/curso/br/dia/'+(spelling?2:5)} state={{sampleChapter:chapter}}>{spelling?'Practise spelling · Lesson 1, session 2':'Practise ser · Lesson 2, session 1'}</Link></p>
 </section>
}
