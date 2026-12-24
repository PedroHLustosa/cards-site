// Abertura: cards soltos com física de verdade, que depois se organizam em colunas.
import Matter from 'matter-js';
import { cardHTML, type CardApp } from './cards';
import { hojeISO, somarDias } from '../lib/quadro.js';

const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;

interface Peca {
  el: HTMLElement;
  body: Matter.Body;
  w: number;
  h: number;
  col: number;
  // posição desenhada (centro) e destino quando organizado
  x: number;
  y: number;
  a: number;
  tx: number;
  ty: number;
}

export function iniciarAbertura(raiz: HTMLElement) {
  const palco = raiz.querySelector<HTMLElement>('[data-palco]')!;
  const colunas = [...raiz.querySelectorAll<HTMLElement>('[data-col]')];
  const botao = raiz.querySelector<HTMLButtonElement>('[data-organizar]')!;
  const rotulo = botao.querySelector<HTMLElement>('span')!;
  const form = raiz.querySelector<HTMLFormElement>('[data-form]')!;
  const campo = form.querySelector('input')!;
  const aviso = raiz.querySelector<HTMLElement>('[data-aviso]')!;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoje = hojeISO();

  const base = { exec: hoje, resp: [], eventos: [] };
  const dados: CardApp[] = [
    { ...base, id: 'h1', titulo: 'Terminar a apresentação', col: 1, cor: '#F97316', dif: 'dificil', prazo: hoje, hora: '17:00' },
    { ...base, id: 'h2', titulo: 'Comprar pão', col: 2, cor: '#22C55E', dif: 'facil' },
    { ...base, id: 'h3', titulo: 'Ligar para o contador', col: 0, cor: '#EC4899', dif: 'medio', prioridade: true },
    { ...base, id: 'h4', titulo: 'Treino', col: 0, cor: '#14B8A6', dif: 'medio', repete: true },
    { ...base, id: 'h5', titulo: 'Estudar o capítulo 3', col: 1, cor: '#8B5CF6', dif: 'medio', prazo: somarDias(hoje, 1) },
    { ...base, id: 'h6', titulo: 'Pagar a internet', col: 2, cor: '#3B82F6', dif: 'facil' },
    { ...base, id: 'h7', titulo: 'Levar o cachorro ao veterinário', col: 0, cor: '#EAB308', dif: 'medio', lembrete: '18:00' },
    { ...base, id: 'h8', titulo: 'Arrumar o armário', col: 3, cor: '#EF4444', dif: 'dificil' },
  ];

  const motor = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.0016 } });
  let pecas: Peca[] = [];
  let paredes: Matter.Body[] = [];
  let organizado = calmo;
  let W = 0;
  let H = 0;
  let larg = 230;
  let visiveis = 4;
  let pegando: { p: Peca; mola: Matter.Constraint | null; dx: number; dy: number } | null = null;
  let quadroId = 0;
  let ultimo = 0;
  let naTela = true;
  let falta = calmo ? 0 : 3800; // ms de queda até o dia se organizar sozinho, contados só enquanto a cena anda

  function medir() {
    const r = palco.getBoundingClientRect();
    W = r.width;
    H = r.height;
    colunas.forEach((c) => (c.hidden = false));
    visiveis = W >= 900 ? 4 : W >= 620 ? 3 : 2;
    colunas.forEach((c, i) => (c.hidden = i >= visiveis));
    larg = Math.min(320, colunas[0].offsetWidth - 20);
    palco.style.setProperty('--larg', `${larg}px`);
    Composite.remove(motor.world, paredes);
    const op = { isStatic: true, friction: 0.7 };
    paredes = [
      Bodies.rectangle(W / 2, H + 38, W + 800, 100, op),
      Bodies.rectangle(-50, H / 2 - 1000, 100, H + 4000, op),
      Bodies.rectangle(W + 50, H / 2 - 1000, 100, H + 4000, op),
    ];
    Composite.add(motor.world, paredes);
    pecas.forEach((p) => {
      p.w = p.el.offsetWidth;
      p.h = p.el.offsetHeight;
    });
  }

  const colDe = (p: Peca) => Math.min(p.col, visiveis - 1);

  // usa offset* e não getBoundingClientRect: as colunas ainda podem estar entrando com transform
  function destinos() {
    colunas.slice(0, visiveis).forEach((c, i) => {
      const lista = pecas.filter((p) => colDe(p) === i);
      const topo = c.offsetTop + 50;
      const livre = c.offsetTop + c.offsetHeight - 10 - topo;
      const soma = lista.reduce((s, p) => s + p.h, 0);
      // muita coisa na coluna: os cards se sobrepõem como um baralho
      const vao = lista.length > 1 ? Math.min(10, (livre - soma) / (lista.length - 1)) : 0;
      let y = topo;
      lista.forEach((p, k) => {
        p.tx = c.offsetLeft + c.offsetWidth / 2;
        p.ty = y + p.h / 2;
        p.el.style.zIndex = String(k + 1);
        y += p.h + vao;
      });
      c.querySelector('[data-n]')!.textContent = String(lista.length);
    });
  }

  function criar(c: CardApp, x: number, y: number, a: number) {
    const el = document.createElement('div');
    el.className = 'a-card solto';
    el.innerHTML = cardHTML(c, { hoje, finalizado: c.col >= 2 });
    palco.append(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const body = Bodies.rectangle(x, y, w, h, { restitution: 0.25, friction: 0.5, frictionAir: 0.012, density: 0.001, chamfer: { radius: 10 }, sleepThreshold: 50 });
    Body.setAngle(body, a);
    const p: Peca = { el, body, w, h, col: c.col, x, y, a, tx: x, ty: y };
    pecas.push(p);
    if (!organizado) Composite.add(motor.world, body);
    ligar(p);
    return p;
  }

  function desenhar(p: Peca) {
    p.el.style.transform = `translate3d(${p.x - p.w / 2}px, ${p.y - p.h / 2}px, 0) rotate(${p.a}rad)`;
  }

  function passo(agora: number) {
    quadroId = 0;
    // o relógio do quadro pode vir antes do performance.now(): tempo negativo faz o motor dormir
    const dt = Math.min(50, Math.max(1, agora - ultimo));
    ultimo = agora;
    let mexeu = false;
    if (organizado) {
      const k = calmo ? 1 : 1 - Math.pow(0.0009, dt / 1000 * 1.6);
      for (const p of pecas) {
        if (pegando?.p === p) {
          mexeu = true;
        } else {
          p.x += (p.tx - p.x) * k;
          p.y += (p.ty - p.y) * k;
          p.a += (0 - p.a) * k;
          if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.2) mexeu = true;
        }
        desenhar(p);
      }
    } else {
      for (const p of pecas) {
        // puxa de leve para o lado certo, para o texto quase nunca cair de cabeça para baixo
        const torto = Math.atan2(Math.sin(p.body.angle), Math.cos(p.body.angle));
        if (!p.body.isSleeping && p.body.speed > 1.2 && pegando?.p !== p) Body.setAngularVelocity(p.body, p.body.angularVelocity * 0.97 - torto * 0.006);
      }
      // passos curtos, para a queda ter a mesma velocidade em telas de 30 a 144 Hz
      for (let resta = dt; resta > 0.5; resta -= 16.6) Engine.update(motor, Math.min(resta, 16.6));
      for (const p of pecas) {
        p.x = p.body.position.x;
        p.y = p.body.position.y;
        p.a = p.body.angle;
        // escapou do palco: volta por cima
        if (p.y > H + 400 || p.x < -400 || p.x > W + 400) {
          Body.setPosition(p.body, { x: W / 2, y: -200 });
          Body.setVelocity(p.body, { x: 0, y: 0 });
        }
        if (!p.body.isSleeping) mexeu = true;
        desenhar(p);
      }
      if (falta > 0) {
        mexeu = true;
        falta -= dt;
        if (falta <= 0) return organizar(true);
      }
    }
    if (mexeu && naTela) rodar();
  }
  function rodar() {
    if (!quadroId) quadroId = requestAnimationFrame(passo);
  }
  function acordar() {
    ultimo = performance.now();
    rodar();
  }

  function organizar(sim: boolean) {
    falta = 0;
    if (sim === organizado) return;
    organizado = sim;
    raiz.dataset.estado = sim ? 'quadro' : 'solto';
    rotulo.textContent = sim ? 'Bagunçar o dia' : 'Organizar o dia';
    if (sim) {
      pecas.forEach((p) => {
        Composite.remove(motor.world, p.body);
        // gira pelo caminho mais curto
        p.a = Math.atan2(Math.sin(p.a), Math.cos(p.a));
      });
      destinos();
    } else {
      pecas.forEach((p, i) => {
        Body.setPosition(p.body, { x: p.x, y: p.y });
        Body.setAngle(p.body, 0);
        Composite.add(motor.world, p.body);
        Sleeping.set(p.body, false);
        Body.setVelocity(p.body, { x: (Math.random() - 0.5) * 16, y: -9 - Math.random() * 9 });
        Body.setAngularVelocity(p.body, (i % 2 ? 1 : -1) * (0.03 + Math.random() * 0.06));
        p.el.style.zIndex = '';
      });
    }
    acordar();
  }

  function ligar(p: Peca) {
    p.el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      falta = 0;
      const r = palco.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      let mola: Matter.Constraint | null = null;
      if (!organizado) {
        Sleeping.set(p.body, false);
        mola = Constraint.create({
          pointA: { x: mx, y: my },
          bodyB: p.body,
          pointB: { x: mx - p.body.position.x, y: my - p.body.position.y },
          stiffness: 0.12,
          damping: 0.08,
          length: 0,
        });
        Composite.add(motor.world, mola);
      }
      pegando = { p, mola, dx: mx - p.x, dy: my - p.y };
      p.el.setPointerCapture(e.pointerId);
      p.el.classList.add('pego');
      acordar();
    });
    p.el.addEventListener('pointermove', (e) => {
      if (pegando?.p !== p) return;
      const r = palco.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      if (pegando.mola) {
        pegando.mola.pointA = { x: mx, y: my };
        pecas.forEach((o) => Sleeping.set(o.body, false));
      } else {
        p.x = mx - pegando.dx;
        p.y = my - pegando.dy;
        p.a = 0.035;
        const alvo = colunaEm(p.x);
        colunas.forEach((c, i) => c.classList.toggle('alvo', i === alvo));
      }
      acordar();
    });
    const soltar = () => {
      if (pegando?.p !== p) return;
      if (pegando.mola) Composite.remove(motor.world, pegando.mola);
      else {
        const nova = colunaEm(p.x);
        // reordena pela altura em que foi solto
        p.col = nova;
        p.ty = p.y;
        pecas.sort((a, b) => a.ty - b.ty);
      }
      pegando = null;
      p.el.classList.remove('pego');
      colunas.forEach((c) => c.classList.remove('alvo'));
      if (organizado) destinos();
      acordar();
    };
    p.el.addEventListener('pointerup', soltar);
    p.el.addEventListener('pointercancel', soltar);
  }

  function colunaEm(x: number) {
    let melhor = 0;
    let dist = Infinity;
    colunas.slice(0, visiveis).forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - x);
      if (d < dist) {
        dist = d;
        melhor = i;
      }
    });
    return melhor;
  }

  botao.addEventListener('click', () => organizar(!organizado));

  const cores = ['#EC4899', '#22C55E', '#EAB308', '#8B5CF6', '#14B8A6', '#F97316'];
  let n = 0;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = campo.value.trim();
    if (!t) {
      campo.focus();
      return;
    }
    falta = 0;
    const p = criar({ ...base, id: `n${n}`, titulo: t, col: 0, cor: cores[n++ % cores.length], dif: 'facil' }, W * (0.35 + Math.random() * 0.3), organizado ? -60 : -120, (Math.random() - 0.5) * 0.5);
    // o seu card entra no topo da coluna
    pecas = [p, ...pecas.filter((x) => x !== p)];
    if (pecas.length > 14) {
      const velho = pecas.pop()!;
      Composite.remove(motor.world, velho.body);
      velho.el.remove();
    }
    if (organizado) destinos();
    aviso.textContent = `Card “${t}” criado${organizado ? ' em A fazer' : ''}.`;
    campo.value = '';
    acordar();
  });

  medir();
  dados.slice(0, W < 620 ? 6 : 8).forEach((c, i, l) => {
    const x = W < 620 ? W * (i % 2 ? 0.7 : 0.3) : (W / l.length) * (i + 0.5);
    criar(c, x, -140 - ((i * 5) % l.length) * 120, ((i * 37) % 11 - 5) * 0.09);
  });
  pecas.forEach(desenhar);
  if (calmo) {
    destinos();
    pecas.forEach((p) => ((p.x = p.tx), (p.y = p.ty), (p.a = 0), desenhar(p)));
    raiz.dataset.estado = 'quadro';
    rotulo.textContent = 'Bagunçar o dia';
    botao.hidden = true;
  }
  palco.classList.add('pronto');
  acordar();

  let largAnterior = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === largAnterior) return; // no celular, a barra do navegador muda só a altura
    largAnterior = innerWidth;
    medir();
    if (organizado) destinos();
    else pecas.forEach((p) => Sleeping.set(p.body, false));
    acordar();
  });
  new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (naTela) acordar();
  }).observe(palco);
}
