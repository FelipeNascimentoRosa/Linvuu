import { Suspense, useEffect } from 'react';
import { lazyPre } from './lib/lazyPre';
import { APK } from './plataforma';
import { AnalyticsConsent } from './components/AnalyticsConsent';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Home from '@plataforma/Home';
import Cursos from '@plataforma/Cursos';
// Portugues, Sobre, PorQue, Contato e ExcluirConta só existem no site: no build do APK o vite.config troca esses módulos por um vazio.
const Curso = lazyPre(() => import('@plataforma/Curso'));
const Dia = lazyPre(() => import('@plataforma/Dia'));
const Conta = lazyPre(() => import('./pages/Conta'));
// Revisão espaçada do Web: só no site (no APK a rota redireciona e o módulo vira vazio, ver vite.config).
const Revisao = lazyPre(() => import('./pages/Revisao'));
const Frases = lazyPre(() => import('./pages/Frases'));
const RevisaoPublica = lazyPre(() => import('./pages/RevisaoPublica'));
const Assinatura = lazyPre(() => import('@plataforma/Assinatura'));
const Legal = lazyPre(() => import('@plataforma/Legal').then((m) => ({ default: m.Legal })));
const Gramatica = lazyPre(() => import('./pages/Gramatica'));
const Verbete = lazyPre(() => import('./pages/Verbete'));
const Glossario = lazyPre(() => import('./pages/Glossario'));
// Guia de bolso (frases por situação): só no site, em português; no APK a rota redireciona.
const Travel = lazyPre(() => import('./pages/Travel'));
const GuiaBolso = lazyPre(() => import('./pages/GuiaBolso'));
const LivroGramatica = lazyPre(() => import('@plataforma/LivroGramatica'));
const LivrosIndice = lazyPre(() => import('./pages/Livros').then((m) => ({ default: m.LivrosIndice })));
const LivroPagina = lazyPre(() => import('./pages/Livros').then((m) => ({ default: m.LivroPagina })));
const LivroCapitulo = lazyPre(() => import('./pages/Livros').then((m) => ({ default: m.LivroCapitulo })));
const Sobre = lazyPre(() => import('./pages/Sobre'));
const AulasRusso = lazyPre(() => import('./pages/AulasRusso'));
// Materiais gratuitos (guias de alfabeto): só existe no site, em português; no APK o módulo vira vazio (vite.config).
const MateriaisIndice = lazyPre(() => import('./pages/MateriaisGratuitos').then((m) => ({ default: m.MateriaisIndice })));
const AlfabetoPagina = lazyPre(() => import('./pages/MateriaisGratuitos').then((m) => ({ default: m.AlfabetoPagina })));
// Páginas de dúvida (/gramatica/<idioma>/<slug>): só no site, em português; no APK o módulo vira vazio (vite.config).
const Duvida = lazyPre(() => import('./pages/Duvida'));
const PorQue = lazyPre(() => import('./pages/PorQue'));
const Contato = lazyPre(() => import('./pages/Contato'));
const ExAlunosUdemy = lazyPre(() => import('./pages/ExAlunosUdemy'));
const ExcluirConta = lazyPre(() => import('./pages/ExcluirConta'));

