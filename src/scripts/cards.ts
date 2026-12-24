// O card do app, desenhado em HTML. Usado pela abertura e pelo app de demonstração.
import { PONTOS, diaMes } from '../lib/quadro.js';

export type Dif = 'facil' | 'medio' | 'dificil';
export interface Pessoa {
  id: string;
  nome: string;
  papel: string;
  cor: number;
}
export interface CardApp {
  id: string;
  titulo: string;
  desc?: string;
  col: number;
  cor: string | null;
  exec: string;
  prazo?: string | null;
  hora?: string | null;
  dif: Dif;
  prioridade?: boolean;
  adiado?: boolean;
  repete?: boolean;
  lembrete?: string | null;
  resp: string[];
  concluidoEm?: string | null;
  eventos: { quem: string; texto: string; motivo?: string; comentario?: boolean }[];
}

export const ROTULO_DIF: Record<Dif, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
export const CORES_CARD: Record<string, string> = {
  vermelho: '#EF4444',
  laranja: '#F97316',
  amarelo: '#EAB308',
  verde: '#22C55E',
  turquesa: '#14B8A6',
  azul: '#3B82F6',
  violeta: '#8B5CF6',
  rosa: '#EC4899',
};

export const esc = (t: unknown) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const TRACOS: Record<string, string> = {
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  raio: '<path d="M13 3 5 13.5h6L10.5 21 19 10.5h-6z"/>',
  bandeira: '<path d="M5 21V4h13l-3 4 3 4H5"/>',
  repetir: '<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>',
  alarme: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 1.5M4 5l3-2.5M20 5l-3-2.5"/>',
  alerta: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3v.1"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mover: '<path d="M16 3l4 4-4 4M20 7H5M8 13l-4 4 4 4M4 17h15"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  avancar: '<path d="M9 5l7 7-7 7"/>',
  baixo: '<path d="M6 9l6 6 6-6"/>',
  sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>',
  quadro: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  barras: '<path d="M4 4v16h16M9 16v-4M13.5 16V8M18 16v-6"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.3a6.5 6.5 0 0 1 3.5 5.7"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2"/>',
  feito: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  enviar: '<path d="M4 12 20 4l-5 16-3.5-6.5z"/>',
};

export const icone = (nome: string, t = 16) =>
  `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACOS[nome]}</svg>`;

export const iniciais = (nome: string) =>
  nome.trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export const avatar = (p: Pessoa, t = 24) =>
  `<span class="a-avatar" style="--t:${t}px;background:var(--u${p.cor})" title="${esc(p.nome)}">${iniciais(p.nome)}</span>`;

export const selo = (nome: string, texto: string, tom = '') =>
  `<span class="a-selo ${tom}">${icone(nome, 12)}${esc(texto)}</span>`;

export const pontos = (d: Dif) => PONTOS[d];

/** Miolo do card, igual ao do quadro do app. Dificuldade e pontos só existem nos times. */
export function cardHTML(c: CardApp, op: { hoje: string; dia?: string; pessoas?: Pessoa[]; finalizado?: boolean; menu?: boolean; dificuldade?: boolean }) {
  const dia = op.dia ?? op.hoje;
  const selos = [
    c.prioridade ? selo('bandeira', 'Prioridade', 'marca') : '',
    c.repete ? selo('repetir', 'Repete') : '',
    c.lembrete && !op.finalizado ? selo('alarme', c.lembrete, 'marca') : '',
    c.prazo && c.prazo < op.hoje && !op.finalizado
      ? selo('alerta', `Atrasado há ${Math.round((Date.parse(op.hoje) - Date.parse(c.prazo)) / 864e5)} dia${Date.parse(op.hoje) - Date.parse(c.prazo) > 864e5 ? 's' : ''}`, 'critico')
      : '',
    c.adiado ? selo('relogio', 'Adiado', 'atencao') : '',
    !op.finalizado && c.exec < dia ? selo('calendario', `do dia ${diaMes(c.exec)}`) : '',
  ].join('');
  const p = pontos(c.dif);
  const gente = (op.pessoas ?? []).filter((x) => c.resp.includes(x.id));
  const pe = [
    c.prazo ? `<span>${icone('calendario', 14)}${diaMes(c.prazo)}${c.hora ? ` ${c.hora}` : ''}</span>` : '',
    op.dificuldade ? `<span>${icone('raio', 14)}${ROTULO_DIF[c.dif]} · ${p} pt${p === 1 ? '' : 's'}</span>` : '',
    gente.length ? `<span class="a-gente">${gente.map((g) => avatar(g)).join('')}</span>` : '',
  ].join('');
  return `<span class="a-linha" style="background:${c.cor ?? 'transparent'}"></span>
  <div class="a-corpo">
    <div class="a-titulo"><b>${esc(c.titulo)}</b>${op.menu ? `<button type="button" class="a-mover" data-menu="${c.id}" aria-label="Mover ${esc(c.titulo)} para">${icone('mover', 18)}</button>` : ''}</div>
    ${c.desc ? `<p class="a-desc">${esc(c.desc)}</p>` : ''}
    ${selos ? `<div class="a-selos">${selos}</div>` : ''}
    ${pe ? `<div class="a-pe">${pe}</div>` : ''}
  </div>`;
}
