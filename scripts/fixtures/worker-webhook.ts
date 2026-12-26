// Fixture exclusivamente local. Não importar no Worker de produção.
import { httpServerHandler } from 'cloudflare:node';
import express from 'express';
import Stripe from 'stripe';
import { registrarWebhookCobranca } from '../../server/billing-webhook';
const app = express();
const feitos = new Set<string>();
const pendentes = new Map<string, string>();
let chamadas = 0;
registrarWebhookCobranca(app, {
  stripe: new Stripe('sk_test_fixture_local'), segredo: () => 'whsec_fixture_local',
  recibos: {
    async reservar(id) {
      if (feitos.has(id)) return { estado: 'concluido' };
      if (pendentes.has(id)) return { estado: 'ocupado' };
      pendentes.set(id, id); return { estado: 'processar', dono: id };
    },
    async concluir(id) { feitos.add(id); pendentes.delete(id); },
    async liberar(id) { pendentes.delete(id); },
  },
  async invalidar(cliente) {
    chamadas++;
    await new Promise(r => setTimeout(r, 100));
    if (cliente === 'cus_falha') throw new Error('falha-persistencia');
  },
});
app.use(express.json());
app.get('/estado', (_req, res) => { res.json({ chamadas, concluidos: feitos.size }); });
app.listen(3000);
export default httpServerHandler({ port: 3000 });
