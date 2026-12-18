/** Evita oferecer equivalentes conhecidos como se fossem sentidos distintos. */
function grupo(texto: string, en: boolean) {
  const t = texto.normalize('NFC').trim().toLowerCase().replace(/[.!?]+$/, '').trim();
  if (en ? ['hello', 'hi', 'hey'].includes(t) : ['olá', 'oi'].includes(t)) return '👋';
  if (en ? ['bye', 'goodbye'].includes(t) : ['adeus', 'tchau'].includes(t)) return 'despedida';
  return t;
}

function sentidos(texto: string, en: boolean) {
  return (texto || '').replace(/\([^)]*\)/g, '').split(/[,;/]/).map(parte => grupo(parte, en)).filter(Boolean);
}

export function opcoesDeSentido(itens: readonly { pt: string }[], pos: number, en: boolean) {
  const alvo = itens[pos]?.pt;
  if (!alvo?.trim()) return [];
  const lista = [alvo];
  const vistos = new Set(sentidos(alvo, en));
  for (const item of itens) {
    const chaves = sentidos(item.pt, en);
    if (!chaves.length || chaves.some(c => vistos.has(c))) continue;
    chaves.forEach(c => vistos.add(c));
    lista.push(item.pt);
    if (lista.length === 3) break;
  }
  if (lista.length < 2) return [];
  const rot = pos % lista.length;
  return [...lista.slice(rot), ...lista.slice(0, rot)];
}
