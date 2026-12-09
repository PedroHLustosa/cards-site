// Varredura de segredos: roda no repositório e no site gerado antes de publicar.
import { readdir, readFile } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const REGRAS = [
  { rule: 'supabase-key', re: /sb_(publishable|secret)_[A-Za-z0-9_-]+/ },
  { rule: 'supabase-url', re: /[a-z0-9]{20}\.supabase\.co/i },
  { rule: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { rule: 'jwt', re: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/ },
  { rule: 'service-role', re: /service_role/i },
  { rule: 'smtp', re: /smtp-relay\.brevo\.com/i },
  { rule: 'google-api-key', re: /AIza[0-9A-Za-z_-]{35}/ },
];

const PASTAS_IGNORADAS = new Set(['node_modules', '.git', '.astro', '.local']);
const EXT_BINARIAS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.apk', '.zip']);
// O próprio scanner e seu teste citam os padrões de propósito.
const ARQUIVOS_IGNORADOS = new Set(['scan-secrets.mjs', 'scan-secrets.test.mjs']);

/** @param {string} text @returns {{rule: string, match: string}[]} */
export function scanText(text) {
  const achados = [];
  for (const { rule, re } of REGRAS) {
    const m = text.match(re);
    if (m) achados.push({ rule, match: m[0] });
  }
  return achados;
}

/** @param {string} dir @returns {Promise<{file: string, rule: string}[]>} */
export async function scanDir(dir) {
  const achados = [];
  for (const entrada of await readdir(dir, { withFileTypes: true })) {
    const caminho = join(dir, entrada.name);
    if (entrada.isDirectory()) {
      if (PASTAS_IGNORADAS.has(entrada.name)) continue;
      achados.push(...(await scanDir(caminho)));
    } else if (!EXT_BINARIAS.has(extname(entrada.name).toLowerCase()) && !ARQUIVOS_IGNORADOS.has(basename(entrada.name))) {
      const texto = await readFile(caminho, 'utf8');
      for (const { rule } of scanText(texto)) achados.push({ file: caminho, rule });
    }
  }
  return achados;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const alvos = process.argv.slice(2);
  let total = 0;
  for (const alvo of alvos) {
    try {
      for (const a of await scanDir(alvo)) {
        console.error(`SEGREDO? [${a.rule}] ${a.file}`);
        total++;
      }
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
  if (total > 0) process.exit(1);
  console.log('Varredura de segredos: nada encontrado.');
}
