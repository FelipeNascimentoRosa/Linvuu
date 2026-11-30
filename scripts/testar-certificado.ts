import assert from 'node:assert/strict';
import {
  codigoCertificado,
  escaparXml,
  gerarSvgCertificado,
  resumoCertificados,
  type GrupoCertificado,
} from '../src/lib/certificado';

const grupos: GrupoCertificado[] = [
  { aula: 1, nivel: 'zero', dias: [1, 4] },
  { aula: 2, nivel: 'a1', dias: [5, 8] },
  { aula: 3, nivel: 'a2', dias: [9, 12] },
  { aula: 4, nivel: 'b1', dias: [13, 16] },
];

// 1. Progresso zerado: nada liberado.
const r0 = resumoCertificados(grupos, new Set());
assert.equal(r0.length, 3);
assert.equal(r0[0].nivel, 'A1');
assert.equal(r0[0].aulas, 2);
assert.equal(r0[0].sessoesTotal, 8);
assert.equal(r0[0].sessoesFeitas, 0);
assert.equal(r0[0].concluido, false);
assert.ok(r0[0].horasEstimadas >= 1);

// 2. Progresso parcial em A1 (faltando 1 sessão): ainda não liberado.
const rParcial = resumoCertificados(grupos, new Set([1, 2, 3, 4, 5, 6, 7]));
assert.equal(rParcial[0].sessoesFeitas, 7);
assert.equal(rParcial[0].concluido, false);

// 3. 100% de A1 concluído: A1 liberado, A2/B1 pendentes.
const rA1 = resumoCertificados(grupos, new Set([1, 2, 3, 4, 5, 6, 7, 8]));
assert.equal(rA1[0].concluido, true);
assert.equal(rA1[0].horasEstimadas, 4);
assert.equal(rA1[1].concluido, false);
assert.equal(rA1[2].concluido, false);

// 4. Código determinístico no formato esperado.
const cod1 = codigoCertificado('fr', 'A1', 'Maria da Silva', '2026-11-30');
const cod2 = codigoCertificado('fr', 'A1', '  maria da silva  ', '2026-11-30');
assert.match(cod1, /^LV-[A-Z]{2,3}-(A1|A2|B1)-[A-F0-9]{8}$/);
assert.equal(cod1, cod2, 'normalização de espaços/maiúsculas mantém código estável');

// 5. Escape XML + SVG válido + aviso honesto sem citar MEC.
assert.equal(escaparXml('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&apos;&lt;/script&gt;');

const svgPt = gerarSvgCertificado({
  nome: 'Maria <script>alert(1)</script> & "João"',
  cursoId: 'fr',
  idiomaNome: 'Francês',
  nivel: 'A1',
  aulas: 18,
  horas: 36,
  dataTexto: '30 de novembro de 2026',
  codigo: cod1,
  locale: 'pt-BR',
});
assert.ok(svgPt.startsWith('<svg ') && svgPt.endsWith('</svg>'));
assert.ok(!svgPt.includes('<script>'), 'escape XML impede injeção no SVG');
assert.ok(svgPt.includes('Certificado de conclusão livre emitido pela Linvuu'));
assert.ok(!/\bMEC\b/i.test(svgPt));

const svgEn = gerarSvgCertificado({
  nome: 'John Doe',
  cursoId: 'br',
  idiomaNome: 'Brazilian Portuguese',
  nivel: 'A2',
  aulas: 24,
  horas: 48,
  dataTexto: 'November 30, 2026',
  codigo: 'LV-BR-A2-1234ABCD',
  locale: 'en',
});
assert.ok(svgEn.includes('Certificate of completion'));
assert.ok(svgEn.includes('Not an official certification'));
assert.ok(!/\bMEC\b/i.test(svgEn));

console.log('ok: testes de certificado (domínio, código, escape XML e SVG PT/EN) passaram.');
