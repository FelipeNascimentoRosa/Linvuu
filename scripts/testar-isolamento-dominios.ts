import assert from 'node:assert/strict';
import { redirecionamentoDeDominio } from '../server/dominio.ts';
import { indisponivelNoDominio } from '../src/lib/disponibilidadeDominio.ts';
// Conteúdo que só existe no outro domínio: não é servido aqui e segue, num único 301, para o domínio da explicação certa
// (português = .com.br; inglês = .com).
for (const [host, rota, perfil, destino] of [
  ['linvuu.com', '/livros/ru', 'global', 'https://linvuu.com.br/livros/ru?a=1'],
  ['linvuu.com', '/materiais-gratuitos/alfabeto-russo', 'global', 'https://linvuu.com.br/materiais-gratuitos/alfabeto-russo?a=1'],
  ['linvuu.com', '/curso/en/dia/1', 'global', 'https://linvuu.com.br/curso/en/dia/1?a=1'],
  ['linvuu.com.br', '/curso/br/dia/1', 'br', 'https://linvuu.com/curso/br/dia/1?a=1'],
  ['linvuu.com.br', '/gramatica/br', 'br', 'https://linvuu.com/gramatica/br?a=1'],
] as const) {
  assert.equal(redirecionamentoDeDominio(host, rota, 'a=1'), destino, `${host}${rota} vai ao domínio certo`);
  assert.equal(indisponivelNoDominio(perfil, rota), true);
}
assert.equal(indisponivelNoDominio('global', '/livros/br'), false);
assert.equal(indisponivelNoDominio('br', '/livros/ru'), false);
assert.equal(indisponivelNoDominio('global', '/curso/it/dia/1'), false);
assert.equal(redirecionamentoDeDominio('www.linvuu.com', '/livros', 'a=1'), 'https://linvuu.com/livros?a=1');
console.log('Domínios mantidos e rotas sem conteúdo identificadas.');
