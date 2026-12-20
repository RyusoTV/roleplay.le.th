/* ===== systems.js · 14 extra systems (all per-viewer or read from existing config; no new tables needed) ===== */
Object.assign(T.th, {
  info: 'ข้อมูล', works: 'ผลงาน', skills: 'ทักษะ', nav_shop: 'สินค้า', achievements: 'ความสำเร็จ',
  del: 'ลบ', menu_edit: 'หน้าต่างเมนู', audit: 'บันทึกการแก้ไข', contact_t: 'ติดต่อ', follow: 'ติดตามผลงาน'
});
Object.assign(T.en, { skills: 'Skills', achievements: 'Achievements', audit: 'Audit log', del: 'Delete', menu_edit: 'Menu pages' });
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = {
  get(k, d) { try { const x = localStorage.getItem(k); return x ? JSON.parse(x) : d } catch (e) { return d } },
  set(k, x) { try { localStorage.setItem(k, JSON.stringify(x)) } catch (e) {} }
};

/* ---------- 1. Achievements (ความสำเร็จ) with toast badge + XP bar ---------- */
const ACH = [
  { id: 'first', th: 'ก้าวแรก', d: 'เข้าสู่เว็บไซต์เป็นครั้งแรก', i: 'star' },
  { id: 'explore', th: 'นักสำรวจ', d: 'เปิดครบทุกหน้าหลัก', i: 'target' },
  { id: 'reader', th: 'นักอ่าน', d: 'เปิดดูผลงานเรื่องหนึ่ง', i: 'book' },
  { id: 'wish', th: 'ผู้ขอพร', d: 'แตะรูปปกเพื่อรับคำคม', i: 'spark' },
  { id: 'cmd', th: 'ผู้ค้นหา', d: 'ใช้ Ctrl+K หรือปุ่มค้นหา', i: 'cmd' },
  { id: 'theme', th: 'จิตรกรแสง', d: 'เปลี่ยนธีมของเว็บไซต์', i: 'palette' },
  { id: 'bottom', th: 'ถึงปลายทาง', d: 'เลื่อนลงจนสุดหน้าแรก', i: 'flame' },
  { id: 'secret', th: 'รหัสลับ', d: 'ค้นพบรหัสลับของ LuminaEther', i: 'shield' }
];
const unlocked = () => store.get('le_ach', []);
function unlock(id) {
  const list = unlocked(); if (list.includes(id)) return;
  const a = ACH.find(x => x.id === id); if (!a) return;
  list.push(id); store.set('le_ach', list);
  const b = $('#badge');
  b.innerHTML = `<span class="ico-box">${ic(a.i)}</span><div><small>ความสำเร็จใหม่</small><b>${esc(a.th)}</b><br><span class="muted" style="font-size:12px">${esc(a.d)}</span></div>`;
  b.classList.add('on'); SFX.unlock(); window.starfall?.(14);
  setTimeout(() => b.classList.remove('on'), 4200);
  refreshAch();
}
window.unlock = unlock;
window.refreshAch = () => {
  const n = unlocked().length;
  ['achCount', 'achCount2'].forEach(id => { const e = $('#' + id); if (e) e.textContent = n });
  ['achTotal', 'achTotal2'].forEach(id => { const e = $('#' + id); if (e) e.textContent = ACH.length });
  const xp = $('#xp'); if (xp) xp.style.width = (n / ACH.length * 100) + '%';
};
window.openAch = () => {
  const got = unlocked();
  show(`<div class="dlg-h"><h3>${t('achievements')}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">${ACH.map(a => {
      const on = got.includes(a.id);
      return `<div class="plate tile" style="${on ? '' : 'opacity:.45;filter:grayscale(1)'}"><span class="ico-box" style="${on ? 'color:var(--gold)' : ''}">${ic(on ? a.i : 'lock')}</span><div><b>${esc(a.th)}</b><br><small class="muted">${esc(a.d)}</small></div></div>`;
    }).join('')}</div>`);
};

