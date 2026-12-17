import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const raiz = process.cwd();
const outDir = path.resolve(process.env.LINVUU_RELATORIOS || '.relatorios/G2');
fs.mkdirSync(outDir, { recursive: true });

// Pega um MP3 público real
const firstMp3 = fs.readdirSync(path.join(raiz, 'public', 'audio', 'en')).find((f) => f.endsWith('.mp3'));
if (!firstMp3) throw new Error('Nenhum MP3 público encontrado em public/audio/en');
const mp3Rota = `/audio/en/${firstMp3}`;

const alvos = [
  { dominio: 'linvuu.com.br', rota: '/' },
  { dominio: 'linvuu.com.br', rota: '/curso/en/dia/1' },
  { dominio: 'linvuu.com.br', rota: '/gramatica/en' },
  { dominio: 'linvuu.com.br', rota: '/entrar' },
  { dominio: 'linvuu.com.br', rota: mp3Rota },
  { dominio: 'linvuu.com', rota: '/' },
  { dominio: 'linvuu.com', rota: '/curso/br/dia/1' },
  { dominio: 'linvuu.com', rota: '/gramatica/es' },
  { dominio: 'linvuu.com', rota: '/entrar' },
  { dominio: 'linvuu.com', rota: mp3Rota },
];

type Amostra = {
  dominio: string;
  rota: string;
  amostra: number;
  status: number;
  contentType: string;
  bytes: number;
  ttfbMs: number;
  cacheControl: string;
  age: string;
  cfCacheStatus: string;
  localidade: string;
};

const todas: Amostra[] = [];

for (let i = 1; i <= 5; i++) {
  for (const alvo of alvos) {
    const url = `https://${alvo.dominio}${alvo.rota}`;
    const t0 = performance.now();
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    const ttfbMs = Math.round(performance.now() - t0);
    const buf = await res.arrayBuffer();
    const ray = res.headers.get('cf-ray') ?? '';
    const localidade = ray.includes('-') ? ray.split('-').pop()! : '';
    todas.push({
      dominio: alvo.dominio,
      rota: alvo.rota,
      amostra: i,
      status: res.status,
      contentType: (res.headers.get('content-type') ?? '').split(';')[0],
      bytes: buf.byteLength,
      ttfbMs,
      cacheControl: res.headers.get('cache-control') ?? '',
      age: res.headers.get('age') ?? '',
      cfCacheStatus: res.headers.get('cf-cache-status') ?? '',
      localidade,
    });
  }
  if (i < 5) await new Promise((r) => setTimeout(r, 600));
}

const csvHeader = 'dominio,rota,amostra,status,content_type,bytes,ttfb_ms,cache_control,age,cf_cache_status,localidade';
const csvRows = todas.map((a) => [
  a.dominio,
  a.rota,
  a.amostra,
  a.status,
  a.contentType,
  a.bytes,
  a.ttfbMs,
  `"${a.cacheControl.replace(/"/g, '""')}"`,
  a.age,
  a.cfCacheStatus,
  a.localidade,
].join(','));
fs.writeFileSync(path.join(outDir, 'desempenho-amostras.csv'), [csvHeader, ...csvRows].join('\n') + '\n', 'utf8');

function mediana(nums: number[]): number {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Math.round((s[m - 1] + s[m]) / 2) : s[m];
}

const mdLinhas: string[] = [
  '# G2 — Medição de desempenho ao vivo (5 amostras espaçadas por rota)',
  '',
  '| Domínio | Rota | Status | Tipo | Bytes | TTFB mediana (ms) | Faixa TTFB (ms) | Cache-Control | CF-Cache-Status | Colo |',
  '|---|---|---|---|---:|---:|---:|---|---|---|',
];

for (const alvo of alvos) {
  const grupo = todas.filter((a) => a.dominio === alvo.dominio && a.rota === alvo.rota);
  const ttfbs = grupo.map((g) => g.ttfbMs);
  const min = Math.min(...ttfbs);
  const max = Math.max(...ttfbs);
  const med = mediana(ttfbs);
  const ultimo = grupo[grupo.length - 1];
  const cfStatuses = [...new Set(grupo.map((g) => g.cfCacheStatus || '-'))].join('/');
  const colos = [...new Set(grupo.map((g) => g.localidade || '-'))].join('/');
  mdLinhas.push(`| \`${alvo.dominio}\` | \`${alvo.rota}\` | ${ultimo.status} | \`${ultimo.contentType}\` | ${ultimo.bytes} | ${med} | ${min}–${max} | \`${ultimo.cacheControl || '-'}\` | \`${cfStatuses}\` | \`${colos}\` |`);
}

fs.writeFileSync(path.join(outDir, 'desempenho-resumo.md'), mdLinhas.join('\n') + '\n', 'utf8');
console.log(mdLinhas.join('\n'));
