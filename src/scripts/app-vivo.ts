// O app Cards funcionando dentro da página. Tudo fica só na memória do navegador.
import { CORES_CARD, ROTULO_DIF, avatar, cardHTML, esc, icone, pontos, selo, type CardApp, type Dif, type Pessoa } from './cards';
import { modelo } from '../data/modelos.js';
import { diaDaSemana, diaMes, hojeISO, niveisDeCarga, rotuloDia, somarDias } from '../lib/quadro.js';

type Aba = 'quadro' | 'agenda' | 'dashboard' | 'equipe' | 'preferencias';
type Tipo = 'individual' | 'time';
interface Evento {
  dia: string;
  de: string;
  ate: string;
  titulo: string;
  tipo: string;
  cor: string;
  quem?: string;
}
interface Fluxo {
  nome: string;
  colunas: { nome: string; cor: string; cat: string }[];
  pessoas: Pessoa[];
  eu: string;
  cards: CardApp[];
  eventos: Evento[];
  adiamentos: number;
  // números de dias anteriores, para Semana e Mês
  antes: Record<'semana' | 'mes', { conc: number; pts: number; nao: number; prazo: number; atraso: number; adia: number }>;
}

const MOTIVOS = ['Dependo do cliente', 'Surgiu demanda mais urgente', 'Falta de tempo', 'Aguardando outra pessoa', 'Outro'];
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

function fluxos(hoje: string): Record<Tipo, Fluxo> {
  const am = somarDias(hoje, 1);
  const c = (x: Partial<CardApp> & Pick<CardApp, 'id' | 'titulo' | 'col'>): CardApp => ({ cor: null, exec: hoje, dif: 'facil', resp: ['eu'], eventos: [], ...x });
  return {
    individual: {
      nome: 'Meu dia',
      colunas: modelo('simples').colunas,
      pessoas: [{ id: 'eu', nome: 'Você', papel: 'Adm', cor: 7 }],
      eu: 'eu',
      adiamentos: 0,
      cards: [
        c({ id: 'i1', titulo: 'Revisar o capítulo 3', col: 0, cor: CORES_CARD.violeta, dif: 'medio', prazo: am, desc: 'Exercícios 1 a 12', prioridade: true }),
        c({ id: 'i2', titulo: 'Comprar tinta da sala', col: 0, cor: CORES_CARD.laranja, exec: somarDias(hoje, -1), prazo: somarDias(hoje, -1) }),
        c({ id: 'i3', titulo: 'Treino de pernas', col: 0, cor: CORES_CARD.turquesa, dif: 'medio', repete: true, lembrete: '18:00' }),
        c({ id: 'i4', titulo: 'Organizar as fotos da viagem', col: 1, cor: CORES_CARD.rosa, dif: 'dificil' }),
        c({ id: 'i5', titulo: 'Pagar a internet', col: 2, cor: CORES_CARD.verde, prazo: hoje, concluidoEm: hoje }),
        c({ id: 'i6', titulo: 'Levar o carro na revisão', col: 0, cor: CORES_CARD.azul, dif: 'medio', exec: am, prazo: am, hora: '09:00' }),
      ],
      eventos: [
        { dia: hoje, de: '14:00', ate: '15:00', titulo: 'Dentista', tipo: 'Visita', cor: '#3B82F6' },
        { dia: hoje, de: '19:30', ate: '21:00', titulo: 'Aula de inglês', tipo: 'Treinamento', cor: '#8B5CF6' },
        { dia: am, de: '09:00', ate: '10:00', titulo: 'Revisão do carro', tipo: 'Demanda pendente', cor: '#F97316' },
        { dia: somarDias(hoje, 3), de: '16:00', ate: '18:00', titulo: 'Aniversário da Lia', tipo: 'Outro', cor: '#6B7280' },
      ],
      antes: { semana: { conc: 11, pts: 23, nao: 1, prazo: 7, atraso: 1, adia: 2 }, mes: { conc: 46, pts: 98, nao: 4, prazo: 31, atraso: 5, adia: 9 } },
    },
    time: {
      nome: 'Suporte',
      colunas: modelo('suporte').colunas,
      pessoas: [
        { id: 'eu', nome: 'Você', papel: 'Adm', cor: 7 },
        { id: 'ana', nome: 'Ana Lima', papel: 'Supervisor', cor: 10 },
        { id: 'bruno', nome: 'Bruno Reis', papel: 'Membro', cor: 5 },
        { id: 'davi', nome: 'Davi Melo', papel: 'Membro', cor: 8 },
      ],
      eu: 'eu',
      adiamentos: 1,
      cards: [
        c({ id: 't1', titulo: 'Erro ao entrar no sistema', col: 0, cor: CORES_CARD.vermelho, dif: 'dificil', prazo: hoje, resp: ['bruno'], prioridade: true, eventos: [{ quem: 'ana', texto: 'mudou a prioridade', motivo: 'Cliente parado desde cedo' }] }),
        c({ id: 't2', titulo: 'Dúvida sobre a fatura', col: 0, cor: CORES_CARD.azul, prazo: am, hora: '10:00', resp: ['ana'] }),
        c({ id: 't3', titulo: 'Relatório saindo em branco', col: 1, cor: CORES_CARD.laranja, dif: 'dificil', prazo: somarDias(hoje, -1), exec: somarDias(hoje, -1), resp: ['bruno', 'davi'] }),
        c({ id: 't4', titulo: 'Atualizar o manual', col: 1, cor: CORES_CARD.rosa, dif: 'medio', resp: ['eu'], repete: true }),
        c({ id: 't5', titulo: 'Enviar comprovante', col: 2, cor: CORES_CARD.amarelo, dif: 'medio', adiado: true, resp: ['davi'], eventos: [{ quem: 'davi', texto: 'adiou o card', motivo: 'Dependo do cliente' }] }),
        c({ id: 't6', titulo: 'Trocar o e-mail de cadastro', col: 3, cor: CORES_CARD.verde, prazo: hoje, concluidoEm: hoje, resp: ['ana'] }),
      ],
      eventos: [
        { dia: hoje, de: '10:00', ate: '11:00', titulo: 'Visita na loja do centro', tipo: 'Visita', cor: '#3B82F6', quem: 'bruno' },
        { dia: hoje, de: '15:00', ate: '16:30', titulo: 'Treinar o novo atendente', tipo: 'Treinamento', cor: '#8B5CF6', quem: 'ana' },
        { dia: am, de: '09:30', ate: '10:00', titulo: 'Retorno sobre a fatura', tipo: 'Demanda pendente', cor: '#F97316', quem: 'eu' },
        { dia: somarDias(hoje, 2), de: '14:00', ate: '15:00', titulo: 'Reunião do mês', tipo: 'Outro', cor: '#6B7280', quem: 'davi' },
      ],
      antes: { semana: { conc: 34, pts: 88, nao: 2, prazo: 25, atraso: 4, adia: 6 }, mes: { conc: 141, pts: 372, nao: 9, prazo: 104, atraso: 16, adia: 23 } },
    },
  };
}