/* ---------- 2. Command palette (Ctrl/⌘+K) ---------- */
let cmdSel = 0, cmdItems = [];
function cmdList(q) {
  const base = [
    ...menu().map(m => ({ k: 'page', label: label(m), hint: '#' + m.id, run: () => (location.hash = '#' + m.id) })),
    { k: 'act', label: 'สลับธีม · Switch theme', hint: 'theme', run: () => { window.nextTheme(); unlock('theme') } },
    { k: 'act', label: mute ? 'เปิดเสียง · Sound on' : 'ปิดเสียง · Sound off', hint: 'sound', run: () => $('#mt').click() },
    { k: 'act', label: 'คัดลอกอีเมล · Copy email', hint: 'mail', run: () => window.copyText('luminaethercompany@gmail.com') },
    { k: 'act', label: 'แชร์เว็บไซต์ · Share', hint: 'share', run: () => shareSite() },
    { k: 'act', label: 'ความสำเร็จ · Achievements', hint: 'trophy', run: () => openAch() },
    { k: 'act', label: (window.SAFE ? 'ปิดโหมดปลอดภัย' : 'โหมดปลอดภัย (ลดเอฟเฟกต์กันเว็บล่ม)') + ' · Safe mode', hint: 'safe crash lite', run: () => toggleSafe() },
    { k: 'act', label: 'ลดแอนิเมชัน · Reduce motion', hint: 'toggle', run: () => toggleCalm() },
    ...(isStaff() ? [{ k: 'act', label: t('backstage'), hint: 'lock', run: () => window.backstage?.('tab-news') }] : S.me ? [] : [{ k: 'act', label: t('login'), hint: 'login', run: () => authDlg('login') }])
  ];
  const s = q.trim().toLowerCase();
  return s ? base.filter(x => (x.label + ' ' + x.hint).toLowerCase().includes(s)) : base;
}
function cmdRender() {
  const q = $('#cmdQ')?.value || '';
  cmdItems = cmdList(q); cmdSel = Math.min(cmdSel, Math.max(0, cmdItems.length - 1));
  $('#cmdL').innerHTML = cmdItems.map((x, i) => `<li role="option" aria-selected="${i === cmdSel}" data-i="${i}">${ic(x.k === 'page' ? 'home' : 'spark')}<span>${esc(x.label)}</span><small>${esc(x.hint)}</small></li>`).join('') || '<li>ไม่พบคำสั่ง</li>';
}
window.openCmd = () => {
  const d = $('#cmd');
  d.innerHTML = `<input id="cmdQ" placeholder="${esc(t('cmd_hint'))}" aria-label="search" autocomplete="off"><ul id="cmdL" role="listbox"></ul>`;
  cmdSel = 0; cmdRender(); if (!d.open) d.showModal(); unlock('cmd');
  setTimeout(() => $('#cmdQ').focus(), 30);
  $('#cmdQ').oninput = () => { cmdSel = 0; cmdRender() };
  $('#cmdQ').onkeydown = e => {
    if (e.key === 'ArrowDown') { cmdSel = (cmdSel + 1) % cmdItems.length; cmdRender(); e.preventDefault() }
    if (e.key === 'ArrowUp') { cmdSel = (cmdSel - 1 + cmdItems.length) % cmdItems.length; cmdRender(); e.preventDefault() }
    if (e.key === 'Enter' && cmdItems[cmdSel]) { d.close(); cmdItems[cmdSel].run() }
  };
  $('#cmdL').onclick = e => { const li = e.target.closest('li[data-i]'); if (li) { d.close(); cmdItems[+li.dataset.i].run() } };
};
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); window.openCmd() }
});

/* ---------- 3. Konami code + secret word → starfall ---------- */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kpos = 0, word = '';
addEventListener('keydown', e => {
  if (e.target.matches?.('input,textarea,select')) return;
  kpos = e.key === KONAMI[kpos] ? kpos + 1 : (e.key === KONAMI[0] ? 1 : 0);
  if (kpos === KONAMI.length) { kpos = 0; window.starfall(90); unlock('secret'); toast('✦ รหัสลับถูกปลดล็อก ✦') }
  if (/^[a-z]$/i.test(e.key)) { word = (word + e.key.toLowerCase()).slice(-7); if (word === 'lumina') { window.starfall(40); toast('LuminaEther ✦') } }
});

