// Texto alternativo das fotos de public/idiomas (conferidas uma a uma em 04/12/2026). O alt descreve o que a foto mostra,
// não repete o nome do curso que já está ao lado: leitor de tela e busca de imagens ganham informação nova.
const FOTOS: Record<string, { pt: string; en: string }> = {
  br: { pt: 'Silhueta do Cristo Redentor no pôr do sol, no Rio de Janeiro', en: 'Silhouette of Christ the Redeemer at sunset, Rio de Janeiro' },
  de: { pt: 'Portão de Brandemburgo, em Berlim', en: 'Brandenburg Gate, Berlin' },
  en: { pt: 'Torre do Big Ben, em Londres', en: 'Big Ben clock tower, London' },
  es: { pt: 'Torres da Sagrada Família, em Barcelona', en: 'Towers of the Sagrada Família, Barcelona' },
  fr: { pt: 'Torre Eiffel vista de baixo, em Paris', en: 'Eiffel Tower seen from below, Paris' },
  it: { pt: 'Arcos do Coliseu, em Roma', en: 'Arches of the Colosseum, Rome' },
  ru: { pt: 'Catedral ortodoxa russa com cúpulas coloridas', en: 'Russian Orthodox cathedral with colourful domes' },
  'uk-towerbridge': { pt: 'Tower Bridge, em Londres', en: 'Tower Bridge, London' },
};

export function altDaFoto(id: string, en: boolean): string {
  const f = FOTOS[id];
  return f ? (en ? f.en : f.pt) : '';
}
