import { papelDocente } from '../sobre.ts';
import { AUTORES } from '../livros.ts';
import { REDES } from '../../config/social.ts';
import { EMAIL_CONTATO_BR, NOME_LEGAL_LINVUU, NOME_SITE, SITE_GLOBAL_URL, SITE_URL } from '../../config/site.ts';
import type { EducationalOrganization, Graph, Person } from 'schema-dts';

/** Identificadores absolutos persistentes, compartilhados pelos dois domínios. */
export const ORGANIZATION_ID = 'https://linvuu.com.br/#organization';
export const AUTHOR_ID = 'https://linvuu.com.br/#author';

export const COAUTHOR_ID = 'https://linvuu.com.br/sobre#luiza';

export function grafoInstitucional(codigo: 'pt-BR' | 'en' = 'pt-BR'): Graph {
  const en = codigo === 'en';
  const site = en ? SITE_GLOBAL_URL : SITE_URL;
  const outroSite = en ? SITE_URL : SITE_GLOBAL_URL;
  const organization: EducationalOrganization = {
    '@type': 'EducationalOrganization', '@id': ORGANIZATION_ID,
    name: NOME_SITE, legalName: NOME_LEGAL_LINVUU, url: site, logo: `${site}/brand/linvuu-logo.png`,
    email: en ? 'contato@linvuu.com' : EMAIL_CONTATO_BR,
    sameAs: [outroSite, ...REDES.map((rede) => rede.url).filter(Boolean)],
    address: { '@type': 'PostalAddress', addressLocality: 'São José dos Campos', addressRegion: 'SP', addressCountry: 'BR' },
    founder: [{ '@id': AUTHOR_ID }, { '@id': COAUTHOR_ID }],
  };
  const authors: Person[] = AUTORES.map(a=>({
    '@type': 'Person', '@id': a.id === 'felipe' ? AUTHOR_ID : COAUTHOR_ID,
    name: a.nome, url: site + '/sobre#' + a.id, sameAs: [...a.links],
    jobTitle: papelDocente(a.id, codigo),
    affiliation: { '@id': ORGANIZATION_ID },
  }));
  return { '@context': 'https://schema.org', '@graph': [organization, ...authors] };
}
