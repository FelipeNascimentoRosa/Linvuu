// Testa as funções reais de persistência com transações atômicas em memória.
import assert from 'node:assert/strict';
import { mock } from 'node:test';
const documentos = new Map();
let falha = false, fila = Promise.resolve();
const db = {
  collection: c => ({ doc: id => ({ chave: c + '/' + id, set: async dados => {
    if (falha) throw new Error('indisponivel'); documentos.set(c + '/' + id, dados);
  } }) }),
  runTransaction(fn) {
    const p = fila.then(() => {
      if (falha) throw new Error('indisponivel');
      return fn({ get: async ref => ({ data: () => documentos.get(ref.chave) }),
        set: (ref, dado, opts) => documentos.set(ref.chave, opts?.merge ? { ...documentos.get(ref.chave), ...dado, pagamentos: { ...documentos.get(ref.chave)?.pagamentos, ...dado.pagamentos } } : dado), delete: ref => documentos.delete(ref.chave) });
    });
    fila = p.catch(() => {}); return p;
  },
};
mock.module('firebase-admin/firestore', { namedExports: { getFirestore: () => db } });
mock.module('../server/firebase-admin.ts', { namedExports: { firebaseAdmin: () => ({}) } });
const { recibosWebhook: r } = await import('../server/webhook-recibos.ts');
const { gravarRegistro } = await import('../server/acesso.ts');
const reservas = await Promise.all([r.reservar('evt_1'), r.reservar('evt_1')]);
assert.equal(reservas.filter(x => x.estado === 'processar').length, 1);
assert.equal(reservas.filter(x => x.estado === 'ocupado').length, 1);
const dono = reservas.find(x => x.estado === 'processar').dono;
await r.liberar('evt_1', 'outro');
assert.equal((await r.reservar('evt_1')).estado, 'ocupado');
await r.concluir('evt_1', dono);
assert.equal((await r.reservar('evt_1')).estado, 'concluido');
documentos.set('billing_eventos/evt_2', { dono: 'velho', ate: 1 });
const novo = await r.reservar('evt_2');
assert.equal(novo.estado, 'processar');
await assert.rejects(r.concluir('evt_2', 'velho'));
await r.liberar('evt_2', novo.dono);
assert.equal((await r.reservar('evt_2')).estado, 'processar');
await gravarRegistro('qa', { pagamentos: { cs_1: 100 } });
await gravarRegistro('qa', { pagamentos: { cs_1: 200, cs_2: 250 } });
assert.deepEqual(documentos.get('acessos/qa').pagamentos, { cs_1: 100, cs_2: 250 });
falha = true;
await assert.rejects(r.reservar('evt_3'));
await assert.rejects(gravarRegistro('qa', { atualizadoEm: 123 }), 'falha de persistência deve chegar ao webhook');
console.log('OK: concorrência, reentrega, reserva expirada, proprietário e persistência obrigatória.');
