// Nomes de tabela com rolagem e cabeçalhos em branco (src/lib/tabelaAcessivel.ts): o nome nunca fica vazio, muda com as colunas e
// nomes repetidos no mesmo bloco ganham número. Origem: segunda opinião de acessibilidade da IBM (Equal Access) e axe, 05/12/2026.
import assert from 'node:assert/strict';
import { CABECALHO_EM_BRANCO, nomeDaTabela, nomesUnicos } from '../src/lib/tabelaAcessivel.ts';

assert.equal(nomeDaTabela('', [], 'Tabela'), 'Tabela', 'título vazio usa o padrão');
assert.equal(nomeDaTabela(undefined, ['', ' '], 'Tabela'), 'Tabela', 'colunas em branco não entram no nome');
assert.equal(nomeDaTabela('A armadilha', ['Pessoa', 'Singular', 'Plural', 'Extra'], 'Tabela'), 'A armadilha: Pessoa, Singular, Plural', 'até três colunas');
assert.notEqual(nomeDaTabela('Verbos', ['ser', 'estar'], 'T'), nomeDaTabela('Verbos', ['ter', 'haver'], 'T'), 'colunas diferentes dão nomes diferentes');
assert.deepEqual(nomesUnicos(['A', 'B', 'A', 'A']), ['A', 'B', 'A (2)', 'A (3)'], 'repetidos ganham número');
assert.deepEqual(nomesUnicos(['A', 'B']), ['A', 'B'], 'nomes únicos ficam como estão');
assert.ok(CABECALHO_EM_BRANCO.trim().length > 0, 'a célula de cabeçalho em branco tem texto para leitor de tela');
console.log('Tabelas acessíveis: nome nunca vazio, único por bloco e cabeçalho em branco com texto.');
