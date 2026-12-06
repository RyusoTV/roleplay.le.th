/* ===== badge.js · ID badge on a lanyard (swing, drag, pull-off, flip) + hero line art ===== */
(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const DEFB = { name: 'Howl K. Ren', role: 'Author · LuminaEther Official', id: 'LE-0001', org: 'LUMINAETHER OFFICIAL', photo: '', email: 'luminaethercompany@gmail.com', color: '#9ad0ff' };
  const cfgBadge = () => ({ ...DEFB, ...(S.cfg.badge || {}) });

  // Line-art silhouette used when no photo is set (pure SVG strokes, no image file)
  const LINE_PORTRAIT = `<svg viewBox="0 0 120 150" class="lineart" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" d="M60 22c-14 0-24 10-24 24 0 10 4 16 8 21-10 4-16 12-16 24v10h64v-10c0-12-6-20-16-24 4-5 8-11 8-21 0-14-10-24-24-24z"/>
      <path pathLength="1" d="M36 40c6-10 14-14 24-14s18 4 24 14"/>
      <path pathLength="1" d="M48 66c4 3 8 4 12 4s8-1 12-4"/>
      <path pathLength="1" d="M28 140c2-14 8-22 16-26M92 140c-2-14-8-22-16-26"/>
      <path pathLength="1" d="M44 118l16 10 16-10"/>
    </g></svg>`;

  window.badgeHTML = () => {
    const b = cfgBadge(), url = safeUrl(b.photo);
    const photo = url ? `<img src="${url}" alt="" loading="lazy">` : LINE_PORTRAIT;
    return `<div class="lanyard" id="lanyard" style="--c:${esc(b.color)}">
      <div class="strap-wrap" id="strapW"><svg class="strap" id="strapSvg" viewBox="0 0 40 292" overflow="visible" aria-hidden="true"><path class="sA" d="M14 0 L14 286" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="sB" d="M26 0 L26 286" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
        <div class="clip"></div>
      <div class="badge-drag" id="bdrag" tabindex="0" role="button" aria-label="ID badge, tap to flip, drag to pull">
        <div class="badge-card" id="bcard">
          <div class="face front">
            <div class="b-top"><span class="b-org">${esc(b.org)}</span><span class="b-id">${esc(b.id)}</span></div>
            <div class="b-photo">${photo}</div>
            <div class="b-name">${esc(b.name)}</div>
            <div class="b-role">${esc(b.role)}</div>
            <div class="b-foot"><span class="b-stripe"></span><span>ACCESS · MEMBER</span></div>
          </div>
          <div class="face back">
            <div class="b-top"><span class="b-org">CONTACT</span><span class="b-id">${esc(b.id)}</span></div>
            <p class="b-mail"><a href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>
            <p class="muted" style="font-size:12px">แตะเพื่อพลิกกลับ · ดึงป้ายเพื่อถอดออก</p>
            <div class="b-foot"><span class="b-stripe"></span><span>TAP TO FLIP</span></div>
          </div>
        </div>
      </div>
      </div>
      <button class="btn sm pri snd badge-reset" id="bReset" tabindex="-1">${ic('plus')}ใส่บัตรกลับ</button>
    </div>`;
  };

  // Physics: pendulum around the top pivot; pointer drag adds impulse; pull far enough to drop the card
  window.initBadge = () => {
    const wrap = document.getElementById('strapW'), drag = document.getElementById('bdrag'), card = document.getElementById('bcard'), reset = document.getElementById('bReset');
    if (!wrap || !drag) return;
    const st = { a: 0.12, v: 0, drag: false, sx: 0, sy: 0, dx: 0, dy: 0, moved: 0, fallen: false, lastX: 0 };
    // the two strands always end exactly at the card's top edge (x = 14 / 26 in strap space)
    const strands = [...wrap.querySelectorAll('svg.strap path')];
    const setStrap = (tx, ty) => strands.forEach((p, i) => { const x = i === 0 ? 14 : 26, ex = x + tx, ey = 286 + ty; p.setAttribute('d', `M${x} 0 Q ${x + tx / 2} ${ey * .5} ${ex} ${ey}`) });
    const K = 0.0049, C = 0.018;
    let raf;
    const step = () => {
      if (!document.body.contains(drag)) return; // page changed: stop loop
      if (!st.drag && !st.fallen) {
        st.v += (-K * st.a - C * st.v) * 1;
        st.a += st.v;
        wrap.style.transform = `rotate(${(st.a * 180 / Math.PI).toFixed(2)}deg)`;
      }
      if (!st.drag && !st.fallen && Math.abs(st.dx) > .01) { st.dx *= .9; card.style.transform = `translate(${st.dx}px,0)`; setStrap(st.dx * .6, 0); }
      raf = requestAnimationFrame(step);
    };
    if (!RM) step();
    else wrap.style.transform = 'rotate(0deg)';

    const onDown = e => {
      if (st.fallen) return;
      st.drag = true; st.sx = e.clientX; st.sy = e.clientY; st.moved = 0; st.lastX = e.clientX;
      drag.setPointerCapture?.(e.pointerId); drag.classList.add('held');
    };
    const onMove = e => {
      if (!st.drag) return;
      st.dx = e.clientX - st.sx; st.dy = Math.max(0, e.clientY - st.sy);
      st.moved = Math.max(st.moved, Math.hypot(st.dx, st.dy));
      // stretch the card under the pointer and let the strap follow sideways
      card.style.transform = `translate(${st.dx * .6}px,${st.dy * .8}px) rotate(${st.dx * .05}deg)`;
      setStrap(st.dx * .6, st.dy * .8);
      st.v += (e.clientX - st.lastX) * .0009; st.lastX = e.clientX;
      if (st.dy > 170) detach();
    };
    const onUp = () => {
      if (!st.drag) return; st.drag = false; drag.classList.remove('held');
      if (st.fallen) return;
      if (st.moved < 6) flip();
      card.style.transition = 'transform .7s cubic-bezier(.2,1.6,.4,1)';
      card.style.transform = 'translate(0,0)';
      setStrap(0, 0);
      setTimeout(() => (card.style.transition = ''), 720);
      st.dx = 0; st.dy = 0;
    };
    drag.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerup', onUp);
    drag.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() } });

    function flip() { card.classList.toggle('flipped'); SFX.click(); window.unlock?.('flip') }
    function detach() {
      if (st.fallen) return; st.fallen = true; st.drag = false;
      SFX.err(); drag.classList.add('fallen'); setStrap(0, 0); drag.closest('.lanyard')?.classList.add('gone');
      card.style.transition = 'transform 1.2s cubic-bezier(.5,0,.9,.4)';
      card.style.transform = 'translate(0,110vh) rotate(38deg)';
      window.unlock?.('pull');
    }
    reset?.addEventListener('click', () => {
      st.fallen = false; st.a = .3; st.v = 0; drag.classList.remove('fallen'); drag.closest('.lanyard')?.classList.remove('gone');
      card.style.transition = 'none'; card.style.transform = 'translate(0,0)'; void card.offsetWidth; card.style.transition = '';
      SFX.ok();
    });
    // pointer tilt on the card face (3D) while idle
    drag.addEventListener('pointermove', e => {
      if (st.drag || st.fallen || !matchMedia('(pointer:fine)').matches) return;
      const b = drag.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      card.style.setProperty('--tilt', `rotateX(${(-y * 12).toFixed(1)}deg) rotateY(${(x * 14).toFixed(1)}deg)`);
    });
    drag.addEventListener('pointerleave', () => card.style.setProperty('--tilt', 'rotateX(0deg) rotateY(0deg)'));
  };

  // Line-art hero emblem: an open book with rising stars, strokes draw on load
  window.lineArtHero = () => `<svg class="lineart-hero" viewBox="0 0 400 300" aria-hidden="true">
    <g fill="none" stroke="#9ad0ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" class="la" d="M200 92C170 70 120 66 70 82v150c50-16 100-12 130 10 30-22 80-26 130-10V82c-50-16-100-12-130 10z"/>
      <path pathLength="1" class="la" d="M200 92v160"/>
      <path pathLength="1" class="la" d="M100 118c25-4 55 0 75 12M100 146c25-4 55 0 75 12M225 130c20-12 50-16 75-12M225 158c20-12 50-16 75-12"/>
      <path pathLength="1" class="la" d="M200 60v-30M180 40l20-14 20 14M200 26l0-0"/>
      <circle pathLength="1" class="la" cx="200" cy="24" r="10"/>
      <path pathLength="1" class="la" d="M330 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>
      <path pathLength="1" class="la" d="M50 50l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
      <path pathLength="1" class="la" d="M360 210l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/>
    </g></svg>`;
})();
