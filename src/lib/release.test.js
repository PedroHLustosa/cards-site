import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRelease } from './release.js';

const hash = 'a'.repeat(64);
const base = {
  tag_name: 'v1.2.6',
  published_at: '2026-12-10T12:00:00Z',
  body: `Novo.\nSHA-256: ${hash}`,
  assets: [{ name: 'cards.apk', size: 62914560, browser_download_url: 'https://x/cards.apk' }],
};

test('lê versão, data, apk, tamanho e hash de um release válido', () => {
  assert.deepEqual(parseRelease(base), {
    versao: '1.2.6',
    data: '2026-12-10',
    apkUrl: 'https://x/cards.apk',
    tamanhoMb: 60,
    sha256: hash,
  });
});

test('sem cards.apk usa o primeiro .apk', () => {
  const r = parseRelease({
    ...base,
    assets: [
      { name: 'outro.zip', size: 1, browser_download_url: 'https://x/outro.zip' },
      { name: 'app-1.apk', size: 1048576, browser_download_url: 'https://x/app-1.apk' },
    ],
  });
  assert.equal(r.apkUrl, 'https://x/app-1.apk');
});

test('prefere cards.apk quando há vários apks', () => {
  const r = parseRelease({
    ...base,
    assets: [
      { name: 'velho.apk', size: 1, browser_download_url: 'https://x/velho.apk' },
      { name: 'cards.apk', size: 1, browser_download_url: 'https://x/cards.apk' },
    ],
  });
  assert.equal(r.apkUrl, 'https://x/cards.apk');
});

test('sem asset .apk devolve null', () => {
  assert.equal(parseRelease({ ...base, assets: [{ name: 'a.zip', size: 1, browser_download_url: 'https://x/a.zip' }] }), null);
});

test('entradas inválidas devolvem null', () => {
  assert.equal(parseRelease(null), null);
  assert.equal(parseRelease({}), null);
  assert.equal(parseRelease('x'), null);
});

test('corpo sem hash dá sha256 null', () => {
  assert.equal(parseRelease({ ...base, body: 'sem hash' }).sha256, null);
});

test('tag sem o prefixo v também funciona', () => {
  assert.equal(parseRelease({ ...base, tag_name: '1.2.7' }).versao, '1.2.7');
});
