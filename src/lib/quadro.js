// Regras do app usadas nas demonstrações da página inicial. São as mesmas do app de verdade.

/** Pontos de cada dificuldade (escala padrão). */
export const PONTOS = { facil: 1, medio: 3, dificil: 5 };

/**
 * Nível de carga de cada pessoa em relação à média do time:
 * normal até 125% da média, alta até 150%, sobrecarga acima disso.
 * @param {number[]} pontos
 * @returns {{ media: number, niveis: ('normal' | 'alta' | 'sobrecarga')[] }}
 */
export function niveisDeCarga(pontos) {
  const media = pontos.length ? pontos.reduce((s, p) => s + p, 0) / pontos.length : 0;
  return {
    media,
    niveis: pontos.map((p) => (media === 0 || p <= 1.25 * media ? 'normal' : p <= 1.5 * media ? 'alta' : 'sobrecarga')),
  };
}

const TODO_DIA = [0, 1, 2, 3, 4, 5, 6];
const SEG_SEX = [1, 2, 3, 4, 5];
const ORDEM = [1, 2, 3, 4, 5, 6, 0];
const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** @param {number[]} a @param {number[]} b */
const iguais = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

/** Texto dos dias da repetição, igual ao do app (0 = domingo). @param {number[]} dias */
export function textoDias(dias) {
  if (iguais(dias, TODO_DIA)) return 'Todo dia';
  if (iguais(dias, SEG_SEX)) return 'Seg a sex';
  if (iguais(dias, [0, 6])) return 'Fins de semana';
  return ORDEM.filter((d) => dias.includes(d)).map((d) => CURTO[d]).join(', ');
}

/** Soma dias a uma data AAAA-MM-DD. @param {string} iso @param {number} n */
export function somarDias(iso, n) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Dia da semana de uma data AAAA-MM-DD (0 = domingo). @param {string} iso */
export function diaDaSemana(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
}

/** Data local de hoje em AAAA-MM-DD. @param {Date} [agora] */
export function hojeISO(agora = new Date()) {
  const p = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`;
}

/** dd/mm @param {string} iso */
export const diaMes = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Rótulo do dia no topo do quadro. @param {string} dia @param {string} hoje */
export function rotuloDia(dia, hoje) {
  if (dia === hoje) return 'Hoje';
  if (dia === somarDias(hoje, 1)) return 'Amanhã';
  if (dia === somarDias(hoje, -1)) return 'Ontem';
  return diaMes(dia);
}
