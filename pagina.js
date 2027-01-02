const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (selector) => document.querySelector(selector);

/* The jaguar. The sprite holds 16 frames in a 4 by 4 grid, each shown until the time listed here. */
const jaguar = $('.onca');
const sprite = $('.salto');
const until = [120, 230, 300, 365, 430, 520, 655, 750, 820, 875, 965, 1030, 1130, 1190, 1255, 1350];
const sheet = new Image();
sheet.src = 'salto.webp';
let leaping = 0;

const pose = (name) => {
  cancelAnimationFrame(leaping);
  jaguar.dataset.pose = name;
};

async function leap() {
  if (calm.matches) return pose('sentada');
  await sheet.decode().catch(() => {});
  pose('salto');
  jaguar.animate(
    [{ transform: 'none' }, { transform: 'none', offset: 0.27, easing: 'ease-out' }, { transform: 'translateY(-16%)', offset: 0.5, easing: 'ease-in' }, { transform: 'none', offset: 0.72 }, { transform: 'none' }],
    1350,
  );
  const start = performance.now();
  (function step(now) {
    const i = until.findIndex((t) => Math.max(0, now - start) < t);
    if (i < 0) return pose('sentada');
    sprite.style.backgroundPosition = `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 3}%`;
    leaping = requestAnimationFrame(step);
  })(start);
}

const flower = () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'use'));
  svg.firstChild.setAttribute('href', '#flor');
  return svg;
};

function bloom() {
  if (calm.matches) return;
  const colors = ['#ff6f00', '#001391', '#fff7e8'];
  for (let i = 0; i < 22; i++) {
    const petal = flower();
    petal.classList.add('petala');
    petal.style.color = colors[i % 3];
    petal.style.setProperty('--miolo', colors[(i + 1) % 3]);
    jaguar.append(petal);
    petal.style.visibility = 'visible';
    petal.style.inset = '36% auto auto 48%';
    petal.style.width = petal.style.height = `${20 + Math.random() * 30}px`;
    const side = (Math.random() - 0.5) * 620;
    const up = -140 - Math.random() * 300;
    petal
      .animate(
        [
          { transform: 'scale(0)' },
          { transform: `translate(${side * 0.7}px, ${up}px) rotate(${side}deg)`, offset: 0.4, easing: 'ease-in' },
          { transform: `translate(${side}px, ${up + 620}px) rotate(${side * 2}deg)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${side}px, ${up + 700}px) rotate(${side * 2}deg)`, opacity: 0 },
        ],
        { duration: 1500 + Math.random() * 700, delay: 380, fill: 'both', easing: 'ease-out' },
      )
      .finished.then(() => petal.remove());
  }
}

/* One real question */
const quiz = $('.celular');
const check = $('.conferir');
const result = $('.resultado');
quiz.reset();
quiz.addEventListener('change', () => {
  check.disabled = false;
  pose('espreita');
});
quiz.addEventListener('submit', (event) => {
  event.preventDefault();
  const picked = new FormData(quiz).get('q');
  if (!picked) return;
  const right = picked === 'B';
  quiz.classList.add('respondida');
  for (const input of quiz.elements.q) {
    input.disabled = true;
    if (input.value === 'B') input.parentElement.classList.add('certa');
    else if (input.value === picked) input.parentElement.classList.add('errada');
  }
  check.hidden = true;
  result.hidden = false;
  result.classList.toggle('erro', !right);
  result.children[0].textContent = right ? 'Acertou de primeira' : 'A correta é B';
  result.children[1].textContent = right ? 'A média era 5 mesmo. No app tem mais 246 questões de Matemática e Natureza.' : `Sem crise. No zete você anota por que errou e essa questão volta para revisão em 3 dias.`;
  if (right) {
    leap();
    bloom();
  } else pose('curiosa');
});
setTimeout(() => jaguar.dataset.pose === 'sentada' && !quiz.elements.q.value && leap(), 700);

/* TRI with the discrimination, difficulty and guessing parameters of Matemática 2025, easiest first.
   Same calculation as mobile/src/core/score.ts. */
