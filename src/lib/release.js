/**
 * Lê o JSON do release mais recente da API do GitHub.
 * @param {unknown} json
 * @returns {null | { versao: string, data: string, apkUrl: string, tamanhoMb: number | null, sha256: string | null }}
 */
export function parseRelease(json) {
  if (!json || typeof json !== 'object') return null;
  const r = /** @type {any} */ (json);
  if (typeof r.tag_name !== 'string' || !Array.isArray(r.assets)) return null;

  const apks = r.assets.filter(
    (a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && typeof a.browser_download_url === 'string',
  );
  const apk = apks.find((a) => a.name === 'cards.apk') ?? apks[0];
  if (!apk) return null;

  const hash = typeof r.body === 'string' ? r.body.match(/SHA-256:\s*([a-f0-9]{64})/i) : null;
  return {
    versao: r.tag_name.replace(/^v/i, ''),
    data: typeof r.published_at === 'string' ? r.published_at.slice(0, 10) : '',
    apkUrl: apk.browser_download_url,
    tamanhoMb: typeof apk.size === 'number' ? Math.round(apk.size / 1048576) : null,
    sha256: hash ? hash[1].toLowerCase() : null,
  };
}
