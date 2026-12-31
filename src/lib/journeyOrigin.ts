export const entryChannels = ['google','other_search','social','linvuu','external','direct_or_unknown'] as const;
export type EntryChannel = typeof entryChannels[number];

/** Collapse a referrer locally. Neither the referrer nor its query is sent. */
export function entryChannel(referrer: string): EntryChannel {
  if (!referrer) return 'direct_or_unknown';
  try {
    const url = new URL(referrer);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return 'direct_or_unknown';
    const host = url.hostname.toLowerCase();
    if (/^(?:www\.)?linvuu\.com(?:\.br)?$/.test(host)) return 'linvuu';
    if (/^(?:www\.)?google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})$/.test(host)) return 'google';
    if (/(?:^|\.)(?:bing\.com|search\.yahoo\.com|duckduckgo\.com|search\.brave\.com)$/.test(host)) return 'other_search';
    if (/(?:^|\.)(?:facebook\.com|instagram\.com|youtube\.com|tiktok\.com|reddit\.com|x\.com|t\.co|linkedin\.com)$/.test(host)) return 'social';
    return 'external';
  } catch {
    return 'direct_or_unknown';
  }
}
