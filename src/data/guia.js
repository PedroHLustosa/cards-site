// Uma cor de card para cada página do guia, na ordem do índice.
const CORES = ['#F472B6', '#FB923C', '#FACC15', '#4ADE80', '#2DD4BF', '#A78BFA', '#60A5FA'];

/** @param {number} i */
export const corGuia = (i) => CORES[((i % CORES.length) + CORES.length) % CORES.length];