/* ---------- 4. Wish well: tap the cover → quote of the day + sparkle ---------- */
const QUOTES = [
  'การเดินทางไม่มีวันสิ้นสุด', 'ถ้าคุณไม่ยอมแพ้ เส้นทางจะยังเปิดอยู่',
  'เมื่อคุณลืมตาได้ เมื่อนั้นคุณจะพบความจริง', 'ทุกตอนคือก้าวหนึ่งของการเดินทาง',
  'The Journey Never Ends.', "If You Guys Don't Give Up"
];
const todayQuote = () => { const d = new Date(); const n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); return QUOTES[n % QUOTES.length] };
window.wishQuote = () => {
  const q = todayQuote();
  toast(`✦ ${q} ✦`); window.starfall(18); unlock('wish');
  const c = $('#cover'); if (c) { c.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
};

/* ---------- 5. Resume card: remembers the last page you were on (per viewer) ---------- */
function rememberPage(id) {
  const h = store.get('le_visited', []); if (!h.includes(id)) h.push(id);
  store.set('le_visited', h); store.set('le_last', id);
  if (h.length >= CORE.length) unlock('explore');
}
const resumeHtml = () => {
  const last = store.get('le_last', null); if (!last || last === 'home') return '';
  const m = menu().find(x => x.id === last); if (!m) return '';
  return `<a class="plate tile reveal snd" href="#${esc(last)}" style="margin:10px 0"><span class="ico-box">${ic('clock')}</span><div><small class="muted">กลับมาที่เดิม</small><br><b>${esc(label(m))}</b></div></a>`;
};

/* ---------- 6. Countdown to next chapter (hero.nextAt = ISO date, set in backstage ตั้งค่า > หน้าโหลด) ---------- */
function countdownHtml() {
  const at = Date.parse((window.heroCfg?.() || {}).nextAt || ''); if (!at) return '';
  return `<div class="plate reveal" style="display:flex;gap:14px;align-items:center;margin:14px 0"><span class="ico-box" style="color:var(--gold)">${ic('clock')}</span><div><small class="muted">ตอนต่อไปจะมาถึงใน</small><br><b id="cd" style="font-size:18px">-</b></div></div>`;
}
let cdTimer;
function tickCountdown() {
  const el = $('#cd'); if (!el) return;
  const at = Date.parse((window.heroCfg?.() || {}).nextAt || ''); const d = at - Date.now();
  if (d <= 0) { el.textContent = 'ถึงแล้ว!'; return }
  const days = Math.floor(d / 864e5), h = Math.floor(d / 36e5) % 24, m = Math.floor(d / 6e4) % 60, s = Math.floor(d / 1e3) % 60;
  el.textContent = `${days} วัน ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* ---------- 7. Ripple on every button ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.btn,.plate,.burger'); if (!b || RM) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span');
  const size = Math.max(r.width, r.height);
  s.style.cssText = `position:absolute;border-radius:50%;pointer-events:none;width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;background:rgba(200,225,255,.35);transform:scale(0);animation:rip .7s var(--ease) forwards`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(() => s.remove(), 750);
});
const ripStyle = document.createElement('style');
ripStyle.textContent = '@keyframes rip{to{transform:scale(2.4);opacity:0}}';
document.head.appendChild(ripStyle);

/* ---------- 8. Reduce-motion toggle (per viewer, overrides OS setting) ---------- */
function toggleCalm() {
  const on = !document.documentElement.classList.contains('calm');
  document.documentElement.classList.toggle('calm', on); store.set('le_calm', on);
  const s = document.createElement('style'); s.id = 'calmcss';
  if (on) { s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}.reveal{opacity:1!important;transform:none!important}'; document.head.appendChild(s) }
  else document.getElementById('calmcss')?.remove();
  toast(on ? 'ลดแอนิเมชันแล้ว' : 'เปิดแอนิเมชันแล้ว');
}
if (store.get('le_calm', false)) { document.documentElement.classList.add('calm'); const s = document.createElement('style'); s.id = 'calmcss'; s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}.reveal{opacity:1!important;transform:none!important}'; document.head.appendChild(s) }

/* ---------- 9. Share the site (Web Share API, fallback copy) ---------- */
window.shareSite = async () => {
  const data = { title: 'LuminaEther Official', text: 'การเดินทางไม่มีวันสิ้นสุด · The Journey Never Ends', url: location.href.split('#')[0] };
  try { if (navigator.share) await navigator.share(data); else await window.copyText(data.url) } catch (e) {}
};

/* ---------- 10. Theme cycler button in the top bar ---------- */
const themeBtnHook = () => {
  const tools = $('#top .tools'); if (!tools || $('#thm')) return;
  const b = document.createElement('button'); b.id = 'thm'; b.className = 'btn ico ghost snd'; b.setAttribute('aria-label', 'theme'); b.innerHTML = ic('palette');
  b.onclick = () => { window.nextTheme(); unlock('theme'); SFX.click() };
  tools.insertBefore(b, $('#mt'));
};

/* ---------- 11. Bottom-of-page detection + reading XP bar ---------- */
let atBottomDone = false;
addEventListener('scroll', () => {
  const h = document.documentElement, p = scrollY / Math.max(1, h.scrollHeight - innerHeight);
  const xp = $('#xp'); if (xp && route() !== 'home') xp.style.width = (p * 100) + '%';
  if (!atBottomDone && route() === 'home' && p > .97) { atBottomDone = true; unlock('bottom') }
}, { passive: true });

/* ---------- 12. Ambient quote + hashchange: remember page, unlock achievements ---------- */
let visitedFirst = false;
window.hashChanged = (id) => {
  rememberPage(id); SFX.page();
  if (!visitedFirst) { visitedFirst = true; unlock('first') }
  atBottomDone = false;
  const xp = $('#xp'); if (xp) xp.style.width = '0%';
};

/* ---------- 13. Book tap → reader achievement ---------- */
document.addEventListener('click', e => { if (e.target.closest?.('.book')) unlock('reader') });

/* ---------- 14. Cover tap → wish well; countdown ticker; hooks into render ---------- */
document.addEventListener('click', e => { if (e.target.closest?.('.b-photo')) window.wishQuote() });
setInterval(tickCountdown, 1000);
const _afterRender = window.afterRender;
window.afterRender = (id) => {
  _afterRender?.(id);
  if (id === 'home') {
    const hero = document.querySelector('.hero-txt');
    if (hero && !hero.querySelector('.qotd')) {
      hero.insertAdjacentHTML('beforeend', `<div class="qotd plate reveal" style="margin-top:22px;padding:14px 18px;max-width:520px"><small class="muted">คำคมประจำวัน · แตะรูปปกเพื่อรับพร</small><p style="font:500 17px/1.5 var(--f-serif);color:#cfe4ff;margin-top:4px">“${esc(todayQuote())}”</p></div>`);
    }
    const main = $('#view');
    if (!main.querySelector('.resume') && resumeHtml()) main.insertAdjacentHTML('afterbegin', `<div class="resume">${resumeHtml()}</div>`);
    if (!main.querySelector('#cd') && countdownHtml()) main.querySelector('.hero')?.insertAdjacentHTML('afterend', countdownHtml());
    tickCountdown();
  }
  themeBtnHook();
  window.refreshAch?.();
  window.reveal?.($('#view'));
};

/* ---------- boot-time hooks ---------- */
(function init() {
  themeBtnHook();
  window.refreshAch?.();
  if (route()) rememberPage(route());
  if (!visitedFirst) { visitedFirst = true; unlock('first') }
})();
