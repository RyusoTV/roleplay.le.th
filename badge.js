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
    const b = cfgBadge(), f = safeUrl(b.front) || 'badge-front.jpg', k = safeUrl(b.back) || 'badge-back.jpg';
    return `<div class="lanyard" id="lanyard" style="--c:${esc(b.color)}">
      <div class="strap-wrap" id="strapW"><svg class="strap" viewBox="0 0 40 292" overflow="visible" aria-hidden="true"><path d="M14 0 L14 286" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M26 0 L26 286" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
        <div class="clip"></div>
        <button class="badge-drag" id="bdrag" aria-label="ID card: tap to flip"><div class="badge-card" id="bcard">
          <img class="face front" src="${f}" alt="ID card" decoding="async"><img class="face back" src="${k}" alt="" decoding="async"></div></button>
      </div></div>`;
  };
  // the card now swings on its own (CSS pendulum); it cannot be dragged. Tap / Enter flips it.
  window.initBadge = () => {
    const d = document.getElementById('bdrag'), c = document.getElementById('bcard'); if (!d) return;
    d.onclick = () => { c.classList.toggle('flipped'); SFX.click(); window.unlock?.('flip') };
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
