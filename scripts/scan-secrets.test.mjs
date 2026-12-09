import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanText, scanDir } from './scan-secrets.mjs';

const regras = (texto) => scanText(texto).map((a) => a.rule);

test('detecta chave publishable do Supabase', () => {
  assert.deepEqual(regras('EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_abc123'), ['supabase-key']);
});

test('detecta a URL do projeto Supabase', () => {
  assert.deepEqual(regras('https://abcdefghijklmnopqrst.supabase.co'), ['supabase-url']);
});

test('detecta chave privada PEM', () => {
  assert.deepEqual(regras('-----BEGIN PRIVATE KEY-----'), ['private-key']);
});

test('detecta JWT', () => {
  assert.deepEqual(regras('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc'), ['jwt']);
});

test('detecta service_role', () => {
  assert.deepEqual(regras('a chave service_role'), ['service-role']);
});

test('detecta SMTP do Brevo', () => {
  assert.deepEqual(regras('host smtp-relay.brevo.com'), ['smtp']);
});

test('texto normal não gera alerta', () => {
  assert.deepEqual(scanText('Olá, esse é um texto normal sobre cards e prazos.'), []);
});

test('scanDir acha segredo em arquivo e ignora node_modules', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'scan-'));
  await mkdir(join(dir, 'node_modules'));
  await writeFile(join(dir, 'node_modules', 'x.js'), 'service_role');
  await writeFile(join(dir, 'ok.md'), 'tudo certo');
  await writeFile(join(dir, 'ruim.md'), 'sb_publishable_zzz');
  const achados = await scanDir(dir);
  assert.deepEqual(
    achados.map((a) => [a.file.split(/[\\/]/).pop(), a.rule]),
    [['ruim.md', 'supabase-key']],
  );
});
