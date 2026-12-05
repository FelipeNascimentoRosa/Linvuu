import { perfilAtual } from '../i18n/locales.ts';
export const EMAIL_CONTATO_BR = 'contato@linvuu.com.br';
/** E-mail de contato por domínio: o .com.br (e o APK) atende em contato@linvuu.com.br; o .com em contato@linvuu.com. Função, porque o perfil é decidido por requisição no servidor. */
export const emailOficial = (): string => (perfilAtual() === 'global' ? 'contato@linvuu.com' : EMAIL_CONTATO_BR);
export { SITE_URL, SITE_GLOBAL_URL } from './urls';
export const NOME_SITE = 'Linvuu';
export const NOME_LEGAL_LINVUU = 'Felipe Nascimento Rosa';
