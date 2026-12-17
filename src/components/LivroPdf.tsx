import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LOCALE } from '../i18n';
import { useUsuarioOpcional } from '../lib/AuthContext';
import { carregarAuth } from '../lib/firebase';
import { edicoesPdf } from '../lib/edicoesPdf';
import { APK } from '../plataforma';

type Estado = 'inicio' | 'baixando' | 'entrar' | 'plano' | 'erro' | 'pronto';

export function LivroPdf({ id }: { id: string }) {
  const usuario = useUsuarioOpcional();
  if (APK || !edicoesPdf[id]) return null;
  return <Edicao key={id + '/' + usuario?.uid} id={id} uid={usuario?.uid} />;
}

function Edicao({ id, uid }: { id: string; uid?: string }) {
  const en = LOCALE.codigo === 'en';
  const { paginas, mb } = edicoesPdf[id];
  const [estado, mudar] = useState<Estado>('inicio');
  const pedido = useRef<AbortController | null>(null);
  useEffect(() => () => pedido.current?.abort(), []);
  const baixar = async () => {
    if (!uid || pedido.current) return;
    const ctrl = new AbortController();
    pedido.current = ctrl;
    const limite = setTimeout(() => ctrl.abort(), 120000);
    mudar('baixando');
    try {
      const { auth } = await carregarAuth();
      const token = auth.currentUser?.uid === uid ? await auth.currentUser.getIdToken() : null;
      if (!token) { mudar('entrar'); return; }
      const r = await fetch('/api/livros/' + id + '/pdf', {
        headers: { Authorization: 'Bearer ' + token }, signal: ctrl.signal, cache: 'no-store', redirect: 'error',
      });
      if (r.status === 401) { mudar('entrar'); return; }
      if (r.status === 402 || r.status === 403) { mudar('plano'); return; }
      if (r.status !== 200 || !r.headers.get('content-type')?.startsWith('application/pdf')) throw new Error();
      const pdf = await r.blob();
      if (await pdf.slice(0, 5).text() !== '%PDF-' || ctrl.signal.aborted || auth.currentUser?.uid !== uid) throw new Error();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(pdf);
      link.download = 'Linvuu-' + id + '.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      mudar('pronto');
    } catch { mudar('erro'); }
    finally { clearTimeout(limite); pedido.current = null; }
  };
  return (
    <div className="lvr-pdf">
      <div>
        <strong>{en ? 'Full book for subscribers' : 'Livro completo para assinantes'}</strong>
        <div>PDF · {paginas} {en ? 'pages' : 'páginas'} · {mb.toLocaleString(en ? 'en-US' : 'pt-BR')} MB</div>
      </div>
      {!uid || estado === 'entrar'
        ? <Link className="btn btn-ghost" to={'/entrar?proximo=' + encodeURIComponent('/livros/' + id)}>{en ? 'Sign in to download' : 'Entrar para baixar'}</Link>
        : estado === 'plano'
          ? <Link className="btn btn-ghost" to="/assinatura">{en ? 'See plans' : 'Ver planos'}</Link>
          : <button type="button" className="btn btn-ghost" disabled={estado === 'baixando'} onClick={baixar}>
            {estado === 'baixando' ? (en ? 'Downloading…' : 'Baixando…') : (en ? 'Download PDF' : 'Baixar PDF')}
          </button>}
      <span role="status">
        {estado === 'erro' && (en ? 'Download failed. Try again.' : 'Não foi possível baixar. Tente novamente.')}
        {estado === 'entrar' && (en ? 'Sign in again to continue.' : 'Entre novamente para continuar.')}
        {estado === 'plano' && (en ? 'This account needs an active plan.' : 'Esta conta precisa de um plano ativo.')}
        {estado === 'pronto' && (en ? 'Download started.' : 'Download iniciado.')}
      </span>
    </div>
  );
}
