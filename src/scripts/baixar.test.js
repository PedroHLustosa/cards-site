import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregarRelease } from './baixar.js';

const releaseOk = {
  tag_name: 'v1.2.6',
  published_at: '2026-12-10T12:00:00Z',
  body: '',
  assets: [{ name: 'cards.apk', size: 1048576, browser_download_url: 'https://x/cards.apk' }],
};
const resp = (status, json) => ({ ok: status >= 200 && status < 300, status, json: async () => json });

test('release válido devolve estado ok com os dados', async () => {
  const r = await carregarRelease(async () => resp(200, releaseOk));
  assert.equal(r.estado, 'ok');
  assert.equal(r.release.versao, '1.2.6');
  assert.equal(r.release.apkUrl, 'https://x/cards.apk');
});

test('404 significa que ainda não há release', async () => {
  const r = await carregarRelease(async () => resp(404, { message: 'Not Found' }));
  assert.deepEqual(r, { estado: 'sem-release', release: null });
});

test('release sem apk anexado também conta como sem release', async () => {
  const r = await carregarRelease(async () => resp(200, { ...releaseOk, assets: [] }));
  assert.deepEqual(r, { estado: 'sem-release', release: null });
});

test('falha de rede devolve erro e não lança', async () => {
  const r = await carregarRelease(async () => {
    throw new TypeError('Failed to fetch');
  });
  assert.deepEqual(r, { estado: 'erro', release: null });
});

test('limite de requisições (403) devolve erro, não "sem release"', async () => {
  const r = await carregarRelease(async () => resp(403, { message: 'rate limit' }));
  assert.deepEqual(r, { estado: 'erro', release: null });
});

test('resposta que não é um release devolve erro', async () => {
  const r = await carregarRelease(async () => resp(200, {}));
  assert.deepEqual(r, { estado: 'erro', release: null });
});

test('JSON quebrado devolve erro', async () => {
  const r = await carregarRelease(async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError('Unexpected token');
    },
  }));
  assert.deepEqual(r, { estado: 'erro', release: null });
});
