import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/literata';
import './tokens.css';
import './site-publico.css';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles.css';
import './redesign.css';
import './camadas.css';
import App, { precarregarRota } from './App.tsx';
// Aba aberta antes de um deploy: os arquivos antigos sumiram. Recarrega uma vez para pegar a versão nova.
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (sessionStorage.getItem('linvuu:recarregou-preload')) return;
    sessionStorage.setItem('linvuu:recarregou-preload', '1');
  } catch { /* sem sessionStorage: recarrega mesmo assim */ }
  e.preventDefault();
  window.location.reload();
});
import { useAuth, AuthProvider } from './lib/AuthContext';
import { LOCALE, localeLembrado, urlEm } from './i18n';
import { carregarTraducoes } from './lib/content';
import { ErroGeral } from './components/ErroGeral';
import { iniciarCapturaDeErros } from './lib/erros';
import { iniciarWebVitals } from './lib/webVitals';

iniciarCapturaDeErros();
if (import.meta.env.VITE_ALVO !== 'apk') iniciarWebVitals();

// Quem já escolheu outro idioma na barra do topo volta a ele ao abrir um endereço sem prefixo (ex.: um link compartilhado).
const lembrado = localeLembrado();
if (lembrado && lembrado !== LOCALE.codigo && !LOCALE.prefixo) window.location.replace(urlEm(lembrado));
document.documentElement.lang = LOCALE.codigo;

// A app monta de imediato, sem esperar pela sessão do Firebase: as páginas públicas
// pintam já e a sessão resolve em segundo plano. Onde o acesso depende da sessão, a
// decisão continua bloqueada localmente no estado pendente — o useAssinatura mantém
// `carregando` até o onAuthStateChanged responder, e Dia/Gramatica/LivroGramatica só
// pedem conteúdo depois disso (o conteúdo pago nem vem no pacote: o servidor decide).
// Quando a sessão resolve com utilizador, a key muda e a app remonta, como até aqui.
function AplicacaoDaConta() {
  const { usuario } = useAuth();
  return <App key={usuario?.uid ?? 'visitante'} />;
}

// LCP (04/12/2026, docs/lote-mestre/EVIDENCIAS.md): em rede rápida o pacote chegava antes do primeiro quadro e o createRoot
// apagava o HTML pré-renderizado sem que ele fosse pintado; o maior elemento só aparecia depois de todo o JavaScript rodar,
// e o Lighthouse simulado somava o download do JS à LCP (3,5–6 s). Quando o #root já traz a página pré-renderizada, a
// montagem espera o navegador pintar esse HTML (rAF + tarefa seguinte, no máximo 100 ms: aba em segundo plano não pinta).
// O React redesenha o mesmo DOM em seguida; nada muda para quem usa, só a primeira pintura deixa de esperar o JavaScript.
const raiz = document.getElementById('root')!;
// Onde o navegador mede LCP (Chrome, Edge), a montagem espera o próprio registro do candidato: ele só sai quando o quadro é
// apresentado (1–2 quadros depois da pintura) e, se o React troca o nó antes disso, o Chrome descarta o candidato e conta o
// nó novo, já depois do JavaScript (medido em 04/12/2026: com o JS atrasado 500 ms, LCP = primeira pintura). Teto de 250 ms.
// Sem suporte a LCP (Safari, Firefox), basta o navegador pintar uma vez (rAF + tarefa seguinte).
const registroDoLcp = () => new Promise<void>((ok) => {
  try {
    const po = new PerformanceObserver((lista) => { if (lista.getEntries().length) { po.disconnect(); ok(); } });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch { ok(); }
});
const medeLcp = typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes ?? []).includes('largest-contentful-paint');
const esperarPrimeiraPintura = () => (raiz.firstElementChild && !raiz.querySelector('[data-prerender]') && document.visibilityState === 'visible'
  ? Promise.race([medeLcp ? registroDoLcp() : new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok, 0))), new Promise<void>((ok) => setTimeout(ok, medeLcp ? 250 : 100))])
  : Promise.resolve());

// Em inglês os títulos traduzidos das aulas chegam antes da primeira tela (um arquivo pequeno, só do idioma escolhido).
// Com o módulo da rota já em memória (precarregarRota), o React desenha a página de primeira, sem o esqueleto de carregamento.
Promise.all([carregarTraducoes().catch(() => undefined), esperarPrimeiraPintura(), precarregarRota(window.location.pathname)]).finally(() => createRoot(raiz).render(
  <ErroGeral>
    <BrowserRouter basename={LOCALE.prefixo || undefined}>
      <AuthProvider>
        <AplicacaoDaConta />
      </AuthProvider>
    </BrowserRouter>
  </ErroGeral>
));

if(import.meta.env.PROD && import.meta.env.VITE_ALVO!=='apk' && 'serviceWorker' in navigator){
  const iniciar=()=>void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>undefined);
  if(document.readyState==='complete') iniciar();
  else window.addEventListener('load',iniciar,{once:true});
  window.addEventListener('appinstalled',()=>void import('./lib/analytics').then(({analytics})=>analytics.capture('pwa_installed')));
}
