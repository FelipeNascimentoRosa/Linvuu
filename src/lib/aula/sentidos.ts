/** Evita oferecer equivalentes conhecidos como se fossem sentidos distintos. */
function grupo(texto: string, en: boolean) {
  const t = texto.normalize('NFC').trim().toLowerCase().replace(/[.!?]+$/, '').trim();
  if (en ? ['hello', 'hi', 'hey'].includes(t) : ['olá', 'oi'].includes(t)) return '👋';
  return t;
}

export function opcoesDeSentido(itens: readonly { pt: string }[], pos: number, en: boolean) {
  const alvo = itens[pos]?.pt;
  if (!alvo?.trim()) return [];
  const lista = [alvo];
  const vistos = new Set([grupo(alvo, en)]);
  for (const item of itens) {
    const chave = grupo(item.pt, en);
    if (!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    lista.push(item.pt);
    if (lista.length === 3) break;
  }
  if (lista.length < 2) return [];
  const rot = pos % lista.length;
  return [...lista.slice(rot), ...lista.slice(0, rot)];
}
