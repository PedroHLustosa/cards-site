import { SITE } from '../config.js';
import { parseRelease } from '../lib/release.js';

/**
 * Consulta o release mais recente no GitHub. Nunca lança.
 * - ok: há release com APK
 * - sem-release: ainda não existe release (404) ou ele não tem APK anexado
 * - erro: falha de rede, limite de requisições ou resposta inesperada (o link fixo continua valendo)
 * @param {typeof fetch} [fetchFn]
 * @returns {Promise<{ estado: 'ok' | 'sem-release' | 'erro', release: ReturnType<typeof parseRelease> }>}
 */
export async function carregarRelease(fetchFn = fetch) {
  try {
    const resposta = await fetchFn(SITE.apiLatest, { headers: { Accept: 'application/vnd.github+json' } });
    if (resposta.status === 404) return { estado: 'sem-release', release: null };
    if (!resposta.ok) return { estado: 'erro', release: null };
    const json = await resposta.json();
    const release = parseRelease(json);
    if (release) return { estado: 'ok', release };
    const pareceRelease = json && typeof json === 'object' && typeof json.tag_name === 'string';
    return { estado: pareceRelease ? 'sem-release' : 'erro', release: null };
  } catch {
    return { estado: 'erro', release: null };
  }
}
