import { civil, fundirDiario, isoDia } from '../src/lib/diario';
// Progresso das aulas na conta do aluno (users/{uid}.licoesCompletas, formato "idioma:dia").
// Só o servidor escreve esse campo (as regras do Firestore não deixam o navegador alterá-lo).
import type { Express, Request, Response } from 'express';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { usuario } from './billing';
import { firebaseAdmin, projetoFirebase } from './firebase-admin';
import { registrarFunil } from './funil';

const projeto = projetoFirebase;
const COLECAO = 'users';
const IDIOMA = /^[a-z]{2,3}$/;

function db() {
  return getFirestore(firebaseAdmin());
}

export function registrarProgresso(app: Express) {
  app.post('/api/progresso/diario', async (req, res) => {
    res.set('Cache-Control','private, no-store');
    if (!projeto) { res.sendStatus(503); return; }
    const u=await usuario(req);
    if(!u){res.sendStatus(401);return;}
    const {dias,posicoes,fuso}=req.body??{};
    try {
      if(typeof fuso!=='string'||!fuso||fuso.length>80||!Array.isArray(dias)||dias.length>400||
         !posicoes||typeof posicoes!=='object'||Array.isArray(posicoes)||Object.keys(posicoes).length>100)throw Error();
      const hoje=civil(fuso);
      if(dias.some(d=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>isoDia(hoje)||isoDia(Date.parse(d)/86400000)!==d))throw Error();
      fundirDiario({},dias,posicoes,fuso);
    } catch {res.sendStatus(400);return;}
    try {
      const banco=db(), ref=banco.collection('users').doc(u.uid).collection('progresso').doc('diario');
      const resultado=await banco.runTransaction(async tx=>{
        const antes=(await tx.get(ref)).data()??{};
        const novo=fundirDiario(antes,dias,posicoes,fuso);
        const mudou=novo.fuso!==antes.fuso||novo.diasPraticados.join()!==antes.diasPraticados?.join()||
          Object.keys(posicoes).some(k=>novo.posicoes[k]!==antes.posicoes?.[k]);
        if(mudou)tx.set(ref,novo);
        return {...novo,novosMarcos:novo.marcosAlcancados.filter(m=>!antes.marcosAlcancados?.includes(m))};
      });
      res.json(resultado);
    } catch {res.sendStatus(503);}
  });
  app.get('/api/progresso', async (req: Request, res: Response) => {
    if (!projeto) { res.status(503).json({ error: 'Indisponível no momento.' }); return; }
    const u = await usuario(req);
    if (!u) { res.status(401).json({ error: 'Entre na sua conta.' }); return; }
    try {
      const snap = await db().collection(COLECAO).doc(u.uid).get();
      const lista = snap.exists ? (snap.data()?.licoesCompletas ?? []) : [];
      res.setHeader('Cache-Control', 'private, no-store');
      res.json({ licoes: Array.isArray(lista) ? lista : [] });
    } catch {
      res.status(500).json({ error: 'Não foi possível ler o progresso.' });
    }
  });

  app.post('/api/progresso', async (req: Request, res: Response) => {
    if (!projeto) { res.status(503).json({ error: 'Indisponível no momento.' }); return; }
    const u = await usuario(req);
    if (!u) { res.status(401).json({ error: 'Entre na sua conta.' }); return; }
    const { idioma, dia, feito } = req.body ?? {};
    if (typeof idioma !== 'string' || !IDIOMA.test(idioma) || !Number.isInteger(dia) || dia < 1 || dia > 1000 || typeof feito !== 'boolean') {
      res.status(400).json({ error: 'Pedido inválido.' });
      return;
    }
    const chave = `${idioma}:${dia}`;
    try {
      await db().collection(COLECAO).doc(u.uid).set(
        { licoesCompletas: feito ? FieldValue.arrayUnion(chave) : FieldValue.arrayRemove(chave) },
        { merge: true },
      );
      // Funil: a 1ª, a 4ª (fim da aula 1) e a 8ª sessão concluídas (a 9ª é o paywall). Uma vez por aluno, em qualquer idioma.
      if (feito && (dia === 1 || dia === 4 || dia === 8)) await registrarFunil(dia === 1 ? 'sessao_1' : dia === 4 ? 'sessao_4' : 'sessao_8', u.uid);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Não foi possível salvar o progresso.' });
    }
  });
}
