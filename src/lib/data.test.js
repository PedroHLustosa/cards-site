import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dataLonga, dataCurta } from './data.js';

test('data longa em português, sem deslocar o dia por fuso', () => {
  assert.equal(dataLonga(new Date('2026-12-09T00:00:00Z')), '9 de dezembro de 2026');
  assert.equal(dataLonga(new Date('2026-01-01T00:00:00Z')), '1 de janeiro de 2026');
});

test('data curta dd/mm/aaaa', () => {
  assert.equal(dataCurta(new Date('2026-12-09T00:00:00Z')), '09/12/2026');
});

test('aceita texto ISO (vem da API do GitHub)', () => {
  assert.equal(dataLonga('2026-12-10'), '10 de dezembro de 2026');
});
