/** O que a revisão espaçada sabe reabrir de um bloco da aula (modelo puro).
 *
 *  Antes só o bloco `exercicios` voltava, e só quando tinha erro. Agora também o bloco `palavras` (vocabulário) entra:
 *  cada palavra vira um item de autoavaliação (`repeat`: ouvir, lembrar, conferir a resposta-modelo e se avaliar).
 *  Os itens derivados são determinísticos a partir do conteúdo, então `assinaturaExercicios` detecta qualquer edição. */
import type { Bloco, Exercicio, Palavra } from '../aulas';

/** Itens de evocação de um bloco de vocabulário: a palavra e o áudio à frente, o significado como resposta-modelo. */
export function palavrasComoExercicios(itens: readonly Palavra[]): Exercicio[] {
  const vistos = new Set<string>();
  return itens.filter((p) => !vistos.has(p.ru) && !!vistos.add(p.ru)).map((p, i) => ({
    id: `vocab-${String(i + 1).padStart(2, '0')}`,
    tipo: 'repeat' as const,
    enunciado: p.ru,
    audio: p.audio ?? p.ru,
    respostaEsperada: p.pt, // `pt` guarda o significado na língua da explicação do curso (inglês nos cursos do .com)
    ...(p.translit ? { explicacao: p.translit } : {}),
  }));
}

/** Itens que a revisão pode reabrir para este bloco, ou `null` se o bloco não entra na revisão espaçada. */
export function itensRevisaveis(bloco: Bloco | undefined): Exercicio[] | null {
  if (!bloco) return null;
  if (bloco.tipo === 'exercicios') return bloco.itens;
  if (bloco.tipo === 'palavras') return palavrasComoExercicios(bloco.itens);
  return null;
}
