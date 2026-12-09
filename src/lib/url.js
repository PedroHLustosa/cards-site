/**
 * Monta um caminho interno respeitando o base do GitHub Pages (/cards-site).
 * @param {string} path
 * @param {string} [base]
 */
export function url(path, base = import.meta.env?.BASE_URL ?? '/') {
  const b = base.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}
