// Confere se todo link e arquivo interno das páginas geradas (dist/) existe.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const BASE = '/cards-site/';

async function htmls(dir) {
  const saida = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) saida.push(...(await htmls(p)));
    else if (e.name.endsWith('.html')) saida.push(p);
  }
  return saida;
}

async function existe(caminho) {
  try {
    const s = await stat(caminho);
    return s.isFile() ? true : (await stat(join(caminho, 'index.html'))).isFile();
  } catch {
    return false;
  }
}

const quebrados = [];
for (const arquivo of await htmls(DIST)) {
  const paginaUrl = BASE + relative(DIST, arquivo).split(sep).join('/').replace(/index\.html$/, '');
  const html = await readFile(arquivo, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const alvo = m[1];
    if (/^(https?:|mailto:|data:|#|javascript:)/.test(alvo)) continue;
    const resolvido = new URL(alvo, 'http://x' + paginaUrl).pathname;
    if (!resolvido.startsWith(BASE)) {
      quebrados.push(`${paginaUrl} -> ${alvo} (fora de ${BASE})`);
      continue;
    }
    const arquivoAlvo = join(DIST, decodeURIComponent(resolvido.slice(BASE.length)));
    if (!(await existe(arquivoAlvo))) quebrados.push(`${paginaUrl} -> ${alvo}`);
  }
}

if (quebrados.length) {
  console.error('Links quebrados:\n' + [...new Set(quebrados)].join('\n'));
  process.exit(1);
}
console.log('Links internos: todos existem.');
