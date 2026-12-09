const longa = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const curta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

/** @param {Date | string} d */
export const dataLonga = (d) => longa.format(new Date(d));
/** @param {Date | string} d */
export const dataCurta = (d) => curta.format(new Date(d));
