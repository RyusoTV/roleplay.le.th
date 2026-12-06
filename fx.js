/* ===== fx.js · visual effects (no libraries, no audio files) ===== */
(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const isFine = matchMedia('(pointer:fine)').matches;

  /* --- starfield with parallax + shooting stars --- */
  const bg = $('#bg'), bx = bg.getContext('2d');
  let W, H, stars = [], mx = 0, my = 0, shooters = [];
  const size = () => {
    W = bg.width = innerWidth; H = bg.height = innerHeight;
    stars = Array.from({ length: Math.min(170, (W * H / 8500) | 0) }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random() * .9 + .2, t: Math.random() * 6
    }));
  };
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; });
  const spawnShooter = () => shooters.push({ x: Math.random() * W * .9, y: Math.random() * H * .4, vx: 9 + Math.random() * 5, vy: 4 + Math.random() * 3, life: 1 });
  setInterval(() => { if (!RM && !document.hidden && Math.random() < .55) spawnShooter(); }, 3800);
  (function frame() { if (document.body.classList.contains('lite')) return requestAnimationFrame(frame);
    bx.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!RM) { s.y = (s.y + s.z * .09) % H; s.t += .02; }
      const px = (s.x + mx * s.z * 40 + W) % W, py = (s.y + my * s.z * 20 + H) % H;
      bx.fillStyle = `rgba(200,222,255,${.3 + .4 * Math.sin(s.t)})`;
      bx.fillRect(px, py, s.z * 1.8, s.z * 1.8);
    }
    requestAnimationFrame(frame);
  })();

  /* --- comet cursor trail + shooting stars on a second canvas --- */
  const cv = $('#comet'), cx = cv.getContext('2d');
  const trail = []; let cw, ch;
  const csize = () => { cw = cv.width = innerWidth; ch = cv.height = innerHeight };
  addEventListener('resize', csize); csize();
  if (isFine && !RM) addEventListener('pointermove', e => { trail.push({ x: e.clientX, y: e.clientY, life: 1 }); if (trail.length > 28) trail.shift() }, { passive: true });
  (function tick() { if (document.body.classList.contains('lite')) return requestAnimationFrame(tick);
    cx.clearRect(0, 0, cw, ch);
    for (let i = 0; i < trail.length; i++) {
      const p = trail[i]; p.life -= .05;
      cx.beginPath(); cx.fillStyle = `rgba(160,205,255,${Math.max(0, p.life) * .45})`;
      cx.arc(p.x, p.y, Math.max(0, p.life) * 4, 0, 7); cx.fill();
    }
    for (let i = trail.length - 1; i >= 0; i--) if (trail[i].life <= 0) trail.splice(i, 1);
    shooters = shooters.filter(s => s.life > 0);
    for (const s of shooters) {
      s.x += s.vx; s.y += s.vy; s.life -= .018;
      const g = cx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      g.addColorStop(0, `rgba(255,255,255,${s.life})`); g.addColorStop(1, 'rgba(120,180,255,0)');
      cx.strokeStyle = g; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); cx.stroke();
    }
    requestAnimationFrame(tick);
  })();

  /* --- cursor light, 3D tilt, magnetic buttons, spotlight on cards --- */
  if (isFine) {
    addEventListener('pointermove', e => {
      const r = document.documentElement.style;
      r.setProperty('--mx', e.clientX + 'px'); r.setProperty('--my', e.clientY + 'px');
      const p = e.target.closest?.('.plate,.book,.cover-card');
      if (p) {
        const b = p.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        p.style.setProperty('--sx', x * 100 + '%'); p.style.setProperty('--sy', y * 100 + '%');
        p.style.setProperty('--ry', ((x - .5) * (p.classList.contains('book') ? 22 : 8)) + 'deg');
        p.style.setProperty('--rx', ((.5 - y) * (p.classList.contains('book') ? 14 : 6)) + 'deg');
      }
      const m = e.target.closest?.('.btn.pri,.burger');
      if (m) { const b = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .18}px,${(e.clientY - b.top - b.height / 2) * .28}px)` }
    });
    document.addEventListener('pointerout', e => {
      const p = e.target.closest?.('.plate,.book,.cover-card');
      if (p) { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg') }
      const m = e.target.closest?.('.btn.pri,.burger');
      if (m) m.style.transform = '';
    });
  }

  /* --- scroll: progress bar + reveal-on-scroll --- */
  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('#prog').style.transform = `scaleX(${scrollY / Math.max(1, h.scrollHeight - innerHeight)})`;
  }, { passive: true });
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target) }
  }), { threshold: .12 }) : null;
  window.reveal = (root = document) => root.querySelectorAll('.reveal:not(.on)').forEach(el => io ? io.observe(el) : el.classList.add('on'));

  /* --- typewriter (sub-title cycling through lines) --- */
  window.typewrite = (el, lines, speed = 55) => {
    if (!el || RM) { if (el) el.textContent = lines[0]; return }
    let li = 0, ci = 0, del = false;
    const step = () => {
      const s = lines[li];
      el.textContent = s.slice(0, ci);
      if (!del && ci < s.length) { ci++; return setTimeout(step, speed) }
      if (!del) { del = true; return setTimeout(step, 2600) }
      if (ci > 0) { ci--; return setTimeout(step, speed / 2) }
      del = false; li = (li + 1) % lines.length; setTimeout(step, 400);
    };
    el.classList.add('caret'); step();
  };

  /* --- signature: draw the name as an SVG stroke (uses real font glyph paths via text fallback) --- */
  window.signature = (name) => `<svg class="sig" viewBox="0 0 560 130" aria-label="${esc(name)}" role="img"><text x="6" y="98" textLength="520" lengthAdjust="spacingAndGlyphs" style="font-family:'Mrs Saint Delafield',cursive;font-size:96px;stroke:#fff;fill:none;stroke-width:1.2;stroke-dasharray:1400;stroke-dashoffset:1400;animation:sign 3.4s var(--ease) .4s forwards">${esc(name)}</text></svg>`;

  /* --- starfall burst (used by Konami easter egg and reward moments) --- */
  window.starfall = (n = 40) => {
    if (RM) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'starfall';
      s.textContent = ['✦', '✧', '⋆', '✶'][i % 4];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.fontSize = (10 + Math.random() * 18) + 'px';
      s.style.animationDuration = (2.2 + Math.random() * 2.6) + 's';
      s.style.animationDelay = Math.random() * .8 + 's';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 5200);
    }
  };

  /* --- count-up numbers --- */
  window.countUp = (root = document) => root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; if (RM || !to) { el.textContent = to; return }
    const t0 = performance.now(), d = 1100;
    const f = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(f) };
    requestAnimationFrame(f);
  });

  /* --- theme cycle (Nocturne / Aurora / Ember), remembered per viewer --- */
  const THEMES = ['nocturne', 'aurora', 'ember'];
  window.applyTheme = (name) => {
    const n = THEMES.includes(name) ? name : 'nocturne';
    document.documentElement.dataset.theme = n === 'nocturne' ? '' : n;
    try { localStorage.setItem('le_theme', n) } catch (e) {}
    return n;
  };
  window.nextTheme = () => {
    let cur = 'nocturne'; try { cur = localStorage.getItem('le_theme') || cur } catch (e) {}
    return applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length]);
  };
  try { applyTheme(localStorage.getItem('le_theme')) } catch (e) { applyTheme('nocturne') }
})();
