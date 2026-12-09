import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tipoInfo } from './tipos.js';

test('cada tipo tem a cor do app', () => {
  assert.equal(tipoInfo('novidade').cor, '#3B82F6');
  assert.equal(tipoInfo('correcao').cor, '#F97316');
  assert.equal(tipoInfo('aviso').cor, '#EF4444');
  assert.equal(tipoInfo('embreve').cor, '#8B5CF6');
});

test('cada tipo tem o rótulo em português', () => {
  assert.equal(tipoInfo('novidade').rotulo, 'Novidade');
  assert.equal(tipoInfo('correcao').rotulo, 'Correção');
  assert.equal(tipoInfo('aviso').rotulo, 'Aviso');
  assert.equal(tipoInfo('embreve').rotulo, 'Em breve');
});

test('tipo desconhecido lança erro claro', () => {
  assert.throws(() => tipoInfo('x'), /Tipo de post inválido: x/);
});
