import { randomUUID } from 'node:crypto';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseAdmin } from './firebase-admin';

export type ReservaWebhook = { estado: 'concluido' } | { estado: 'ocupado' } | { estado: 'processar'; dono: string };
export type RecibosWebhook = {
  reservar: (id: string) => Promise<ReservaWebhook>;
  concluir: (id: string, dono: string) => Promise<void>;
  liberar: (id: string, dono: string) => Promise<void>;
};

// Um recibo por evento, compartilhado entre instâncias e reinícios. A reserva
// expira após cinco minutos para recuperar processos interrompidos.
export const recibosWebhook: RecibosWebhook = {
  async reservar(id) {
    const db = getFirestore(firebaseAdmin());
    const ref = db.collection('billing_eventos').doc(id);
    const dono = randomUUID();
    return db.runTransaction(async tx => {
      const dado = (await tx.get(ref)).data();
      if (dado?.estado === 'concluido') return { estado: 'concluido' as const };
      if (dado?.ate > Date.now()) return { estado: 'ocupado' as const };
      tx.set(ref, { estado: 'processando', dono, ate: Date.now() + 300_000 });
      return { estado: 'processar' as const, dono };
    });
  },
  async concluir(id, dono) {
    const db = getFirestore(firebaseAdmin());
    const ref = db.collection('billing_eventos').doc(id);
    await db.runTransaction(async tx => {
      const dado = (await tx.get(ref)).data();
      if (dado?.dono !== dono) throw new Error('reserva-expirada');
      tx.set(ref, { estado: 'concluido', concluidoEm: Date.now() });
    });
  },
  async liberar(id, dono) {
    const db = getFirestore(firebaseAdmin());
    const ref = db.collection('billing_eventos').doc(id);
    await db.runTransaction(async tx => {
      if ((await tx.get(ref)).data()?.dono === dono) tx.delete(ref);
    });
  },
};
