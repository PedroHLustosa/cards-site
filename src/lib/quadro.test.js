import { test } from 'node:test';
import assert from 'node:assert/strict';
import { niveisDeCarga, textoDias, somarDias, diaDaSemana, rotuloDia, diaMes } from './quadro.js';
import { MODELOS } from '../data/modelos.js';

test('carga: normal até 125% da média, alta até 150%, depois sobrecarga', () => {
  assert.deepEqual(niveisDeCarga([4, 4, 4]), { media: 4, niveis: ['normal', 'normal', 'normal'] });
  assert.deepEqual(niveisDeCarga([5, 4, 3]).niveis, ['normal', 'normal', 'normal']);
  assert.deepEqual(niveisDeCarga([6, 3, 3]).niveis, ['alta', 'normal', 'normal']);
  assert.deepEqual(niveisDeCarga([10, 1, 1]).niveis, ['sobrecarga', 'normal', 'normal']);
});

test('carga: sem pontos ou sem pessoas ninguém fica sobrecarregado', () => {
  assert.deepEqual(niveisDeCarga([0, 0]).niveis, ['normal', 'normal']);
  assert.deepEqual(niveisDeCarga([]), { media: 0, niveis: [] });
});

test('texto dos dias da repetição', () => {
  assert.equal(textoDias([0, 1, 2, 3, 4, 5, 6]), 'Todo dia');
  assert.equal(textoDias([5, 1, 2, 3, 4]), 'Seg a sex');
  assert.equal(textoDias([6, 0]), 'Fins de semana');
  assert.equal(textoDias([0, 5, 1]), 'Seg, Sex, Dom');
});

test('datas viram o mês e o ano', () => {
  assert.equal(somarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(somarDias('2028-03-01', -1), '2028-02-29');
  assert.equal(diaDaSemana('2026-12-23'), 3);
  assert.equal(diaMes('2026-12-09'), '09/12');
});

test('rótulo do dia', () => {
  assert.equal(rotuloDia('2026-12-23', '2026-12-23'), 'Hoje');
  assert.equal(rotuloDia('2026-12-24', '2026-12-23'), 'Amanhã');
  assert.equal(rotuloDia('2026-12-22', '2026-12-23'), 'Ontem');
  assert.equal(rotuloDia('2026-12-30', '2026-12-23'), '30/12');
});

test('modelos: ids únicos, última coluna é a de não feito e exemplos em colunas que existem', () => {
  assert.equal(new Set(MODELOS.map((m) => m.id)).size, MODELOS.length);
  for (const m of MODELOS) {
    assert.equal(m.colunas.at(-1)?.cat, 'nao_feita', m.id);
    for (const e of m.exemplos) assert.ok(m.colunas[e.col], `${m.id}: ${e.t}`);
  }
});