// Pré-carga do módulo da rota aberta (main.tsx espera por ela antes de montar): a página pré-renderizada continua na tela
// até o React ter o módulo e desenhá-la de novo, sem o esqueleto <Carregando /> no meio (LCP e piscada, 04/12/2026).
// Padrões por segmento, na mesma forma das <Route> abaixo ('*' = um segmento qualquer).
const ROTAS_PREGUICOSAS: [string, { precarregar: () => Promise<unknown> }][] = [
  ['curso/*', Curso], ['curso/*/dia/*', Dia], ['curso/*/revisao', Revisao], ['curso/*/frases', Frases],
  ['entrar', Conta], ['cadastro', Conta], ['glossario', Glossario], ['glossario/*', Glossario], ['guia-de-bolso', GuiaBolso], ['guia-de-bolso/*', GuiaBolso], ['guia-de-bolso/*/*', GuiaBolso], ['gramatica', Gramatica], ['gramatica/*', Gramatica], ['gramatica/*/*', Duvida],
  ['livro/gramatica-ru', LivroGramatica], ['livros', LivrosIndice], ['livros/*', LivroPagina], ['livros/*/capitulo/*', LivroCapitulo],
  ['travel-phrasebook', Travel], ['travel-phrasebook/*/*', Travel],
  ['materiais-gratuitos', MateriaisIndice], ['materiais-gratuitos/*', AlfabetoPagina], ['russo-online', AulasRusso], ['sobre', Sobre],
  ['por-que-linvuu', PorQue], ['contato', Contato], ['revisao', RevisaoPublica], ['ex-alunos-udemy', ExAlunosUdemy], ['assinatura', Assinatura], ['conta', Assinatura],
  ['privacidade', Legal], ['termos', Legal], ['excluir-conta', ExcluirConta],
];
export function precarregarRota(caminho: string): Promise<unknown> {
  const semPrefixo = LOCALE.prefixo && caminho.startsWith(LOCALE.prefixo) ? caminho.slice(LOCALE.prefixo.length) : caminho;
  const partes = semPrefixo.split('/').filter(Boolean);
  const casa = (padrao: string) => { const q = padrao.split('/'); return q.length === partes.length && q.every((x, i) => x === '*' || x === partes[i]); };
  const rota = ROTAS_PREGUICOSAS.find(([padrao]) => casa(padrao));
  const modulo = rota ? rota[1].precarregar().catch(() => undefined) : Promise.resolve();
  // Dados que a página busca ao montar: com eles em cache, a primeira montagem já sai igual ao HTML pré-renderizado (sem pulo).
  // Teto de 1,5 s: uma API lenta nunca segura a página; nesse caso ela monta como antes e busca sozinha.
  const dados = casa('livros/*/capitulo/*')
    ? import('./lib/livrosCliente').then((l) => Promise.all([l.carregarCapitulo(partes[1], Number(partes[3])), l.carregarSumario(partes[1])]))
    : casa('gramatica') && !APK ? import('./components/HubGramatica').then((h) => h.precarregarDadosHub()) : Promise.resolve();
  const teto = new Promise((ok) => setTimeout(ok, 1500));
  return Promise.all([modulo, Promise.race([dados.catch(() => undefined), teto])]);
}
import { Header, BarraInferior, Footer, PrimeiraAbertura } from '@plataforma/Chrome';
import { SugestaoIdioma } from './components/SugestaoIdioma';
import NaoEncontrada from './pages/NaoEncontrada';
import Carregando from './components/Carregando';
import { LOCALE, useT } from './i18n';
import { indisponivelNoDominio } from './lib/disponibilidadeDominio';

function RolarAoTopo() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Rotas lazy podem montar depois do efeito: aguarda o destino real, sem atrasar a navegação.
      const rolar = () => { const alvo = document.getElementById(hash.slice(1)); if (!alvo) return false; alvo.scrollIntoView(); return true; };
      if (rolar()) return;
      const observer = new MutationObserver(() => { if (rolar()) observer.disconnect(); });
      observer.observe(document.getElementById('conteudo-principal') ?? document.body, { childList: true, subtree: true });
      const limite = setTimeout(() => observer.disconnect(), 5000);
      return () => { clearTimeout(limite); observer.disconnect(); };
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// Páginas de dia da área do aluno (/curso/:id/dia/:n): sem bloco de newsletter no rodapé.
const AREA_ALUNO = /^\/curso\/[^/]+\/dia\//;
// Dentro do app Android: sem a barra de idiomas do topo e sem o rodapé longo; navegação por abas embaixo.
const NATIVO = APK;
if (NATIVO && typeof document !== 'undefined') document.documentElement.dataset.plataforma = 'nativo';

