/** Tipos de post: cor do app + rótulo + ícone (nome usado no componente TipoBadge). */
export const TIPOS = {
  novidade: { rotulo: 'Novidade', cor: '#3B82F6', icone: 'estrela' },
  correcao: { rotulo: 'Correção', cor: '#F97316', icone: 'ferramenta' },
  aviso: { rotulo: 'Aviso', cor: '#EF4444', icone: 'alerta' },
  embreve: { rotulo: 'Em breve', cor: '#8B5CF6', icone: 'relogio' },
};

/** @param {string} chave */
export function tipoInfo(chave) {
  const info = TIPOS[/** @type {keyof typeof TIPOS} */ (chave)];
  if (!info) throw new Error(`Tipo de post inválido: ${chave}`);
  return info;
}