const items = [[1.4441,-0.18872,0.19786],[1.5765,0.09067,0.17135],[1.55357,0.3164,0.23751],[1.42101,0.31713,0.01503],[1.6235,0.45598,0.1784],[1.20166,0.77428,0.16195],[1.25353,0.84993,0.21314],[1.84431,0.87782,0.13438],[2.4952,0.97163,0.106],[1.5176,0.98928,0.20278],[1.69872,1.05549,0.16885],[1.87604,1.07428,0.14024],[1.55368,1.18413,0.18289],[2.7122,1.24373,0.27269],[2.02129,1.26856,0.1775],[2.36212,1.38945,0.08082],[1.45957,1.3946,0.2655],[2.05503,1.52998,0.26701],[3.86308,1.72136,0.21606],[2.59281,1.73411,0.09568],[2.19978,1.77865,0.17051],[2.16927,1.82953,0.22624],[1.10653,1.83497,0.18515],[3.12993,1.8995,0.08299],[1.7134,1.91607,0.24889],[1.25608,1.96379,0.24858],[2.2167,2.02265,0.27721],[1.88957,2.16503,0.17038],[2.15434,2.18988,0.10351],[2.02208,2.22726,0.16081],[2.5667,2.27494,0.13245],[0.94228,2.28567,0.11961],[2.35807,2.35402,0.24099],[3.04149,2.37391,0.30057],[2.27648,2.43408,0.15585],[2.38253,2.46253,0.18571],[2.33222,2.57378,0.10579],[1.92684,2.8078,0.08127],[1.01265,2.90829,0.31125],[3.46557,2.92476,0.07945],[1.41236,2.97953,0.14906],[1.7861,3.4637,0.09228],[0.9255,4.23744,0.12086]];
const hits = 20;
const nodes = Array.from({ length: 40 }, (_, k) => -4 + (8 * k) / 39);
function score(from) {
  let mass = 0;
  let sum = 0;
  for (const t of nodes) {
    let log = (-t * t) / 2;
    items.forEach(([a, b, c], i) => {
      const p = c + (1 - c) / (1 + Math.exp(-a * (t - b)));
      log += Math.log(i >= from && i < from + hits ? p : 1 - p);
    });
    const w = Math.exp(log);
    mass += w;
    sum += w * t;
  }
  return (129.64617 * sum) / mass + 500.01939;
}

const hill = $('.morro');
const climber = $('.alpinista');
const slider = $('#janela');
const total = $('.placar-nota');
const verdict = $('.conclusao');
const low = items[0][1];
const span = items.at(-1)[1] - low;
const spot = (i) => ({ x: (i / (items.length - 1)) * 100, y: 3 + ((items[i][1] - low) / span) * 74 });
const dots = items.map((_, i) => {
  const dot = flower();
  dot.style.left = `${spot(i).x}%`;
  dot.style.bottom = `${spot(i).y}%`;
  hill.append(dot);
  return dot;
});
let shown = score(0);
let counting = 0;
function update() {
  const from = Number(slider.value);
  const value = score(from);
  dots.forEach((dot, i) => dot.classList.toggle('acerto', i >= from && i < from + hits));
  const at = spot(from + hits / 2);
  climber.style.left = `${at.x}%`;
  climber.style.bottom = `${at.y}%`;
  const face = value > 560 ? 'adesivo-proud.webp' : 'adesivo-curious.webp';
  if (!climber.src.endsWith(face)) climber.src = face;
  slider.setAttribute('aria-valuetext', `${Math.round(value)} pontos com 20 acertos, a partir da ${from + 1}ª questão mais fácil`);
  const line = from < 8 ? 'Mesmos 20 acertos, base firme. A TRI entende que você domina o assunto e sobe a nota.' : from > 15 ? 'Mesmos 20 acertos, mas sem as fáceis. A TRI trata como chute e derruba a pontuação.' : 'Mesmos 20 acertos. Cada fácil que escapa custa pontos.';
  if (verdict.textContent !== line) verdict.textContent = line;
  cancelAnimationFrame(counting);
  (function count() {
    shown += (value - shown) * (calm.matches ? 1 : 0.22);
    total.textContent = Math.round(shown);
    if (Math.abs(value - shown) > 0.4) counting = requestAnimationFrame(count);
    else total.textContent = Math.round(value);
  })();
}
slider.value = 0;
slider.addEventListener('input', update);
update();

/* The first time the chart shows up, it plays once by itself. Any touch takes over. */
let demo = 0;
const stop = () => cancelAnimationFrame(demo);
for (const type of ['pointerdown', 'keydown']) slider.addEventListener(type, stop);
const once = (element, run, threshold) =>
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      run();
    },
    { threshold },
  ).observe(element);
once(
  slider,
  () => {
    if (calm.matches || Number(slider.value)) return;
    const start = performance.now() + 500;
    (function play(now) {
      const t = Math.min(1, Math.max(0, now - start) / 4200);
      const next = Math.round((t < 0.5 ? 1 - (1 - 2 * t) ** 3 : 1 - (2 * t - 1) ** 3) * 23);
      if (next !== Number(slider.value)) {
        slider.value = next;
        update();
      }
      if (t < 1) demo = requestAnimationFrame(play);
    })(performance.now());
  },
  0.6,
);

const talk = $('.conversa');
[...talk.querySelectorAll('.bolha, .semana li')].forEach((el, i) => el.style.setProperty('--i', i < 6 ? i : 5 + (i - 5) * 0.3));
once(talk, () => talk.classList.add('vivo'), 0.15);

/* Copy the app link */
const status = $('.copiar [role=status]');
let clear;
$('.copiar button').addEventListener('click', async () => {
  clearTimeout(clear);
  status.textContent = '';
  let message = 'Link copiado';
  try {
    await navigator.clipboard.writeText($('#link').textContent.trim());
  } catch {
    message = 'Não deu para copiar. Selecione o link acima.';
  }
  requestAnimationFrame(() => (status.textContent = message));
  clear = setTimeout(() => (status.textContent = ''), 4000);
});
