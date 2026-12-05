// Endereços dos dois domínios. Módulo sem dependências: i18n/locales.ts lê daqui e config/site.ts reexporta, sem o ciclo
// site.ts ↔ locales.ts apontado pelo madge em 04/12/2026.
export const SITE_URL = 'https://linvuu.com.br';
/** Domínio internacional: inglês na raiz. O .com.br fica com o público brasileiro. O espanhol não é língua de interface. */
export const SITE_GLOBAL_URL = 'https://linvuu.com';
