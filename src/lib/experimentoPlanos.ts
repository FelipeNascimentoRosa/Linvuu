import { analytics, ANALYTICS_ID } from './analytics';

export function variantePlano(id:string|null) {
  if (!id || !/^[a-f0-9-]{36}$/.test(id) || !/^[a-f0-9]/.test(id)) return undefined;
  return parseInt(id[0],16)<8 ? 'mensal' : 'anual';
}

export function destaqueConsentido() {
  if(!analytics.configured() || analytics.choice()!=='yes') return;
  try {
    const previo=variantePlano(localStorage.getItem(ANALYTICS_ID));
    if(previo) return previo;
    const id=crypto.randomUUID();
    localStorage.setItem(ANALYTICS_ID,id);
    return variantePlano(id);
  } catch {return;}
}
