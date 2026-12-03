// Teste de ida e volta: compor(separar(x)) === x byte a byte para as aulas 1 e 2 de todo curso que tem `aulas/`
// e para os dias 1–8 dos cursos CURADOS em inglês (ru/en, fr/en, it/en). Também confere que, onde as partes
// já existem em disco, compor(partes) é idêntico ao arquivo-fonte.
//   node scripts/testar-compor-aulas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { alvoDe, compor, lerPasta, separar } from './compor-aulas.mjs';

const raiz = path.resolve(import.meta.dirname, '..');
const idiomas = path.join(raiz, 'content', 'idiomas');
const cursos = [];
for (const id of fs.readdirSync(idiomas).sort()) if (fs.existsSync(path.join(idiomas, id, 'aulas'))) cursos.push(id);
for (const id of ['fr', 'it', 'ru']) if (fs.existsSync(path.join(idiomas, id, 'en'))) cursos.push(`${id}/en`);

let ok = 0; let falhas = 0; const falha = (m) => { console.error(`FALHA ${m}`); falhas++; };

for (const curso of cursos) {
  const alvo = alvoDe(curso);
  for (const aula of [1, 2]) for (const u of alvo.unidades(aula)) {
    const rot = `${curso} ${alvo.curado ? 'dia' : 'aula'} ${u}`;
    const fonte = alvo.fonte(u);
    if (!fs.existsSync(fonte)) { falha(`${rot}: arquivo-fonte ausente`); continue; }
    const original = fs.readFileSync(fonte, 'utf8');
    try {
      const partes = separar(original, alvo.primeiroDia(u), rot);
      // passa pelo mesmo caminho do disco: o texto das partes é o que seria gravado
      const volta = compor(JSON.parse(JSON.stringify(partes)), rot);
      if (volta !== original) { falha(`${rot}: ida e volta difere (${original.length} → ${volta.length} bytes)`); continue; }
      // nenhuma sessão fica sem partes e nenhum bloco some
      const n = Object.keys(partes).filter((f) => f !== '00-cabecalho.json').reduce((s, f) => s + JSON.parse(partes[f]).blocos.length, 0);
      const orig = JSON.parse(original);
      const total = (orig.sessoes ?? [orig.sessao]).reduce((s, x) => s + x.blocos.length, 0);
      if (n !== total) { falha(`${rot}: ${n} blocos nas partes, ${total} no original`); continue; }
      // se as partes existem em disco, têm de estar em dia com o arquivo-fonte
      if (fs.existsSync(alvo.pasta(u))) {
        const emDisco = compor(lerPasta(alvo.pasta(u)), rot);
        if (emDisco !== original) { falha(`${rot}: partes em disco divergem do arquivo-fonte (rode compor-aulas)`); continue; }
      }
      ok++;
    } catch (e) { falha(`${rot}: ${e.message}`); }
  }
}
console.log(`testar-compor-aulas: ${ok} arquivos com ida e volta idêntica (${cursos.length} cursos: ${cursos.join(', ')}), ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