export default function App() {
  const { pathname } = useLocation();
  const t = useT();
  return (
    <>
      <a href="#conteudo-principal" className="skip-link">{t.geral.pular}</a>
      <RolarAoTopo />
      {!NATIVO && <SugestaoIdioma />}
      <Header />
      <main id="conteudo-principal" className={!NATIVO ? 'site-camadas' : undefined} tabIndex={-1}>
        <Suspense fallback={<Carregando />}>
        {!NATIVO && indisponivelNoDominio(LOCALE.codigo === 'en' ? 'global' : 'br', pathname) ? <NaoEncontrada /> : <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/portugues" element={<Navigate to={NATIVO ? '/' : '/curso/br'} replace />} />
          <Route path="/brazilian-portuguese" element={<Navigate to="/curso/br" replace />} />
          <Route path="/curso/:id" element={<Curso />} />
          <Route path="/curso/:id/dia/:n" element={<Dia />} />
          <Route path="/curso/:id/revisao" element={NATIVO ? <Navigate to="/" replace /> : <Revisao />} />
          <Route path="/curso/:id/frases" element={NATIVO ? <Navigate to="/" replace /> : <Frases />} />
          <Route path="/entrar" element={<Conta modo="entrar" />} />
          <Route path="/cadastro" element={<Conta modo="cadastro" />} />
          <Route path="/glossario" element={NATIVO ? <Navigate to="/" replace /> : <Glossario />} />
          <Route path="/glossario/:idioma/:termo" element={NATIVO ? <Navigate to="/" replace /> : <Verbete />} />
          <Route path="/glossario/:idioma" element={NATIVO ? <Navigate to="/" replace /> : <Glossario />} />
          <Route path="/guia-de-bolso" element={NATIVO ? <Navigate to="/" replace /> : <GuiaBolso />} />
          <Route path="/guia-de-bolso/:idioma" element={NATIVO ? <Navigate to="/" replace /> : <GuiaBolso />} />
          <Route path="/guia-de-bolso/:idioma/:slug" element={NATIVO ? <Navigate to="/" replace /> : <GuiaBolso />} />
          <Route path="/gramatica" element={<Gramatica />} />
          <Route path="/gramatica/:id" element={<Gramatica />} />
          <Route path="/gramatica/:id/:slug" element={NATIVO ? <Navigate to="/" replace /> : <Duvida />} />
          <Route path="/livro/gramatica-ru" element={<LivroGramatica />} />
          <Route path="/livros" element={<LivrosIndice />} />
          <Route path="/livros/:id" element={<LivroPagina />} />
          <Route path="/livros/:id/capitulo/:n" element={<LivroCapitulo />} />
          <Route path="/travel-phrasebook" element={NATIVO ? <Navigate to="/" replace /> : <Travel />} />
          <Route path="/travel-phrasebook/:language/:topic" element={NATIVO ? <Navigate to="/" replace /> : <Travel />} />
          <Route path="/materiais-gratuitos" element={NATIVO ? <Navigate to="/" replace /> : <MateriaisIndice />} />
          <Route path="/materiais-gratuitos/:slug" element={NATIVO ? <Navigate to="/" replace /> : <AlfabetoPagina />} />
          <Route path="/russo-online" element={NATIVO ? <Navigate to="/" replace /> : <AulasRusso />} />
          <Route path="/sobre" element={NATIVO ? <Navigate to="/" replace /> : <Sobre />} />
          <Route path="/por-que-linvuu" element={NATIVO ? <Navigate to="/" replace /> : <PorQue />} />
          <Route path="/contato" element={NATIVO ? <Navigate to="/" replace /> : <Contato />} />
          <Route path="/revisao" element={NATIVO ? <Navigate to="/" replace /> : <RevisaoPublica />} />
          <Route path="/ex-alunos-udemy" element={NATIVO ? <Navigate to="/" replace /> : <ExAlunosUdemy />} />
          <Route path="/assinatura" element={NATIVO ? <Navigate to="/conta" replace /> : <Assinatura />} />
          {NATIVO && <Route path="/conta" element={<Assinatura />} />}
          <Route path="/privacidade" element={<Legal tipo="privacidade" />} />
          <Route path="/termos" element={<Legal tipo="termos" />} />
          <Route path="/excluir-conta" element={NATIVO ? <Navigate to="/conta#excluir-conta" replace /> : <ExcluirConta />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>}
        </Suspense>
      </main>
      <AnalyticsConsent />
      {!AREA_ALUNO.test(pathname) && !NATIVO && <Footer />}
      {NATIVO && !AREA_ALUNO.test(pathname) && <BarraInferior />}
      {NATIVO && <PrimeiraAbertura />}
    </>
  );
}

