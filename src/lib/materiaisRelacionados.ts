/**
 * Páginas gratuitas que cada curso (/curso/:id, só no site em português) aponta. Dados mínimos de propósito:
 * importar ALFABETOS ou DUVIDAS aqui levaria os textos inteiros para o pacote do APK.
 * scripts/testar-inventario-seo.ts confere cada entrada contra ALFABETOS, DUVIDAS e os livros.
 */
export const ALFABETO_DO_CURSO: Record<string, string> = {
  ru: 'alfabeto-russo', de: 'alfabeto-alemao', fr: 'alfabeto-frances', it: 'alfabeto-italiano', es: 'alfabeto-espanhol',
};
export const DUVIDA_DO_CURSO: Record<string, { slug: string; titulo: string }> = {
  es: { slug: 'falsos-amigos', titulo: 'Falsos amigos do espanhol que enganam brasileiros' },
  en: { slug: 'present-perfect', titulo: 'Present perfect vs. simple past em inglês' },
  de: { slug: 'der-die-das', titulo: 'Der, die ou das: como saber o gênero em alemão' },
};
export const caminhoAlfabeto = (slug: string) => `/materiais-gratuitos/${slug}`;

export interface MaterialDoCurso { para: string; rotulo: string; nota: string }
/** Links internos dos materiais gratuitos de um curso, na ordem em que ajudam o aluno novo. */
export function materiaisDoCurso(id: string, nome: string, comLivro: boolean): MaterialDoCurso[] {
  const n = nome.toLowerCase();
  const lista: MaterialDoCurso[] = [{ para: `/curso/${id}/dia/1`, rotulo: `Aula 1 de ${n}`, nota: 'A primeira aula completa, com áudio e exercícios corrigidos. Grátis.' }];
  const alfabeto = ALFABETO_DO_CURSO[id];
  if (alfabeto) lista.push({ para: caminhoAlfabeto(alfabeto), rotulo: `Guia do alfabeto de ${n}`, nota: 'Letras e sons em uma página, com áudio e teste rápido.' });
  if (comLivro) {
    lista.push({ para: `/livros/${id}`, rotulo: `Livro de ${n}`, nota: 'Sumário completo e dois capítulos para ler sem cadastro.' });
    lista.push({ para: `/livros/${id}/capitulo/1`, rotulo: 'Capítulo 1 do livro', nota: 'Leitura gratuita, com áudio nas frases.' });
    lista.push({ para: `/livros/${id}/capitulo/2`, rotulo: 'Capítulo 2 do livro', nota: 'Leitura gratuita, com áudio nas frases.' });
  }
  const d = DUVIDA_DO_CURSO[id];
  if (d) lista.push({ para: `/gramatica/${id}/${d.slug}`, rotulo: d.titulo, nota: 'Uma dúvida de gramática respondida com exemplos e erros comuns.' });
  return lista;
}
