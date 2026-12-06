/* ===== media.js · site icon, backgrounds, uploads (checked by file signature), per-page music, loader HUD, frame guard ===== */
(() => {
  /* ---------- frame guard: refuse to run inside someone else's iframe (clickjacking) ---------- */
  try { if (top !== self) { top.location = self.location } } catch (e) { document.documentElement.style.display = 'none' }

  /* ---------- site icon from config ---------- */
  window.applyIcon = () => {
    const u = safeUrl(S.cfg.icon); if (!u) return;
    let l = document.querySelector('link[rel="icon"]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l) }
    l.href = u;
  };

  /* ---------- upload: type is checked by the file's own first bytes, not the name ---------- */
  const SIG = [
    { t: 'image/png', ok: b => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 },
    { t: 'image/jpeg', ok: b => b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF },
    { t: 'image/gif', ok: b => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
    { t: 'image/webp', ok: b => b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 },
    { t: 'audio/mpeg', ok: b => (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0) },
    { t: 'audio/ogg', ok: b => b[0] === 0x4F && b[1] === 0x67 && b[2] === 0x67 && b[3] === 0x53 },
    { t: 'audio/wav', ok: b => b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x41 },
    { t: 'audio/mp4', ok: b => b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70 }
  ];
  const LIMIT = { image: 8 * 1024 * 1024, audio: 25 * 1024 * 1024 };
  window.checkFile = async (file, kind) => {
    if (!file) throw new Error('ยังไม่ได้เลือกไฟล์');
    if (file.size > LIMIT[kind]) throw new Error(`ไฟล์ใหญ่เกินไป (สูงสุด ${LIMIT[kind] / 1048576} MB)`);
    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const hit = SIG.find(s => s.ok(head));
    if (!hit || !hit.t.startsWith(kind)) throw new Error('ชนิดไฟล์ไม่ถูกต้อง หรือไม่ได้รับอนุญาต');
    return hit.t;
  };
  window.uploadMedia = async (file, kind) => {
    if (!sb) throw new Error(t('no_backend'));
    if (!gate('upload', 10, 60000)) throw new Error(t('wait'));
    const type = await checkFile(file, kind);
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/mp4': 'm4a' }[type];
    const path = `${kind}/${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}.${ext}`;
    const { error } = await sb.storage.from('media').upload(path, file, { contentType: type, cacheControl: '31536000', upsert: false });
    if (error) throw new Error(error.message);
    return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  };

  /* ---------- per-page music (CEO sets tracks; player fades between pages) ---------- */
  const audio = new Audio(); audio.loop = true; audio.preload = 'none'; audio.volume = .45;
  let wantPlay = ls('le_music') !== '0', curUrl = '';
  const player = document.createElement('div'); player.id = 'player'; player.hidden = true;
  player.innerHTML = `<button class="pl-btn snd" id="plBtn" aria-label="play">${ic('play')}</button>
    <div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <span class="pl-t" id="plT"></span><input type="range" min="0" max="1" step="0.05" value=".45" id="plV" aria-label="volume">`;
  document.body.appendChild(player);
  const plBtn = () => player.querySelector('#plBtn');
  const paint = () => { player.classList.toggle('playing', !audio.paused); plBtn().innerHTML = ic(audio.paused ? 'play' : 'mute') };
  const fade = (to, ms = 500) => new Promise(res => {
    const from = audio.volume, n = 10; let i = 0;
    const id = setInterval(() => { i++; audio.volume = Math.max(0, Math.min(1, from + (to - from) * i / n)); if (i >= n) { clearInterval(id); res() } }, ms / n);
  });
  window.trackFor = (id) => { const m = S.cfg.music || {}; return safeUrl((m.pages || {})[id]) || safeUrl(m.default) || '' };
  window.setTrack = async (id) => {
    const url = trackFor(id), m = S.cfg.music || {};
    player.hidden = !url;
    if (!url) { audio.pause(); curUrl = ''; paint(); return }
    player.querySelector('#plT').textContent = m.title || 'LuminaEther OST';
    if (url === curUrl) return;
    curUrl = url;
    if (!audio.paused) { await fade(0); audio.pause() }
    audio.src = url; audio.volume = 0;
    if (wantPlay && started) { audio.play().then(() => fade(.45)).catch(() => {}) }
    paint();
  };
  plBtn().onclick = () => {
    if (audio.paused) { wantPlay = true; ls('le_music', '1'); audio.play().then(() => fade(.45)).catch(() => toast('กดอีกครั้งเพื่อเปิดเพลง')) }
    else { wantPlay = false; ls('le_music', '0'); fade(0).then(() => audio.pause()) }
    paint();
  };
  player.querySelector('#plV').oninput = e => { audio.volume = +e.target.value };
  audio.addEventListener('play', paint); audio.addEventListener('pause', paint);
  window.afterRender = ((prev) => (id) => { prev?.(id); setTrack(id.startsWith('p/') ? 'works' : id) })(window.afterRender);
  window.applyIcon();

  /* ---------- loader: CEO image (from cache, no flicker) + scrambling status + HUD log ---------- */
  let cached = {}; try { cached = JSON.parse(localStorage.getItem('le_cache') || '{}').c || {} } catch (e) {}
  const li = (cached.loader || {}), ldImg = document.querySelector('#intro .emb img');
  if (ldImg && safeUrl(li.img)) ldImg.src = safeUrl(li.img);
  const hud = document.createElement('div'); hud.className = 'hud'; hud.id = 'hud';
  document.getElementById('iB')?.appendChild(hud);
  const scan = document.createElement('div'); scan.className = 'scan'; scan.hidden = true; document.body.appendChild(scan);
  const DEF_LINES = ['[ BOOT ] LUMINAETHER KERNEL v2', '[ NET  ] handshake secure channel', '[ AUTH ] session token check', '[ DATA ] site config sync', '[ UI   ] nocturne theme loaded'];
  const SCRAMBLE = 'ABCDEF0123456789#@$%&*';
  window.hudRun = async () => {
    const lines = (li.lines && li.lines.length ? li.lines : DEF_LINES).map(String).slice(0, 8);
    hud.innerHTML = '';
    for (const line of lines) {
      const d = document.createElement('div'); hud.appendChild(d);
      for (let i = 0; i <= line.length; i++) { d.textContent = line.slice(0, i) + (i < line.length ? '▌' : ''); await new Promise(r => setTimeout(r, 14)) }
      d.textContent = line; if (/ok|loaded|ready|secure/i.test(line)) d.classList.add('ok');
      await new Promise(r => setTimeout(r, 90));
    }
  };
  const msgEl = document.getElementById('msg');
  if (msgEl) new MutationObserver(() => {
    const target = msgEl.textContent; if (!target) return;
    let k = 0; const id = setInterval(() => {
      msgEl.textContent = target.split('').map((c, i) => (i < k ? c : (c === ' ' ? ' ' : SCRAMBLE[Math.random() * SCRAMBLE.length | 0]))).join('');
      if (++k > target.length) { clearInterval(id); msgEl.textContent = target }
    }, 22);
  }).observe(msgEl, { childList: true, characterData: true, subtree: true });
  const startIntro = () => { scan.hidden = false; document.body.classList.add('scanlines'); window.hudRun(); setTimeout(() => { scan.hidden = true; document.body.classList.remove('scanlines') }, 3200); };
  ['goBtn', 'skipBtn'].forEach(id => document.getElementById(id)?.addEventListener('click', () => { startIntro(); }, { capture: true }));
  window.applyIcon();
})();

/* ===== CEO tools: media slots, music, loader, badge, site feed ===== */
(() => {
  const CEO_TABS = [
    ['tab-media', 'สื่อ & รูปภาพ', null, false], ['tab-music', 'เพลงประจำหน้า', 'music', false],
    ['tab-loader', 'หน้าโหลด (ลูกเล่น)', 'loader', false], ['tab-badge', 'บัตรประจำตัว', 'badge', false],
    ['tab-feed', 'เชื่อมเว็บ Howl K. Ren', 'feed', false]
  ];
  CEO_TABS.forEach(x => { if (!BS_TABS.some(b => b[0] === x[0])) BS_TABS.push(x) });
  const PAGES = [['home', 'หน้าหลัก'], ['info', 'ข้อมูล'], ['works', 'ผลงาน & โปรเจค'], ['shop', 'สินค้า'], ['samphatsara', 'Samphatsara'], ['account', 'บัญชี']];
  const SLOTS = [['icon', 'ไอคอนเว็บ (favicon)', 'image'], ['bg', 'พื้นหลังเว็บ', 'image'], ['loader', 'รูปหน้าโหลด', 'image'], ['badge', 'รูปบัตร ด้านหน้า', 'image'], ['badgeBack', 'รูปบัตร ด้านหลัง (รูปบุคคล)', 'image'], ['musicDefault', 'เพลงทั่วไป (ทุกหน้า)', 'audio'], ['musicPage', 'เพลงเฉพาะหน้า', 'audio']];

  window.mediaSlot = async (slot, kind) => {
    const f = $('#up-' + slot)?.files?.[0];
    try {
      const url = await uploadMedia(f, kind);
      const m = S.cfg.music || {};
      if (slot === 'icon') return cfgSet('icon', url);
      if (slot === 'bg') return cfgSet('bg', url);
      if (slot === 'loader') return cfgSet('loader', { ...(S.cfg.loader || {}), img: url });
      if (slot === 'badge') return cfgSet('badge', { ...(S.cfg.badge || {}), front: url });
      if (slot === 'badgeBack') return cfgSet('badge', { ...(S.cfg.badge || {}), back: url });
      if (slot === 'musicDefault') return cfgSet('music', { ...m, default: url });
      if (slot === 'musicPage') return cfgSet('music', { ...m, pages: { ...(m.pages || {}), [v('mpage') || 'home']: url } });
    } catch (e) { fail(e.message) }
  };

  const mediaTab = () => `<p class="muted" style="font-size:12px;margin-bottom:12px">ไฟล์ภาพสูงสุด 8 MB (PNG, JPG, GIF, WEBP) · เสียงสูงสุด 25 MB (MP3, OGG, WAV, M4A) · ระบบตรวจชนิดไฟล์จากเนื้อไฟล์จริง ไม่ใช่แค่นามสกุล</p>
    ${SLOTS.map(([id, label, kind]) => `<div class="panel" style="margin-bottom:10px">
      <label for="up-${id}">${label}</label>
      ${id === 'musicPage' ? `<select id="mpage" style="margin-top:4px">${PAGES.map(([p, n]) => `<option value="${p}">${n}</option>`).join('')}</select>` : ''}
      <input id="up-${id}" type="file" accept="${kind === 'image' ? 'image/png,image/jpeg,image/gif,image/webp' : 'audio/mpeg,audio/ogg,audio/wav,audio/mp4'}">
      <button class="btn sm pri snd" onclick="mediaSlot('${id}','${kind}')">${ic('plus')}อัปโหลดและใช้</button></div>`).join('')}`;

  const objBox = (key, label) => {
    const cur = S.cfg[key] ?? (key === 'music' ? { default: '', pages: {}, title: '' } : key === 'badge' ? {} : { img: '', lines: [] });
    return `<label for="ta-${key}">${label} (JSON)</label>
      <textarea id="ta-${key}" rows="12" style="font-family:ui-monospace,monospace;font-size:12px">${esc(JSON.stringify(cur, null, 2))}</textarea>
      <div class="cta"><button class="btn sm pri snd" onclick="saveAny('${key}')">${t('save')}</button></div>`;
  };
  window.saveAny = async (key) => {
    let val; try { val = JSON.parse($('#ta-' + key).value) } catch (e) { return fail('JSON ไม่ถูกต้อง') }
    if (typeof val !== 'object' || Array.isArray(val) || val === null) return fail('ต้องเป็นวัตถุ { }');
    if (JSON.stringify(val).length > 18000) return fail('ข้อมูลยาวเกินไป');
    if (key === 'music') {
      if (val.default) val.default = safeUrl(val.default);
      val.pages = Object.fromEntries(Object.entries(val.pages || {}).map(([k, u]) => [k, safeUrl(u)]).filter(([, u]) => u));
    }
    if (key === 'badge') { val.front = safeUrl(val.front) || ''; val.back = safeUrl(val.back) || ''; delete val.photo }
    if (key === 'loader') { if (val.img) val.img = safeUrl(val.img); if (Array.isArray(val.lines)) val.lines = val.lines.slice(0, 8).map(l => String(l).slice(0, 80)) }
    if (key === 'feed' && val.url) val.url = safeUrl(val.url);
    if (key === 'feed' && val.hero_site) val.hero_site = safeUrl(val.hero_site);
    await cfgSet(key, val); backstage(BS_TABS.find(x => x[2] === key)?.[0] || 'tab-settings');
  };

  const prevBody = window.bsBody;
  window.bsBody = (tab, key) => {
    if (tab === 'tab-media') return mediaTab();
    if (tab === 'tab-music') return objBox('music', 'เพลงประจำหน้า');
    if (tab === 'tab-loader') return objBox('loader', 'หน้าโหลด: { "img": "https://...", "lines": ["[ BOOT ] ...", ...] }');
    if (tab === 'tab-badge') return objBox('badge', 'บัตรประจำตัว: { "name", "role", "id", "org", "email", "color" }');
    if (tab === 'tab-feed') return objBox('feed', 'เชื่อมเว็บ Howl K. Ren: { "url": "https://.../feed.json", "hero_site": "https://..." }');
    return prevBody(tab, key);
  };

  /* ---------- site feed: latest chapters pulled from the Howl K. Ren website (JSON, must allow CORS) ---------- */
  window.feedSection = async () => {
    const f = S.cfg.feed || {}, url = safeUrl(f.url); if (!url) return '';
    let items = [];
    const cache = (() => { try { return JSON.parse(localStorage.getItem('le_feed') || 'null') } catch (e) { return null } })();
    if (cache && Date.now() - cache.at < 600000 && cache.url === url) items = cache.items;
    else {
      try {
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 6000);
        const r = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl.signal, cache: 'no-store' });
        clearTimeout(tm); if (!r.ok) throw 0;
        const j = await r.json();
        items = (Array.isArray(j.chapters) ? j.chapters : []).slice(0, 6).map(c => ({ title: String(c.title || '').slice(0, 120), url: safeUrl(c.url), date: String(c.date || '').slice(0, 20) })).filter(c => c.title && c.url);
        try { localStorage.setItem('le_feed', JSON.stringify({ at: Date.now(), url, items })) } catch (e) {}
      } catch (e) { return `<div class="plate reveal"><p class="muted">เชื่อมเว็บ Howl K. Ren ไม่ได้ในตอนนี้</p></div>` }
    }
    return `<h2 class="sec reveal"><span class="k">Connected</span>จากเว็บไซต์ Howl K. Ren</h2>
      <div class="grid">${items.map(c => `<a class="plate reveal snd" href="${c.url}" target="_blank" rel="noopener noreferrer"><small class="muted">${esc(c.date)}</small><h3 style="font:600 16px var(--f-body);margin-top:4px">${esc(c.title)}</h3></a>`).join('') || '<p class="muted">ยังไม่มีตอนใหม่</p>'}</div>`;
  };

  /* ---------- hooks: icon, site button, feed, music per page ---------- */
  const prevAfter = window.afterRender;
  window.afterRender = (id) => {
    prevAfter?.(id);
    applyIcon();
    if (id === 'home') {
      const h = S.cfg.hero || {}, site = safeUrl(h.site || (S.cfg.feed || {}).hero_site);
      const cta = document.querySelector('.hero .cta');
      if (cta && site && !cta.querySelector('.site-link')) cta.insertAdjacentHTML('beforeend', `<a class="btn snd site-link" href="${site}" target="_blank" rel="noopener noreferrer">${ic('globe')}เว็บไซต์ Howl K. Ren</a>`);
      feedSection().then(html => { if (html && route() === 'home') { const v = $('#view'); if (v && !v.querySelector('.feed-block')) v.insertAdjacentHTML('beforeend', `<div class="feed-block">${html}</div>`) } });
    }
  };
  // extra achievements from the badge and the lanyard
  if (typeof ACH !== 'undefined') ACH.push({ id: 'flip', th: 'พลิกบัตร', d: 'พลิกบัตรประจำตัว', i: 'spark' });
})();