export type Missao = 'criar' | 'mover' | 'adiar' | 'painel';

export function iniciarApp(tela: HTMLElement, aoCumprir: (m: Missao) => void) {
  const hoje = hojeISO();
  let tudo = fluxos(hoje);
  let tipo: Tipo = 'individual';
  let aba: Aba = 'quadro';
  let dia = hoje;
  let filtro = '';
  let modo: 'dia' | 'semana' | 'mes' = 'dia';
  let diaAg = hoje;
  let periodo: 'hoje' | 'semana' | 'mes' = 'hoje';
  let folha: null | { t: 'novo' } | { t: 'mover'; id: string } | { t: 'card'; id: string; painel?: 'mover' | 'adiar' | 'prioridade' | 'lembrete' } = null;
  let novo = rascunho();
  let adiar = { modo: 'amanha' as 'amanha' | 'outro', data: '', motivo: '' };
  let ultimoCriado = '';
  let voltarFoco: string | null = null;
  let seq = 0;

  function rascunho() {
    return { titulo: '', exec: hoje, prazo: '' as string, lembrete: '', dif: 'facil' as Dif, cor: null as string | null, resp: [] as string[] };
  }

  tela.innerHTML = `
    <div class="v-topo"></div>
    <div class="v-corpo"></div>
    <nav class="v-abas" aria-label="Abas do app"></nav>
    <div class="v-veu" hidden></div>
    <div class="v-folha" role="dialog" aria-label="Folha do app" tabindex="-1" hidden></div>
    <p class="v-toast" role="status"></p>`;
  const $ = <T extends HTMLElement>(s: string) => tela.querySelector<T>(s)!;
  const topo = $('.v-topo');
  const corpo = $('.v-corpo');
  const abas = $('.v-abas');
  const veu = $('.v-veu');
  const elFolha = $('.v-folha');
  const toast = $('.v-toast');

  const f = () => tudo[tipo];
  const card = (id: string) => f().cards.find((c) => c.id === id);
  const cat = (c: CardApp) => f().colunas[c.col].cat;
  const fim = (c: CardApp) => cat(c) === 'concluida' || cat(c) === 'nao_feita';
  const nome = (id: string) => f().pessoas.find((p) => p.id === id)?.nome ?? 'Alguém';
  const chip = (acao: string, v: string, texto: string, ativo: boolean) =>
    `<button type="button" class="a-chip" data-a="${acao}" data-v="${esc(v)}" aria-pressed="${ativo}">${esc(texto)}</button>`;

  let tToast = 0;
  function avisar(t: string) {
    toast.textContent = t;
    toast.classList.add('on');
    clearTimeout(tToast);
    tToast = window.setTimeout(() => toast.classList.remove('on'), 2600);
  }

  // o que o quadro mostra em um dia: os do dia e, hoje, também os abertos que ficaram para trás
  function doDia() {
    return f().cards.filter((c) => {
      if (filtro && !c.resp.includes(filtro)) return false;
      if (fim(c)) return c.concluidoEm === dia;
      return c.exec === dia || (dia === hoje && c.exec < hoje);
    });
  }

  // ---------- telas ----------
  function pintarTopo() {
    topo.innerHTML = `<button type="button" class="v-fluxo" data-a="fluxo" aria-label="Trocar de fluxo: ${esc(f().nome)}"><b>${esc(f().nome)}</b>${icone('baixo', 18)}</button>
      <span class="v-sino">${icone('sino', 22)}<i>${tipo === 'time' ? 3 : 1}</i></span>${avatar(f().pessoas[0], 34)}`;
  }
  function pintarAbas() {
    const l: [Aba, string, string][] = [
      ['quadro', 'Quadro', 'quadro'],
      ['agenda', 'Agenda', 'calendario'],
      ['dashboard', 'Dashboard', 'barras'],
      ...(tipo === 'time' ? ([['equipe', 'Equipe', 'pessoas']] as [Aba, string, string][]) : []),
      ['preferencias', 'Preferências', 'ajustes'],
    ];
    abas.innerHTML = l.map(([id, t, i]) => `<button type="button" data-a="aba" data-v="${id}" aria-current="${aba === id ? 'page' : 'false'}">${icone(i, 22)}<span>${t}</span></button>`).join('');
  }

  function pintarQuadro() {
    const antes = corpo.querySelector<HTMLElement>('.v-colunas');
    const rolagem = antes?.scrollLeft ?? 0;
    const lista = doDia();
    corpo.innerHTML = `
      <div class="v-dia">
        <button type="button" data-a="dia" data-v="-1" aria-label="Dia anterior">${icone('voltar', 22)}</button>
        <b>${rotuloDia(dia, hoje)}</b>
        <button type="button" data-a="dia" data-v="1" aria-label="Próximo dia">${icone('avancar', 22)}</button>
        ${dia !== hoje ? '<button type="button" class="v-hoje" data-a="dia" data-v="0">Hoje</button>' : ''}
      </div>
      ${tipo === 'time' ? `<div class="v-filtros">${chip('filtro', '', 'Todos', !filtro)}${f().pessoas.map((p) => chip('filtro', p.id, p.nome.split(' ')[0], filtro === p.id)).join('')}</div>` : ''}
      <div class="v-colunas" tabindex="0" aria-label="Colunas do quadro">
        ${f().colunas
          .map((col, i) => {
            const l = lista.filter((c) => c.col === i).sort((a, b) => Number(!!b.prioridade) - Number(!!a.prioridade));
            const pt = l.reduce((s, c) => s + pontos(c.dif), 0);
            return `<section class="v-col" data-col="${i}" aria-label="${esc(col.nome)}"><div class="a-linha" style="background:${col.cor}"></div>
              <header><i style="background:${col.cor}"></i><b>${esc(col.nome)}</b><span>${l.length} card${l.length === 1 ? '' : 's'}${tipo === 'time' ? ` · ${pt} pt${pt === 1 ? '' : 's'}` : ''}</span></header>
              <div class="v-lista">${
                l
                  .map(
                    (c) =>
                      `<div class="a-card${c.id === ultimoCriado ? ' chegou' : ''}" data-card="${c.id}" role="button" tabindex="0" aria-label="Abrir ${esc(c.titulo)}">${cardHTML(c, { hoje, dia, finalizado: fim(c), menu: true, dificuldade: tipo === 'time', pessoas: tipo === 'time' ? f().pessoas : [] })}</div>`,
                  )
                  .join('') || '<p class="v-vazio">Sem cards</p>'
              }</div></section>`;
          })
          .join('')}
      </div>
      <button type="button" class="v-mais" data-a="novo" aria-label="Novo card">${icone('mais', 30)}</button>`;
    ultimoCriado = '';
    corpo.querySelector<HTMLElement>('.v-colunas')!.scrollLeft = rolagem;
  }

  function linhaEvento(e: Evento) {
    return `<div class="v-evento"><div><b>${e.de}</b><span>${e.ate}</span></div><div><b>${esc(e.titulo)}</b><span class="v-tipo"><i style="background:${e.cor}"></i>${esc(e.tipo)}</span>${
      e.quem ? `<span class="v-quem" style="color:var(--u${f().pessoas.find((p) => p.id === e.quem)!.cor})">${esc(nome(e.quem))}</span>` : ''
    }</div></div>`;
  }
  function pintarAgenda() {
    const evs = f().eventos;
    const ini = somarDias(diaAg, -diaDaSemana(diaAg));
    let titulo = '';
    let miolo = '';
    const rot = (d: string) => `${d === hoje ? 'Hoje' : SEMANA[diaDaSemana(d)]}, ${diaMes(d)}`;
    if (modo === 'dia') {
      titulo = rot(diaAg);
      miolo = evs.filter((e) => e.dia === diaAg).map(linhaEvento).join('') || '<p class="v-vazio">Nenhum evento neste dia.</p>';
    } else if (modo === 'semana') {
      titulo = `${diaMes(ini)} a ${diaMes(somarDias(ini, 6))}`;
      miolo = Array.from({ length: 7 }, (_, i) => somarDias(ini, i))
        .map((d) => `<p class="v-diasem${d === hoje ? ' hoje' : ''}">${rot(d)}</p>${evs.filter((e) => e.dia === d).map(linhaEvento).join('') || '<p class="v-sem">Sem eventos.</p>'}`)
        .join('');
    } else {
      titulo = `${MESES[Number(diaAg.slice(5, 7)) - 1]} de ${diaAg.slice(0, 4)}`;
      const primeiro = `${diaAg.slice(0, 8)}01`;
      const g0 = somarDias(primeiro, -diaDaSemana(primeiro));
      const semanas = somarDias(g0, 35).slice(0, 7) === diaAg.slice(0, 7) ? 6 : 5;
      miolo = `<div class="v-mes">${SEMANA.map((s) => `<span class="cab">${s}</span>`).join('')}${Array.from({ length: semanas * 7 }, (_, i) => somarDias(g0, i))
        .map(
          (d) =>
            `<button type="button" data-a="diaag" data-v="${d}" class="${d.slice(0, 7) !== diaAg.slice(0, 7) ? 'fora' : ''}${d === hoje ? ' hoje' : ''}" aria-label="${rot(d)}"><b>${Number(d.slice(8))}</b>${evs
              .filter((e) => e.dia === d)
              .map((e) => `<i style="border-color:${e.cor}">${esc(e.titulo)}</i>`)
              .join('')}</button>`,
        )
        .join('')}</div>`;
    }
    corpo.innerHTML = `<div class="v-agtopo"><div>${chip('modo', 'dia', 'Dia', modo === 'dia')}${chip('modo', 'semana', 'Semana', modo === 'semana')}${chip('modo', 'mes', 'Mês', modo === 'mes')}</div>
      <div class="v-periodo"><button type="button" data-a="ag" data-v="-1" aria-label="Anterior">${icone('voltar', 22)}</button><b>${titulo}</b><button type="button" data-a="ag" data-v="1" aria-label="Próximo">${icone('avancar', 22)}</button></div></div>
      <div class="v-rola">${miolo}</div>`;
  }

  const stat = (rot: string, v: string | number, sub = '', tom = '') => `<div class="v-stat ${tom}"><span>${rot}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const barra = (rot: string, v: number, max: number, cor: string) =>
    `<div class="v-barra"><p><span>${rot}</span><b>${v}</b></p><div><i style="width:${max ? Math.max(v ? 3 : 0, (v / max) * 100) : 0}%;background:${cor}"></i></div></div>`;

  function pintarDash() {
    const cs = f().cards;
    const abertos = cs.filter((c) => !fim(c));
    const pts = (l: CardApp[]) => l.reduce((s, c) => s + pontos(c.dif), 0);
    const atras = abertos.filter((c) => c.prazo && c.prazo < hoje);
    const conc = cs.filter((c) => cat(c) === 'concluida');
    const b = periodo === 'hoje' ? { conc: 0, pts: 0, nao: 0, prazo: 0, atraso: 0, adia: 0 } : f().antes[periodo];
    const total = b.conc + conc.length;
    const noPrazo = b.prazo + conc.filter((c) => c.prazo && c.prazo >= hoje).length;
    const atrasados = b.atraso + conc.filter((c) => c.prazo && c.prazo < hoje).length;
    let carga = '';
    if (tipo === 'time') {
      const p = f().pessoas.map((x) => pts(abertos.filter((c) => c.resp.includes(x.id))));
      const { media, niveis } = niveisDeCarga(p);
      const max = Math.max(1, ...p);
      const N = { normal: ['Carga normal', 'sucesso', 'feito'], alta: ['Carga alta', 'atencao', 'alerta'], sobrecarga: ['Sobrecarga', 'critico', 'alerta'] } as const;
      carga = `<h4>Carga por pessoa</h4><div class="v-secao"><p class="v-nota">Média de carga do time: ${media.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} pontos</p>${f()
        .pessoas.map(
          (x, i) =>
            `<div class="v-pessoa">${avatar(x, 28)}<div><b>${esc(x.nome)}</b><span>${p[i]} ${p[i] === 1 ? 'ponto' : 'pontos'} de carga</span></div>${selo(N[niveis[i]][2], N[niveis[i]][0], N[niveis[i]][1])}</div><div class="v-trilho"><i style="width:${(p[i] / max) * 100}%"></i></div>`,
        )
        .join('')}</div>`;
    }
    corpo.innerHTML = `<div class="v-rola v-dash">
      <div class="v-filtros sem">${chip('periodo', 'hoje', 'Hoje', periodo === 'hoje')}${chip('periodo', 'semana', 'Semana', periodo === 'semana')}${chip('periodo', 'mes', 'Mês', periodo === 'mes')}</div>
      <h4>Situação agora</h4><div class="v-secao v-dupla">
        ${stat('Ainda não concluídos', abertos.length, tipo === 'time' ? `${pts(abertos)} pontos de carga` : '')}
        ${stat('Atrasados', atras.length, atras.length ? 'Prazo já venceu' : 'Nenhum card com prazo vencido', atras.length ? 'critico' : 'sucesso')}</div>
      <h4>Concluídos no período</h4><div class="v-secao"><div class="v-dupla">
        ${stat('Concluídos (total)', total, '', 'sucesso')}
        ${tipo === 'time' ? stat('Pontos entregues', b.pts + pts(conc)) : ''}
        ${stat('Não feitos', b.nao + cs.filter((c) => cat(c) === 'nao_feita').length, '', 'atencao')}
        ${stat('Adiamentos', b.adia + f().adiamentos)}</div>
        ${barra('No prazo', noPrazo, total, '#22C55E')}${barra('Atrasados', atrasados, total, '#EF4444')}${barra('Sem prazo', total - noPrazo - atrasados, total, '#9CA3AF')}</div>
      ${carga}</div>`;
  }

  function pintarEquipe() {
    corpo.innerHTML = `<div class="v-rola"><h4>${f().pessoas.length} pessoas no time</h4>${f()
      .pessoas.map((p) => `<div class="v-membro">${avatar(p, 40)}<div><b>${esc(p.nome)}</b><span>${p.papel}</span></div></div>`)
      .join('')}<p class="v-nota">No app, quem lidera convida pessoas por link ou código e define o papel de cada uma.</p></div>`;
  }
  function pintarPrefs() {
    const escuro = document.documentElement.dataset.theme === 'dark';
    corpo.innerHTML = `<div class="v-rola"><h4>Preferências</h4>
      <button type="button" class="v-pref" data-a="tema"><b>Tema ${escuro ? 'escuro' : 'claro'}</b><span>Toque para usar o ${escuro ? 'claro' : 'escuro'}</span></button>
      <a class="v-pref" href="#recorrentes"><b>Cards recorrentes</b><span>Monte uma rotina mais abaixo na página</span></a>
      <a class="v-pref" href="#modelos"><b>Modelos de colunas</b><span>Veja todos mais abaixo na página</span></a></div>`;
  }

  // ---------- folhas ----------
  const rot = (t: string) => `<p class="v-rot">${t}</p>`;
  const cores = (sel: string | null) =>
    `<div class="v-cores"><button type="button" data-a="n-cor" data-v="" aria-label="Sem cor" aria-pressed="${sel === null}" class="sem">–</button>${Object.entries(CORES_CARD)
      .map(([n, h]) => `<button type="button" data-a="n-cor" data-v="${h}" aria-label="${n}" aria-pressed="${sel === h}" style="background:${h}"></button>`)
      .join('')}</div>`;

  function folhaNovo() {
    const am = somarDias(hoje, 1);
    return `<div class="v-ftopo"><b>Novo card</b><button type="button" data-a="fechar" aria-label="Fechar">${icone('fechar', 26)}</button></div>
      <form class="v-frola" data-novo>
        <label class="v-rot" for="v-titulo">Título</label><input id="v-titulo" maxlength="80" placeholder="O que precisa ser feito?" value="${esc(novo.titulo)}" autocomplete="off">
        ${tipo === 'time' ? rot('Responsáveis (sem escolher, você é o responsável)') + `<div class="v-ops">${f().pessoas.map((p) => chip('n-resp', p.id, p.nome.split(' ')[0], novo.resp.includes(p.id))).join('')}</div>` : ''}
        ${rot('Executar em (dia em que o card aparece no quadro)')}<div class="v-ops">${chip('n-exec', hoje, 'Hoje', novo.exec === hoje)}${chip('n-exec', am, 'Amanhã', novo.exec === am)}</div>
        ${rot('Prazo (opcional)')}<div class="v-ops">${chip('n-prazo', hoje, 'Hoje', novo.prazo === hoje)}${chip('n-prazo', am, 'Amanhã', novo.prazo === am)}</div>
        ${rot('Me lembrar (opcional, não precisa de prazo)')}<div class="v-ops">${['08:00', '12:00', '18:00'].map((h) => chip('n-lemb', h, h, novo.lembrete === h)).join('')}</div>
        ${tipo === 'time' ? `${rot('Dificuldade')}<div class="v-ops">${(['facil', 'medio', 'dificil'] as Dif[]).map((d) => chip('n-dif', d, ROTULO_DIF[d], novo.dif === d)).join('')}</div>` : ''}
        ${rot('Cor')}${cores(novo.cor)}
        <button type="submit" class="v-cheio">Criar card</button>
      </form>`;
  }
  const listaColunas = (c: CardApp) =>
    f()
      .colunas.map(
        (col, i) => `<button type="button" class="v-opcol" data-a="mover" data-id="${c.id}" data-v="${i}" ${i === c.col ? 'disabled' : ''}><i style="background:${col.cor}"></i>${esc(col.nome)}${i === c.col ? '<span>Coluna atual</span>' : ''}</button>`,
      )
      .join('');

  function folhaCard(c: CardApp, painel?: string) {
    const acao = (p: string, ic: string, t: string) => `<button type="button" class="v-acao" data-a="painel" data-v="${p}" aria-pressed="${painel === p}">${icone(ic, 16)}${t}</button>`;
    const am = somarDias(c.exec > hoje ? c.exec : hoje, 1);
    let p = '';
    if (painel === 'mover') p = listaColunas(c);
    if (painel === 'adiar')
      p = `<div class="v-ops">${chip('ad-modo', 'amanha', `Continuar amanhã (${diaMes(am)})`, adiar.modo === 'amanha')}${chip('ad-modo', 'outro', 'Deixar para outro dia', adiar.modo === 'outro')}</div>
        ${adiar.modo === 'outro' ? `<input type="date" data-ad-data aria-label="Nova data" min="${am}" value="${adiar.data}">` : ''}
        ${rot('Motivo (obrigatório)')}<div class="v-ops">${MOTIVOS.map((m) => chip('ad-motivo', m, m, adiar.motivo === m)).join('')}</div>
        <button type="button" class="v-cheio" data-a="adiar">Adiar card</button>`;
    if (painel === 'prioridade')
      p = `<label class="v-rot" for="v-just">${c.prioridade ? 'Justificativa (opcional)' : 'Justificativa (obrigatória)'}</label><input id="v-just" maxlength="80" autocomplete="off">
        <button type="button" class="v-cheio" data-a="priorizar">${c.prioridade ? 'Remover prioridade' : 'Marcar como prioridade'}</button>`;
    if (painel === 'lembrete')
      p = `<p class="v-nota">Só você é avisado. Escolha quando:</p><div class="v-ops">${[['30', 'Em 30 min'], ['60', 'Em 1 hora'], ['180', 'Em 3 horas']].map(([v, t]) => chip('lembrar', v, t, false)).join('')}</div>`;
    const pt = pontos(c.dif);
    const col = f().colunas[c.col];
    const done = fim(c);
    return `<div class="v-ftopo"><b>${esc(c.titulo)}</b><button type="button" data-a="fechar" aria-label="Fechar">${icone('fechar', 26)}</button></div><div class="v-frola">
      <div class="a-selos">${c.prioridade ? selo('bandeira', 'Prioridade', 'marca') : ''}${cat(c) === 'concluida' ? selo('feito', 'Concluído', 'sucesso') : ''}${cat(c) === 'nao_feita' ? selo('alerta', 'Não feito', 'critico') : ''}${c.adiado ? selo('relogio', 'Adiado', 'atencao') : ''}${c.lembrete && !done ? selo('alarme', c.lembrete, 'marca') : ''}</div>
      ${c.desc ? `<p class="v-txt">${esc(c.desc)}</p>` : ''}
      <p class="v-txt v-colatual"><i style="background:${col.cor}"></i>${esc(col.nome)}</p>
      <p class="v-dado">Executar em: ${diaMes(c.exec)}</p><p class="v-dado">Prazo: ${c.prazo ? `${diaMes(c.prazo)}${c.hora ? ` ${c.hora}` : ''}` : 'sem prazo'}</p>${tipo === 'time' ? `<p class="v-dado">Dificuldade: ${ROTULO_DIF[c.dif]} · ${pt} pt${pt === 1 ? '' : 's'}</p>` : ''}
      ${tipo === 'time' ? `<p class="v-sec">Responsáveis</p>${f().pessoas.filter((x) => c.resp.includes(x.id)).map((x) => `<div class="v-resp">${avatar(x, 28)}<b style="color:var(--u${x.cor})">${esc(x.nome)}</b></div>`).join('')}` : ''}
      <p class="v-sec">Ações</p><div class="v-ops">${acao('mover', 'mover', 'Mover para')}${done ? '' : acao('adiar', 'relogio', 'Adiar') + acao('prioridade', 'bandeira', c.prioridade ? 'Remover prioridade' : 'Marcar como prioridade') + acao('lembrete', 'alarme', 'Lembrete')}</div>
      <div class="v-painel">${p}</div>
      <p class="v-sec">Comentários e histórico</p>
      ${c.eventos.map((e) => `<div class="v-hist"><p><b>${esc(nome(e.quem))}</b> ${esc(e.comentario ? '' : e.texto)}</p>${e.comentario ? `<p>${esc(e.texto)}</p>` : ''}${e.motivo ? `<p class="v-dado">Motivo: ${esc(e.motivo)}</p>` : ''}</div>`).join('') || '<p class="v-dado">Nada por aqui ainda.</p>'}
      <form class="v-comentar" data-comentar><input aria-label="Escreva um comentário" placeholder="Escreva um comentário" maxlength="120" autocomplete="off"><button type="submit" aria-label="Enviar comentário">${icone('enviar', 18)}</button></form></div>`;
  }

  let folhaAnterior = '';
  function pintarFolha() {
    const chave = folha ? folha.t + ('id' in folha ? folha.id : '') : '';
    const nova = chave !== folhaAnterior;
    folhaAnterior = chave;
    if (!folha) {
      if (!elFolha.hidden) {
        elFolha.hidden = veu.hidden = true;
        corpo.inert = topo.inert = abas.inert = false;
        const alvo = voltarFoco ? corpo.querySelector<HTMLElement>(voltarFoco) : null;
        alvo?.focus({ preventScroll: true });
        voltarFoco = null;
      }
      return;
    }
    const rolado = elFolha.querySelector('.v-frola')?.scrollTop ?? 0;
    if (folha.t === 'novo') elFolha.innerHTML = folhaNovo();
    else {
      const c = card(folha.id);
      if (!c) return;
      elFolha.innerHTML = folha.t === 'mover' ? `<p class="v-mtit">Mover para</p>${listaColunas(c)}` : folhaCard(c, folha.painel);
    }
    elFolha.hidden = veu.hidden = false;
    corpo.inert = topo.inert = abas.inert = true;
    const r = elFolha.querySelector('.v-frola');
    if (nova) {
      elFolha.classList.remove('sobe');
      void elFolha.offsetWidth;
      elFolha.classList.add('sobe');
      elFolha.focus({ preventScroll: true });
    } else if (r) r.scrollTop = rolado;
  }

  function pintar() {
    pintarTopo();
    pintarAbas();
    ({ quadro: pintarQuadro, agenda: pintarAgenda, dashboard: pintarDash, equipe: pintarEquipe, preferencias: pintarPrefs })[aba]();
    pintarFolha();
  }

  function irColuna(i: number, suave = true) {
    const cx = corpo.querySelector<HTMLElement>('.v-colunas');
    const col = cx?.children[i] as HTMLElement | undefined;
    if (cx && col) cx.scrollTo({ left: col.offsetLeft - (cx.clientWidth - col.offsetWidth) / 2, behavior: suave ? 'smooth' : 'instant' });
  }

  // ---------- ações ----------
  function mover(id: string, col: number, antes?: string | null) {
    const c = card(id);
    if (!c) return;
    const l = f().cards;
    const mudou = c.col !== col;
    if (mudou) {
      c.eventos.push({ quem: 'eu', texto: `moveu de ${f().colunas[c.col].nome} para ${f().colunas[col].nome}` });
      c.col = col;
      c.concluidoEm = fim(c) ? hoje : null;
      if (fim(c)) c.prioridade = false;
      else if (dia === hoje && c.exec > hoje) c.exec = hoje;
    }
    if (antes !== undefined) {
      l.splice(l.indexOf(c), 1);
      const k = antes ? l.findIndex((x) => x.id === antes) : -1;
      if (k < 0) l.push(c);
      else l.splice(k, 0, c);
    }
    ultimoCriado = id;
    pintar();
    if (mudou) {
      irColuna(col);
      aoCumprir('mover');
    }
  }

  function agir(b: HTMLElement) {
    const a = b.dataset.a!;
    const v = b.dataset.v ?? '';
    const c = folha && 'id' in folha ? card(folha.id) : undefined;
    let focar = true;
    switch (a) {
      case 'fluxo':
        return trocar(tipo === 'time' ? 'individual' : 'time');
      case 'aba':
        aba = v as Aba;
        if (aba === 'dashboard') aoCumprir('painel');
        break;
      case 'dia':
        dia = v === '0' ? hoje : somarDias(dia, Number(v));
        break;
      case 'filtro':
        filtro = v;
        break;
      case 'novo':
        novo = rascunho();
        folha = { t: 'novo' };
        voltarFoco = '.v-mais';
        break;
      case 'fechar':
        folha = null;
        break;
      case 'mover':
        folha = null;
        return mover(b.dataset.id!, Number(v));
      case 'painel':
        if (folha?.t === 'card') folha.painel = folha.painel === v ? undefined : (v as 'mover');
        break;
      case 'ad-modo':
        adiar.modo = v as 'amanha';
        break;
      case 'ad-motivo':
        adiar.motivo = v;
        break;
      case 'adiar': {
        if (!c) return;
        const nova = adiar.modo === 'amanha' ? somarDias(c.exec > hoje ? c.exec : hoje, 1) : adiar.data;
        if (!nova || nova <= hoje || nova <= c.exec) return avisar('Escolha uma data depois de hoje.');
        if (!adiar.motivo) return avisar('Escolha o motivo do adiamento.');
        c.exec = nova;
        c.adiado = true;
        c.eventos.push({ quem: 'eu', texto: `adiou o card para ${diaMes(nova)}`, motivo: adiar.motivo });
        f().adiamentos++;
        adiar = { modo: 'amanha', data: '', motivo: '' };
        folha = null;
        avisar(`Card adiado para ${diaMes(nova)}. Avance o dia para ver.`);
        aoCumprir('adiar');
        break;
      }
      case 'priorizar': {
        if (!c) return;
        const j = elFolha.querySelector<HTMLInputElement>('#v-just')!.value.trim();
        if (!c.prioridade && !j) return avisar('Informe a justificativa para marcar a prioridade.');
        if (!c.prioridade) {
          // cada pessoa tem uma única prioridade
          const outro = f().cards.find((x) => x.prioridade && x !== c && !fim(x) && x.resp.some((r) => c.resp.includes(r)));
          if (outro) {
            outro.prioridade = false;
            avisar(`A prioridade saiu de “${outro.titulo}”.`);
          }
        }
        c.prioridade = !c.prioridade;
        c.eventos.push({ quem: 'eu', texto: c.prioridade ? 'marcou como prioridade' : 'removeu a prioridade', motivo: j || undefined });
        if (folha?.t === 'card') folha.painel = undefined;
        break;
      }
      case 'lembrar': {
        if (!c) return;
        const d = new Date(Date.now() + Number(v) * 6e4);
        c.lembrete = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        if (folha?.t === 'card') folha.painel = undefined;
        break;
      }
      case 'n-exec':
        novo.exec = v;
        break;
      case 'n-prazo':
        novo.prazo = novo.prazo === v ? '' : v;
        break;
      case 'n-lemb':
        novo.lembrete = novo.lembrete === v ? '' : v;
        break;
      case 'n-dif':
        novo.dif = v as Dif;
        break;
      case 'n-cor':
        novo.cor = v || null;
        break;
      case 'n-resp':
        novo.resp = novo.resp.includes(v) ? novo.resp.filter((x) => x !== v) : [...novo.resp, v];
        break;
      case 'modo':
        modo = v as 'dia';
        break;
      case 'ag':
        diaAg = modo === 'mes' ? somarDias(`${diaAg.slice(0, 8)}15`, Number(v) * 30) : somarDias(diaAg, Number(v) * (modo === 'dia' ? 1 : 7));
        break;
      case 'diaag':
        diaAg = v;
        modo = 'dia';
        break;
      case 'periodo':
        periodo = v as 'hoje';
        break;
      case 'tema':
        document.querySelector<HTMLButtonElement>('[data-tema-toggle]')?.click();
        break;
      default:
        focar = false;
    }
    pintar();
    // a tela é redesenhada: devolve o foco para o mesmo controle
    if (focar && a !== 'novo' && a !== 'fechar' && a !== 'adiar') {
      const igual = [...tela.querySelectorAll<HTMLElement>(`[data-a="${a}"]`)].find((x) => (x.dataset.v ?? '') === v);
      igual?.focus({ preventScroll: true });
      if (a === 'painel') elFolha.querySelector('.v-painel')?.scrollIntoView({ block: 'nearest' });
    }
  }

  function abrir(id: string) {
    folha = { t: 'card', id };
    adiar = { modo: 'amanha', data: '', motivo: '' };
    voltarFoco = `[data-card="${id}"]`;
    pintar();
  }

  let arrastouEm = 0;
  tela.addEventListener('click', (e) => {
    const alvo = e.target as HTMLElement;
    if (Date.now() - arrastouEm < 350) return;
    if (alvo === veu) {
      folha = null;
      return pintar();
    }
    const m = alvo.closest<HTMLElement>('[data-menu]');
    if (m) {
      folha = { t: 'mover', id: m.dataset.menu! };
      voltarFoco = `[data-card="${m.dataset.menu}"]`;
      return pintar();
    }
    const b = alvo.closest<HTMLElement>('[data-a]');
    if (b) return agir(b);
    const c = alvo.closest<HTMLElement>('[data-card]');
    if (c) abrir(c.dataset.card!);
  });
  tela.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && folha) {
      folha = null;
      pintar();
    }
    const c = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && c.dataset.card) {
      e.preventDefault();
      abrir(c.dataset.card);
    }
  });
  tela.addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.id === 'v-titulo') novo.titulo = i.value;
    if (i.hasAttribute('data-ad-data')) adiar.data = i.value;
  });
  tela.addEventListener('submit', (e) => {
    e.preventDefault();
    const fo = e.target as HTMLFormElement;
    if (fo.hasAttribute('data-novo')) {
      const t = novo.titulo.trim();
      if (!t) {
        fo.querySelector('input')!.focus();
        return avisar('Informe o título do card.');
      }
      const id = `novo${++seq}`;
      f().cards.push({
        id, titulo: t, col: 0, cor: novo.cor, exec: novo.exec, prazo: novo.prazo || null, lembrete: novo.lembrete || null, dif: novo.dif,
        resp: novo.resp.length ? novo.resp : ['eu'], eventos: [],
      });
      ultimoCriado = id;
      folha = null;
      filtro = '';
      dia = novo.exec;
      voltarFoco = `[data-card="${id}"]`;
      pintar();
      irColuna(0);
      const l = corpo.querySelector<HTMLElement>('.v-lista');
      l?.scrollTo({ top: l.scrollHeight, behavior: 'smooth' });
      aoCumprir('criar');
    } else {
      const i = fo.querySelector('input')!;
      const c = folha && 'id' in folha ? card(folha.id) : undefined;
      if (!c || !i.value.trim()) return;
      c.eventos.push({ quem: 'eu', texto: i.value.trim(), comentario: true });
      pintar();
      elFolha.querySelector('.v-comentar')?.scrollIntoView({ block: 'nearest' });
      elFolha.querySelector<HTMLInputElement>('.v-comentar input')?.focus({ preventScroll: true });
    }
  });

  // ---------- arrastar (mouse: na hora; toque: segurar, como no app) ----------
  let arr: null | { id: string; el: HTMLElement; x0: number; y0: number; x: number; y: number; ox: number; oy: number; ghost: HTMLElement | null; tempo: number; toque: boolean; borda: number; ciclo: number } = null;

  function comecar() {
    if (!arr) return;
    const r = arr.el.getBoundingClientRect();
    arr.ox = arr.x0 - r.left;
    arr.oy = arr.y0 - r.top;
    const g = arr.el.cloneNode(true) as HTMLElement;
    g.className = 'a-card v-fantasma';
    g.style.width = `${r.width}px`;
    g.removeAttribute('data-card');
    tela.append(g);
    arr.ghost = g;
    arr.el.classList.add('saiu');
    tela.classList.add('arrastando');
    navigator.vibrate?.(12);
    arr.ciclo = window.setInterval(ciclo, 60);
    ciclo();
  }
  function onde() {
    const l = corpo.querySelector<HTMLElement>('.v-colunas')!;
    const t = tela.getBoundingClientRect();
    const xs = [...l.children].map((c) => c.getBoundingClientRect());
    // coluna sob o ponteiro ou, se não houver, a mais próxima do meio da tela
    let i = xs.findIndex((r) => arr!.x >= r.left && arr!.x <= r.right);
    if (i < 0) i = xs.reduce((m, r, k) => (Math.abs((r.left + r.right) / 2 - (t.left + t.right) / 2) < Math.abs((xs[m].left + xs[m].right) / 2 - (t.left + t.right) / 2) ? k : m), 0);
    const col = l.children[i] as HTMLElement;
    const cards = [...col.querySelectorAll<HTMLElement>('[data-card]')].filter((x) => x.dataset.card !== arr!.id);
    let antes: HTMLElement | undefined = cards.find((x) => {
      const r = x.getBoundingClientRect();
      return arr!.y < r.top + r.height / 2;
    });
    // os prioritários ficam sempre no topo
    while (antes && card(antes.dataset.card!)?.prioridade) antes = cards[cards.indexOf(antes) + 1];
    return { i, col, antes };
  }
  function ciclo() {
    if (!arr?.ghost) return;
    const t = tela.getBoundingClientRect();
    const escala = t.width / tela.offsetWidth || 1;
    arr.ghost.style.transform = `translate(${(arr.x - arr.ox - t.left) / escala}px, ${(arr.y - arr.oy - t.top) / escala}px) rotate(2deg)`;
    const cx = corpo.querySelector<HTMLElement>('.v-colunas')!;
    const agora = Date.now();
    if (agora - arr.borda > 650) {
      const dir = arr.x < t.left + 40 ? -1 : arr.x > t.right - 40 ? 1 : 0;
      if (dir) {
        arr.borda = agora;
        const meio = cx.scrollLeft + cx.clientWidth / 2;
        const at = [...cx.children].findIndex((c) => (c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth + 6 > meio);
        irColuna(Math.max(0, Math.min(cx.children.length - 1, at + dir)));
      }
    }
    const { col, antes } = onde();
    corpo.querySelectorAll('.v-col').forEach((c) => c.classList.toggle('alvo', c === col));
    corpo.querySelector('.v-encaixe')?.remove();
    const lista = col.querySelector('.v-lista')!;
    const li = document.createElement('div');
    li.className = 'v-encaixe';
    if (antes) lista.insertBefore(li, antes);
    else lista.append(li);
  }
  function terminar(soltou: boolean) {
    if (!arr) return;
    clearTimeout(arr.tempo);
    clearInterval(arr.ciclo);
    const a = arr;
    if (a.ghost) {
      const { i, antes } = onde();
      a.ghost.remove();
      tela.classList.remove('arrastando');
      arrastouEm = Date.now();
      arr = null;
      if (soltou) mover(a.id, i, antes?.dataset.card ?? null);
      else pintar();
    }
    arr = null;
  }
  tela.addEventListener('pointerdown', (e) => {
    const alvo = e.target as HTMLElement;
    const el = alvo.closest<HTMLElement>('.v-lista [data-card]');
    if (!el || e.button || alvo.closest('[data-menu]')) return;
    const toque = e.pointerType !== 'mouse';
    arr = { id: el.dataset.card!, el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, ox: 0, oy: 0, ghost: null, tempo: 0, toque, borda: 0, ciclo: 0 };
    if (toque) arr.tempo = window.setTimeout(comecar, 350);
  });
  addEventListener('pointermove', (e) => {
    if (!arr) return;
    arr.x = e.clientX;
    arr.y = e.clientY;
    if (arr.ghost) return ciclo();
    const d = Math.hypot(arr.x - arr.x0, arr.y - arr.y0);
    if (arr.toque) {
      if (d > 10) terminar(false);
    } else if (d > 6) comecar();
  });
  addEventListener('pointerup', () => terminar(true));
  addEventListener('pointercancel', () => terminar(false));
  tela.addEventListener('touchmove', (e) => arr?.ghost && e.preventDefault(), { passive: false });
  tela.addEventListener('contextmenu', (e) => arr?.toque && e.preventDefault());
  tela.addEventListener('dragstart', (e) => e.preventDefault());

  // com mouse não dá para deslizar: a roda na horizontal já funciona, e as setas do teclado também
  corpo.addEventListener('keydown', (e) => {
    const cx = e.target as HTMLElement;
    if (!cx.classList.contains('v-colunas') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    cx.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * cx.clientWidth * 0.88, behavior: 'smooth' });
  });
  new MutationObserver(() => aba === 'preferencias' && pintar()).observe(document.documentElement, { attributeFilter: ['data-theme'] });

  function trocar(t: Tipo) {
    if (t === tipo) return;
    tipo = t;
    filtro = '';
    folha = null;
    if (aba === 'equipe') aba = 'quadro';
    tela.dispatchEvent(new CustomEvent('fluxo', { detail: t }));
    pintar();
    irColuna(0, false);
  }

  /** Mostra onde tocar para cumprir uma missão. */
  function guiar(m: Missao) {
    folha = null;
    dia = hoje;
    if (m !== 'painel') aba = 'quadro';
    pintar();
    const alvo =
      m === 'criar'
        ? $('.v-mais')
        : m === 'painel'
          ? abas.querySelector<HTMLElement>('[data-v="dashboard"]')
          : [...corpo.querySelectorAll<HTMLElement>('[data-card]')].find((x) => !fim(card(x.dataset.card!)!) && !card(x.dataset.card!)!.prioridade);
    if (!alvo) return avisar('Crie um card primeiro, no botão +.');
    const col = alvo.closest<HTMLElement>('[data-col]');
    if (col) irColuna(Number(col.dataset.col));
    alvo.classList.add('pulsa');
    if (m === 'mover') avisar('Arraste este card para outra coluna.');
    if (m === 'adiar') avisar('Toque neste card e escolha Adiar.');
  }

  pintar();
  return { trocar, guiar, reiniciar: () => ((tudo = fluxos(hoje)), (dia = hoje), (aba = 'quadro'), (folha = null), pintar()) };
}
