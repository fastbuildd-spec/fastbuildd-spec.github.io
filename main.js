// Лента шагов: автопрокрутка до первого клика, дальше — только пользователь
const stepBtns = Array.from(document.querySelectorAll('.step'));
const panels = Array.from(document.querySelectorAll('.panel'));
const stepperLine = document.getElementById('stepperLine');
let currentStep = 0;
let autoPlay = true;

function setStep(index) {
  currentStep = index;
  stepBtns.forEach((b, i) => b.classList.toggle('active', i === index));
  panels.forEach((p, i) => p.classList.toggle('active', i === index));
  stepperLine.style.width = (index / 6 * 100) + '%';
}

stepBtns.forEach((btn, i) => {
  btn.addEventListener('click', () => {
    autoPlay = false;
    setStep(i);
  });
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  setInterval(() => {
    if (autoPlay) setStep((currentStep + 1) % stepBtns.length);
  }, 4000);
}

// FAQ-аккордеон: один открытый ответ, плавное раскрытие
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => {
      o.classList.remove('open');
      o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('open');
      q.setAttribute('aria-expanded', 'true');
    }
  });
});
// Hero h1: split into per-letter spans, glow the whole area around the cursor
(() => {
  const h1 = document.querySelector('.hero h1');
  const hero = document.querySelector('.hero');
  if (!h1 || !hero) return;
  const text = h1.textContent.trim();
  h1.setAttribute('aria-label', text);
  h1.innerHTML = text.split(' ').map(word =>
    '<span class="w" aria-hidden="true">' +
    [...word].map(ch => '<span class="ch">' + ch + '</span>').join('') +
    '</span>'
  ).join(' ');
  const fx = hero.querySelector('.hero-fx');
  const chars = [...h1.querySelectorAll('.ch')];
  if (!chars.length) return;
  chars.forEach((c, i) => c.style.setProperty('--i', i));   // index for the touch color wave
  const R = 260;            // radius of the lit area, px
  let raf = 0, tx = -9999, ty = -9999;

  const paint = () => {
    raf = 0;
    for (const c of chars) {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - tx, r.top + r.height / 2 - ty);
      const g = d >= R ? 0 : Math.min(1, Math.pow(1 - d / R, 0.85) * 1.7);   // bright, fast to white
      c.style.setProperty('--g', g.toFixed(3));
    }
  };
  const move = (x, y) => {
    tx = x; ty = y;
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const leave = () => {
    tx = -9999; ty = -9999;
    if (!raf) raf = requestAnimationFrame(paint);
    chars.forEach(c => c.style.setProperty('--g', 0));
  };

  // Desktop: follow the cursor. Touch: light up where the finger is.
  hero.addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerdown', e => move(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerleave', leave, { passive: true });
  hero.addEventListener('pointercancel', leave, { passive: true });
})();
// Scroll reveal observer
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));