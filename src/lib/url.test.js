import { test } from 'node:test';
import assert from 'node:assert/strict';
import { url } from './url.js';

test('prefixa o base do GitHub Pages', () => {
  assert.equal(url('/baixar/', '/cards-site'), '/cards-site/baixar/');
});

test('aceita caminho sem barra inicial', () => {
  assert.equal(url('baixar/', '/cards-site'), '/cards-site/baixar/');
});

test('aceita base com barra no final', () => {
  assert.equal(url('/baixar/', '/cards-site/'), '/cards-site/baixar/');
});

test('base raiz não duplica barras', () => {
  assert.equal(url('/baixar/', '/'), '/baixar/');
});

test('caminho vazio vira a raiz do base', () => {
  assert.equal(url('', '/cards-site'), '/cards-site/');
});
