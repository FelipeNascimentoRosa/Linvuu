export type FaixaBytes =
  | { tipo: 'completa' }
  | { tipo: 'invalida' }
  | { tipo: 'faixa'; start?: number; end?: number; suffix?: number };

export function analisarCabecalhoRange(cabecalho: string | undefined): FaixaBytes {
  if (!cabecalho || !cabecalho.trim()) return { tipo: 'completa' };
  const m = /^bytes=(\d*)-(\d*)$/i.exec(cabecalho.trim());
  if (!m) return { tipo: 'invalida' };
  const [, iniStr, fimStr] = m;
  if (!iniStr && !fimStr) return { tipo: 'invalida' };
  if (!iniStr) {
    const suffix = Number(fimStr);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return { tipo: 'invalida' };
    return { tipo: 'faixa', suffix };
  }
  const start = Number(iniStr);
  if (!Number.isSafeInteger(start) || start < 0) return { tipo: 'invalida' };
  if (!fimStr) return { tipo: 'faixa', start };
  const end = Number(fimStr);
  if (!Number.isSafeInteger(end) || end < start) return { tipo: 'invalida' };
  return { tipo: 'faixa', start, end };
}
