// Medição leve de Core Web Vitals (LCP, INP, CLS) apenas no website e só enviada se houver consentimento opt-in.
import { APK } from '../plataforma';
import { analytics, rotaAnalytics } from './analytics';

export type WebVitalMetric = 'LCP' | 'INP' | 'CLS';
export type WebVitalRating = 'good' | 'needs-improvement' | 'poor';
export type WebVitalReport = { metric: WebVitalMetric; value: number; rating: WebVitalRating };

const LIMITES: Record<WebVitalMetric, readonly [number, number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
};

/** Classifica o valor medido nos limiares oficiais de Core Web Vitals do Google. */
export function classificarWebVital(metric: WebVitalMetric, value: number): WebVitalRating {
  const [bom, ruim] = LIMITES[metric];
  if (value <= bom) return 'good';
  if (value <= ruim) return 'needs-improvement';
  return 'poor';
}

/** Arredonda o valor para evitar precisão excessiva em agregações: ms inteiros (LCP/INP) ou 4 casas decimais (CLS). */
export function arredondarWebVital(metric: WebVitalMetric, value: number): number {
  const v = Number.isFinite(value) && value >= 0 ? value : 0;
  return metric === 'CLS' ? Math.round(v * 10000) / 10000 : Math.round(v);
}

let ligado = false;

/** Inicia observadores nativos de PerformanceObserver para LCP, INP e CLS no navegador (inativo no APK). */
export function iniciarWebVitals(reportar?: (item: WebVitalReport) => void): () => void {
  if (APK || typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return () => {};
  if (!reportar) {
    if (ligado) return () => {};
    ligado = true;
  }

  let lcp: number | null = null;
  let clsMax = 0;
  let clsSessao = 0;
  let clsPrimeiro = 0;
  let clsUltimo = 0;
  let teveShift = false;
  const interacoes = new Map<number, number>();
  const observadores: PerformanceObserver[] = [];
  let enviado = false;

  const emitir = reportar ?? ((item: WebVitalReport) => {
    const caminho = window.location.pathname.replace(/^\/en(?=\/|$)/, '') || '/';
    const rota = rotaAnalytics(caminho);
    void analytics.capture('web_vital', {
      ...(rota?.page ? { page: rota.page } : {}),
      metric: item.metric,
      value: item.value,
      cwv_rating: item.rating,
    });
  });

  const registrar = (type: string, opts: PerformanceObserverInit, onEntry: (entry: PerformanceEntry) => void) => {
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) onEntry(entry);
      });
      obs.observe(opts);
      observadores.push(obs);
    } catch { /* navegador não suporta este tipo de métrica */ }
  };

  registrar('largest-contentful-paint', { type: 'largest-contentful-paint', buffered: true }, (entry) => {
    lcp = entry.startTime;
  });

  registrar('layout-shift', { type: 'layout-shift', buffered: true }, (entry) => {
    const ls = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
    if (ls.hadRecentInput || typeof ls.value !== 'number') return;
    teveShift = true;
    if (clsSessao > 0 && entry.startTime - clsUltimo < 1000 && entry.startTime - clsPrimeiro < 5000) {
      clsSessao += ls.value;
    } else {
      clsSessao = ls.value;
      clsPrimeiro = entry.startTime;
    }
    clsUltimo = entry.startTime;
    if (clsSessao > clsMax) clsMax = clsSessao;
  });

  registrar('event', { type: 'event', buffered: true, durationThreshold: 40 } as PerformanceObserverInit, (entry) => {
    const ev = entry as PerformanceEntry & { interactionId?: number };
    if (!ev.interactionId || ev.interactionId <= 0) return;
    const prev = interacoes.get(ev.interactionId) ?? 0;
    if (entry.duration > prev && (interacoes.size < 200 || interacoes.has(ev.interactionId))) {
      interacoes.set(ev.interactionId, entry.duration);
    }
  });

  const enviar = () => {
    if (enviado) return;
    enviado = true;
    const report = (metric: WebVitalMetric, raw: number) => {
      const value = arredondarWebVital(metric, raw);
      emitir({ metric, value, rating: classificarWebVital(metric, value) });
    };
    if (lcp !== null) report('LCP', lcp);
    if (teveShift) report('CLS', clsMax);
    if (interacoes.size > 0) {
      const ordenadas = [...interacoes.values()].sort((a, b) => b - a);
      const idx = Math.min(ordenadas.length - 1, Math.floor(ordenadas.length / 50));
      report('INP', ordenadas[idx]!);
    }
    for (const obs of observadores) obs.disconnect();
  };

  const aoEsconder = () => {
    if (document.visibilityState === 'hidden') enviar();
  };
  document.addEventListener('visibilitychange', aoEsconder);
  window.addEventListener('pagehide', enviar);

  return () => {
    document.removeEventListener('visibilitychange', aoEsconder);
    window.removeEventListener('pagehide', enviar);
    for (const obs of observadores) obs.disconnect();
  };
}
