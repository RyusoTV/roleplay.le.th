/* ===== app.js · core: config, data, auth, shell, sound, icons ===== */
/* ===== CONFIG: paste your Supabase anon (public) key ===== */
const CFG = { URL: 'https://tdygzzlhhoutzxctbscf.supabase.co', KEY: 'sb_publishable_KijdNxL3RZ-gT5x-pLh2wQ_A05xVdVC' };
const sb = CFG.KEY.startsWith('PASTE') ? null : supabase.createClient(CFG.URL, CFG.KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 10 } } });

const $ = s => document.querySelector(s);
const v = id => ($('#' + id)?.value || '').trim();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = (k, x) => { try { return x === undefined ? localStorage.getItem(k) : localStorage.setItem(k, x) } catch (e) {} };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let lang = ls('le_lang') || 'th';
const S = { cfg: {}, prof: [], news: [], me: null, uid: null, online: 0 };
window.S = S;

/* ----- i18n: missing keys fall back to English, then Thai ----- */
const T = {
  th: { home: 'หน้าหลัก', info: 'ข้อมูล', works: 'โปรเจค', shop: 'สินค้า', social: 'โซเชียล', samphatsara: 'Samphatsara', account: 'บัญชี',
    en_home: 'Home', en_info: 'About', en_works: 'Projects', en_account: 'Account',
    login: 'เข้าสู่ระบบ', signup: 'สมัครสมาชิก', logout: 'ออกจากระบบ', enter: 'เข้าสู่เว็บไซต์', skip: 'ข้ามอินโทร',
    ld1: 'เชื่อมต่อเซิร์ฟเวอร์', ld2: 'โหลดการตั้งค่าเว็บไซต์', ld3: 'โหลดรายชื่อสมาชิก', ld4: 'โหลดข่าวสาร', ld5: 'พร้อมแล้ว',
    online: 'ออนไลน์', mem_l: 'สมาชิก', exec: 'ผู้บริหาร', staff: 'Staff Members', member: 'สมาชิก',
    news: 'ตอนล่าสุด', no_news: 'ยังไม่มีข่าวสาร', post: 'ประกาศข่าว', title: 'หัวข้อ', body: 'รายละเอียด', publish: 'เผยแพร่',
    fill: 'กรอกข้อมูลให้ครบและถูกต้อง', mismatch: 'รหัสผ่านไม่ตรงกัน', uname: 'ชื่อผู้ใช้', uname_taken: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว',
    email_used: 'อีเมลนี้สมัครแล้ว กรุณาเข้าสู่ระบบ', welcome: 'ยินดีต้อนรับ', check_mail: 'สมัครสำเร็จ กรุณายืนยันอีเมลแล้วเข้าสู่ระบบ',
    dname: 'ชื่อที่แสดง', email: 'อีเมล', pw: 'รหัสผ่าน', pw2: 'ยืนยันรหัสผ่าน', bio: 'แนะนำตัว', avatar: 'ลิงก์รูปโปรไฟล์',
    save: 'บันทึก', saved: 'บันทึกแล้ว', close: 'ปิด', no_backend: 'ยังไม่ได้ใส่ Supabase key ใน app.js',
    wait: 'ลองใหม่เร็วเกินไป รอสักครู่', stale: 'เชื่อมต่อไม่ได้ กำลังแสดงข้อมูลล่าสุดที่บันทึกไว้',
    glitch: 'เกิดข้อผิดพลาดชั่วคราว ระบบทำงานต่อได้', offline: 'ออฟไลน์ ข้อมูลจะอัปเดตเมื่อกลับมาออนไลน์',
    ban: 'แบน', unban: 'ปลดแบน', promote: 'ตั้งเป็น Staff', demote: 'ยกเลิก Staff', audit: 'บันทึกการแก้ไข',
    backstage: 'หลังบ้าน', edit_site: 'แก้ไขเว็บไซต์', shop_empty: 'ยังไม่มีสินค้า ทีมงานจะเพิ่มเร็วๆ นี้', soon: 'เร็วๆ นี้',
    hero_btn1: 'ดูข้อมูลของฉัน', hero_btn2: 'ติดต่อฉัน', journey: 'เส้นทาง', contact_t: 'ติดต่อ', follow: 'ติดตามผลงาน',
    close_t: 'ปิดเมนู', menu: 'เมนู', cmd_hint: 'พิมพ์เพื่อค้นหาหน้า หรือคำสั่ง...', chapter: 'ตอนที่' },
  en: { menu: 'Menu', home: 'Home', info: 'About', works: 'Projects', shop: 'Shop', social: 'Social', samphatsara: 'Samphatsara', account: 'Account', login: 'Log in', signup: 'Sign up', logout: 'Log out', enter: 'Enter the site', skip: 'Skip intro', dname: 'Display name', email: 'Email', pw: 'Password', pw2: 'Confirm password', save: 'Save', member: 'Member', staff: 'Staff Members', exec: 'Executive', news: 'Latest chapters', no_news: 'No news yet', online: 'online', mem_l: 'members', hero_btn1: 'View my info', hero_btn2: 'Contact me', cmd_hint: 'Type to find a page or command...', chapter: 'Chapter', journey: 'Journey', contact_t: 'Contact', follow: 'Follow the works', fill: 'Fill in every field correctly', no_backend: 'Add your Supabase key in app.js' }
};
window.T = T;
const t = k => T[lang]?.[k] ?? T.en[k] ?? T.th[k] ?? k;
window.t = t;

/* ----- sound: synthesized, no audio files ----- */
let AC, mute = ls('le_mute') === '1';
function tone(f, d = .12, ty = 'sine', vol = .05, s = 0, e = f) {
  if (mute) return;
  try { AC = AC || new (window.AudioContext || webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + s;
    o.type = ty; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(e, n + d);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + d) } catch (x) {}
}
const SFX = {
  hover: () => tone(1500, .04, 'sine', .012), click: () => tone(700, .08, 'triangle', .05, 0, 1100),
  open: () => { tone(260, .5, 'sawtooth', .02, 0, 1400); tone(880, .3, 'sine', .035, .2, 1760) },
  ok: () => [660, 880, 1320].forEach((f, i) => tone(f, .16, 'sine', .05, i * .08)),
  err: () => tone(220, .25, 'square', .03, 0, 110), page: () => tone(500, .18, 'sine', .035, 0, 1000),
  unlock: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', .05, i * .07))
};
window.SFX = SFX;

/* ----- line icons (stroke draws on hover) ----- */
const P = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', info: 'M4 4h16v16H4zM8 9h8M8 13h8M8 17h5',
  share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  project: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10', bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6', crown: 'M3 8l4 4 5-7 5 7 4-4-2 12H5z',
  plus: 'M12 5v14M5 12h14', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  star: 'M12 2c.6 5 2.4 8.4 10 10-7.6 1.6-9.4 5-10 10-.6-5-2.4-8.4-10-10 7.6-1.6 9.4-5 10-10z',
  play: 'M3 6h18v12H3zM10 9l5 3-5 3z', chat: 'M4 5h16v11H9l-5 4z', note: 'M9 18V5l11-2v13M6 21a3 3 0 100-6 3 3 0 000 6zM17 19a3 3 0 100-6 3 3 0 000 6z',
  cam: 'M3 8h4l2-3h6l2 3h4v12H3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  pad: 'M6 8h12a4 4 0 014 4v3a2 2 0 01-3 1.5L16 15H8l-3 1.5A2 2 0 012 15v-3a4 4 0 014-4zM8 11v2M7 12h2',
  book: 'M4 4.5A2.5 2.5 0 016.5 2H20v15H6.5A2.5 2.5 0 004 19.5zM4 19.5A2.5 2.5 0 006.5 22H20v-5',
  moon: 'M21 13a9 9 0 11-10-10 7 7 0 0010 10z', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6', globe: 'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2c3 3.5 3 16.5 0 20M12 2c-3 3.5-3 16.5 0 20',
  trophy: 'M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M9 17h6M12 14v3M8 21h8',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4', palette: 'M12 3a9 9 0 000 18c1.5 0 2-1 2-2s-.5-1.5 0-2.5 1.5-.5 3 0a4 4 0 004-4A9 9 0 0012 3zM7 11h.01M9 7h.01M14 7h.01',
  cmd: 'M9 6h6v12H9zM9 9H6a3 3 0 110 6h3M15 9h3a3 3 0 100 6h-3M9 6V3M15 6V3', clock: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v6l4 2',
  wand: 'M4 20L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M14 4l-4 16', target: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11h.01',
  heart: 'M12 21s-7-4.5-9.5-9A5 5 0 0112 6a5 5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z', flame: 'M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-2 4-2 4s-2-1-2-3c-2 2-4 5-4 9 0 4 3 7 5 7z'
};
window.P = P;
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="${P[n] || P.star}"/></svg>`;
window.ic = ic;

/* ----- hardening helpers (unchanged from the original) ----- */
const safeUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href.replace(/['"()\\\s]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')) : '' } catch (e) { return '' } };
const G = {}; const gate = (k, max = 5, ms = 60000) => { const n = Date.now(); G[k] = (G[k] || []).filter(x => n - x < ms); if (G[k].length >= max) return false; G[k].push(n); return true };
window.safeUrl = safeUrl; window.esc = esc; window.gate = gate; window.ls = ls; window.sleep = sleep; window.v = v; window.$ = $;

/* ----- data ----- */
async function _load(step) {
  if (!sb) return;
  const q = async (p, k) => { const r = await p; if (r.error) throw r.error; step && step(k); return r.data || [] };
  const [c, p, n] = await Promise.all([
    q(sb.from('site_config').select('*'), 2),
    q(sb.from('profiles').select('*').order('created_at'), 3),
    q(sb.from('news').select('*').order('created_at', { ascending: false }).limit(30), 4)
  ]);
  S.cfg = Object.fromEntries(c.map(r => [r.key, r.value])); S.prof = p; S.news = n;
  const { data } = await sb.auth.getSession(); S.uid = data.session?.user.id || null; S.me = p.find(x => x.id === S.uid) || null;
}
let lastLoad = 0, poll = 0, rt;
async function load(step) {
  if (!sb) return;
  for (let i = 0; i < 3; i++) {
    try { await Promise.race([_load(step), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 9000))]); lastLoad = Date.now(); ls('le_cache', JSON.stringify({ c: S.cfg, p: S.prof, n: S.news })); return }
    catch (e) { await sleep(500 * 2 ** i) }
  }
  try { const c = JSON.parse(ls('le_cache')); S.cfg = c.c; S.prof = c.p; S.news = c.n } catch (e) {}
  toast(t('stale'));
}
const refresh = () => { clearTimeout(rt); rt = setTimeout(async () => { await load(); render() }, 250) };
window.load = load; window.refresh = refresh;

/* ----- roles ----- */
const isCeo = () => S.me?.role === 'ceo', isStaff = () => ['ceo', 'staff'].includes(S.me?.role);
window.isCeo = isCeo; window.isStaff = isStaff;
const roleTxt = r => r === 'ceo' ? 'EXECUTIVE PRESIDENT' : r === 'staff' ? t('staff') : t('member');
const avatar = p => `<span class="av" style="${safeUrl(p.avatar_url) ? `background-image:url('${safeUrl(p.avatar_url)}')` : ''}">${safeUrl(p.avatar_url) ? '' : esc((p.display_name || '?')[0])}</span>`;
window.avatar = avatar; window.roleTxt = roleTxt;

/* ----- menu: 6 core windows (drawer) + custom windows from site_config ----- */
const CORE = [
  { id: 'home', i: 'home', en: 'Home', th: 'หน้าหลัก' },
  { id: 'info', i: 'info', en: 'About', th: 'ข้อมูล' },
  { id: 'works', i: 'book', en: 'Projects', th: 'โปรเจค' },
  { id: 'shop', i: 'bag', en: 'Shop', th: 'สินค้า' },
  { id: 'social', i: 'share', en: 'Social', th: 'โซเชียล' },
  { id: 'samphatsara', i: 'moon', en: 'Samphatsara', th: 'Samphatsara' },
  { id: 'nf', i: 'layers', en: 'NationsForum [RolePlay]', th: 'NationsForum [RolePlay]' },
  { id: 'account', i: 'user', en: 'Account', th: 'บัญชี' }
];
const isCore = id => CORE.some(m => m.id === id);
const customMenu = () => (Array.isArray(S.cfg.menu) ? S.cfg.menu : []).filter(m => m && m.id && !isCore(m.id));
const menu = () => [...CORE, ...customMenu()];
const label = m => isCore(m.id) ? (lang === 'en' ? m.en : m.th) : (lang === 'en' ? (m.en || m.th || m.id) : (m.th || m.en || m.id));
window.CORE = CORE; window.menu = menu; window.label = label; window.isCore = isCore;

/* ----- toast ----- */
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 2600) };
const fail = m => { const e = $('#err'); if (e) e.textContent = m; SFX.err() };
window.toast = toast; window.fail = fail;

/* ----- shell: top bar, drawer, dock, footer ----- */
const route = () => location.hash.slice(1) || 'home';
window.route = route;
function renderShell(activeId) {
  const cur = menu().find(x => x.id === activeId) || CORE[0];
  $('#top').innerHTML = `
    <a class="brand snd" href="#home" aria-label="LuminaEther"><img src="logo-dark.png" alt=""><span>LUMINAETHER</span></a>
    <div class="tools">
      <select id="lg" aria-label="language">${['th', 'en'].map(l => `<option value="${l}" ${l === lang ? 'selected' : ''}>${l.toUpperCase()}</option>`).join('')}</select>
      <button class="btn ico ghost snd" id="mt" aria-label="sound">${ic(mute ? 'mute' : 'sound')}</button>
      <button class="btn ico ghost snd" id="cmdBtn" aria-label="command palette">${ic('cmd')}</button>
      ${S.me ? `<button class="btn sm snd chip" id="acct" aria-label="${esc(S.me.display_name)}">${avatar(S.me)}<span class="nm">${esc(S.me.display_name)}</span></button>` : `<button class="btn sm pri snd" id="acct" aria-label="${esc(t('login'))}">${ic('user')}<span class="lbl">${t('login')}</span></button>`}
      <button class="burger" id="burger" aria-label="${esc(t('menu'))}" aria-expanded="false"><div><span></span><span></span><span></span></div></button>
    </div>`;
  $('#drawer').innerHTML = `<nav aria-label="main">${menu().map(m => window.drawerItem(m, cur)).join('')}</nav>
    <div class="extra">${S.me ? `${esc(S.me.display_name)} · ${roleTxt(S.me.role)}` : t('login')}</div>
    <div class="drawer-staff">${isStaff() ? `<button class="btn sm snd" data-act="back">${ic('gear')}${t('backstage')}</button><button class="btn sm pri snd" data-act="edit">${ic('palette')}${t('edit_site')}</button>` : ''}</div>`;
  $('#dock').innerHTML = `${isStaff() ? `<button class="btn sm snd" id="dBack">${ic('gear')}${t('backstage')}</button><button class="btn sm pri snd" id="dEdit">${ic('palette')}${t('edit_site')}</button>` : ''}`;
  $('#tabbar').innerHTML = [['home', 'home', t('home')], ['info', 'info', t('info')], ['works', 'book', t('works')], ['shop', 'bag', t('shop')]]
    .map(([id, i, l]) => `<button class="snd ${cur.id === id ? 'on' : ''}" data-tab="${id}" aria-label="${esc(l)}"${cur.id === id ? ' aria-current="page"' : ''}>${ic(i)}<span>${esc(l)}</span></button>`).join('')
    + `<button class="snd" data-act="menu" aria-label="${esc(t('menu'))}" aria-expanded="false">${ic('layers')}<span>${esc(t('menu'))}</span></button>`;
  $('#lg').onchange = e => { lang = e.target.value; ls('le_lang', lang); render() };
  $('#mt').onclick = () => { mute = !mute; ls('le_mute', mute ? '1' : '0'); $('#mt').innerHTML = ic(mute ? 'mute' : 'sound'); if (!mute) SFX.click() };
  $('#cmdBtn').onclick = () => window.openCmd?.();
  $('#acct').onclick = () => (S.me ? (location.hash = '#account') : authDlg('login'));
  $('#burger').onclick = () => toggleDrawer();
  if ($('#dBack')) $('#dBack').onclick = () => window.backstage?.('tab-news');
  if ($('#dEdit')) $('#dEdit').onclick = () => window.backstage?.('tab-settings');
  $('#ft').innerHTML = `<div class="foot">
      <div><div class="name">Howl K. Ren</div><p class="muted">${esc(t('follow'))} · LuminaEther Official</p></div>
      <div><h4>${esc(t('contact_t'))}</h4>
        <div>${t('email')}: <a href="mailto:luminaethercompany@gmail.com">luminaethercompany@gmail.com</a></div>
        <div>Discord: <a href="https://discord.gg/7tWSvdKcRp" target="_blank" rel="noopener">LuminaEther Official</a></div>
        <div>Facebook: <a href="https://www.facebook.com/share/1ELhH6bZ2u/" target="_blank" rel="noopener">Howl K. Ren</a></div></div>
      <div class="meta"><span>© LuminaEther Official</span><span>การเดินทางไม่มีวันสิ้นสุด · The Journey Never Ends</span></div></div>`;
  document.body.style.backgroundImage = safeUrl(S.cfg.bg) ? `url('${safeUrl(S.cfg.bg)}')` : 'none';
}
function toggleDrawer(force) {
  const d = $('#drawer'), open = force ?? !d.classList.contains('open');
  d.classList.toggle('open', open); $('#scrim').classList.toggle('on', open);
  $('#burger').classList.toggle('x', open); $('#burger').setAttribute('aria-expanded', String(open));
  if (open) SFX.open();
}
window.toggleDrawer = toggleDrawer;
$('#scrim').onclick = () => toggleDrawer(false);
$('#tabbar').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'menu') return toggleDrawer(true);
  if (b.dataset.tab) location.hash = '#' + b.dataset.tab;
};
$('#drawer').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.dataset.act === 'menu') return;
  toggleDrawer(false);
  if (b.dataset.act === 'edit') window.backstage?.('tab-settings');
  else if (isStaff()) window.backstage?.('tab-news');
});
addEventListener('keydown', e => { if (e.key === 'Escape') toggleDrawer(false) });

/* ----- render (views live in views.js) ----- */
let lastViewKey = '';
const NICE_ERR = [
  [/email not confirmed/i, 'ยังไม่ได้ยืนยันอีเมล กรุณากดลิงก์ในอีเมลที่ได้รับ'],
  [/invalid login credentials/i, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง (ถ้าเพิ่งสมัครและระบบเปิดยืนยันอีเมล ต้องกดลิงก์ในอีเมลก่อน)'],
  [/database error saving new user|unexpected_failure/i, 'ระบบสมัครสมาชิกยังไม่พร้อม (ฐานข้อมูลยังไม่ได้อัปเดต) กรุณาแจ้งทีมงานให้รัน supabase-ALL-IN-ONE.sql'],
  [/email rate limit|over_email_send_rate_limit/i, 'ระบบส่งอีเมลยืนยันเต็มชั่วคราว กรุณารอสักครู่แล้วลองใหม่ หรือแจ้งทีมงาน'],
  [/rate limit|too many|over_request_rate_limit|security purposes/i, 'ลองใหม่เร็วเกินไป รอสักครู่'],
  [/password.*(at least|short|weak|characters|easy)|weak_password/i, 'รหัสผ่านสั้นหรือง่ายเกินไป (ขั้นต่ำ 8 ตัวอักษร)'],
  [/signups? (not allowed|are disabled)|signup.*disabled/i, 'ขณะนี้ปิดรับสมัครสมาชิกชั่วคราว'],
  [/invalid.*email|unable to validate email/i, 'รูปแบบอีเมลไม่ถูกต้อง'],
  [/failed to fetch|networkerror|load failed|timeout/i, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'],
  [/user not found|no user/i, 'ไม่พบบัญชีนี้ กรุณาสมัครสมาชิกก่อน'],
  [/already registered|already exists|user_already_exists/i, 'อีเมลนี้สมัครแล้ว กรุณาเข้าสู่ระบบ']
];
const niceErr = m => NICE_ERR.find(([r]) => r.test(String(m)))?.[1] || m;
window.niceErr = niceErr;
let formDirty = false;
document.addEventListener('input', e => { if (e.target.closest?.('#view [data-keep]')) formDirty = true }, true);
document.addEventListener('change', e => { if (e.target.closest?.('#view [data-keep]')) formDirty = true }, true);
function render(anim) {
  const raw = route(), isProj = raw.startsWith('p/');
  let pid = ''; try { pid = decodeURIComponent(raw.slice(2)) } catch (e) { pid = '' }
  const id = isProj ? 'works' : raw.split('/')[0], m = menu().find(x => x.id === id) || CORE[0];
  renderShell(m.id);
  const el = $('#view');
  let html; try { html = isProj ? window.VIEWS.project(pid) : (window.VIEWS?.[m.id] || (() => `<h2 class="sec">${esc(label(m))}</h2><div class="plate"><p style="white-space:pre-wrap">${esc(m.body || '')}</p></div>`))(); } catch (err) { console.error(err); html = `<div class="plate"><h3>หน้านี้แสดงผลไม่สำเร็จ</h3><p class="muted">เกิดข้อผิดพลาดชั่วคราว ลองโหลดใหม่ หรือเปิดโหมดปลอดภัย</p><br><button class="btn pri" onclick="location.reload()">โหลดใหม่</button> <button class="btn" onclick="toggleSafe()">โหมดปลอดภัย</button></div>` }
  // data refreshes re-render often; only rebuild the page when its content actually changed (keeps the badge state stable)
  const key = raw + '|' + html;
  if (anim) formDirty = false;
  /* never rebuild a page while someone is filling in a form on it (realtime updates from other players used to wipe the text and the chosen photo) */
  if (!anim && formDirty && el.querySelector('[data-keep]')) { toggleDrawer(false); return }
  if (anim || key !== lastViewKey) {
    el.innerHTML = html; lastViewKey = key;
    if (anim) { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); SFX.page() }
    window.reveal?.(el); window.countUp?.(el); window.afterRender?.(m.id);
  }
  toggleDrawer(false);
}
window.render = render;

/* ----- dialogs ----- */
const dlg = $('#dlg');
const show = h => { dlg.onkeydown = null; dlg.innerHTML = h + `<p class="err" id="err"></p>`; if (!dlg.open) dlg.showModal(); SFX.open() };
window.show = show; window.dlg = dlg;
const field = (id, l, ty = 'text', val = '') => `<label for="${id}">${l}</label><input id="${id}" type="${ty}" value="${esc(val)}">`;
window.field = field;
function authDlg(mode) {
  show(`<div class="dlg-h"><h3>${t(mode)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
    <div class="tabs"><button class="btn sm ${mode == 'login' ? 'pri' : ''}" onclick="authDlg('login')">${t('login')}</button><button class="btn sm ${mode == 'signup' ? 'pri' : ''}" onclick="authDlg('signup')">${t('signup')}</button></div>
    ${mode == 'signup' ? `<input id="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">` + field('dn', t('dname')) + field('un', t('uname')) + `<small class="muted">ใส่ชื่ออะไรก็ได้ · ว่างชื่อผู้ใช้ = ใช้ชื่อที่แสดง · อีเมลหนึ่งอันสมัครได้ครั้งเดียว</small>` : ''}
    ${field('e', t('email'), 'email')}${field('p', t('pw'), 'password')}${mode == 'signup' ? field('pc', t('pw2'), 'password')  : ''}
    <button class="btn pri" id="go" onclick="${mode}()">${t(mode)}</button>`);
  const em = $('#e'); if (em) { em.autocomplete = 'email'; em.inputMode = 'email' }
  const pw = $('#p'); if (pw) pw.autocomplete = mode == 'login' ? 'current-password' : 'new-password';
  dlg.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); window[mode]() } };
}
window.authDlg = authDlg;
/* if the account signed in but has no profile row, create a plain member profile (server RPC first, direct insert as fallback; role is never set from the client) */
let ensuring = null;
function ensureProfile() {
  if (ensuring) return ensuring;
  ensuring = (async () => {
    try {
      if (!sb) return;
      const { data } = await sb.auth.getUser(); const u = data?.user; if (!u) return;
      if (S.prof?.some(p => p.id === u.id)) return;
      let ok = false;
      try { const r = await sb.rpc('ensure_my_profile'); ok = !r.error && !!r.data } catch (e) {}
      if (!ok) {
        const meta = u.user_metadata || {};
        const base = String(meta.username || (u.email || '').split('@')[0] || '').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 20);
        const names = [base.length >= 3 ? base : null, 'user' + u.id.replace(/-/g, '').slice(0, 8)].filter(Boolean);
        for (const username of names) {
          const { error } = await sb.from('profiles').insert({ id: u.id, username, display_name: String(meta.display_name || username).slice(0, 40), role: 'member' });
          if (!error) break;
          if (!/duplicate|unique|exists/i.test(error.message)) { toast(niceErr(error.message)); break }
        }
      }
      await load();
    } finally { ensuring = null }
  })();
  return ensuring;
}
window.ensureProfile = ensureProfile;

/* run an auth action with the button locked (no double clicks) and every error shown in Thai */
async function withBusy(fn) {
  const b = $('#go'); if (b) { b.disabled = true; b.dataset.l = b.textContent; b.textContent = '...' }
  try { return await fn() } catch (e) { fail(niceErr(e?.message || e)) }
  finally { const c = $('#go'); if (c) { c.disabled = false; if (c.dataset.l) c.textContent = c.dataset.l } }
}
function mailDlg(email) {
  show(`<div class="dlg-h"><h3>ตรวจอีเมลของคุณ</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
    <p>เราส่งลิงก์ยืนยันไปที่ <b>${esc(email)}</b> แล้ว กดลิงก์ในอีเมล (ดูในกล่องสแปมด้วย) จากนั้นกลับมาเข้าสู่ระบบ</p><br>
    <button class="btn" id="go" data-e="${esc(email)}" onclick="resendMail(this.dataset.e)">ส่งอีเมลอีกครั้ง</button> <button class="btn pri" onclick="authDlg('login')">${t('login')}</button>`);
}
async function resendMail(email) {
  if (!gate('resend', 3, 120000)) return fail(t('wait'));
  return withBusy(async () => { const { error } = await sb.auth.resend({ type: 'signup', email }); if (error) return fail(niceErr(error.message)); toast('ส่งอีเมลยืนยันอีกครั้งแล้ว') });
}

async function login() {
  if (!sb) return fail(t('no_backend'));
  const em = v('e').toLowerCase(), pw = $('#p')?.value || '';
  if (!em || !pw) return fail(t('fill'));
  return withBusy(async () => {
    const { error } = await sb.auth.signInWithPassword({ email: em, password: pw });
    if (error) { if (/not confirmed/i.test(error.message)) return mailDlg(em); return fail(niceErr(error.message)) }
    dlg.close(); await load(); if (!S.me) await ensureProfile(); render(); SFX.ok();
    if (S.me) toast(t('welcome')); else toast('เข้าสู่ระบบแล้ว แต่สร้างโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
  });
}
async function signup() {
  if (!sb) return fail(t('no_backend'));
  if ($('#hp')?.value) return;
  const dn = ($('#dn')?.value || '').trim(), un = ($('#un')?.value || '').trim() || dn, em = v('e').toLowerCase(), pw = $('#p')?.value || '';
  if (!dn || !em.includes('@') || !pw) return fail(t('fill'));
  if (pw !== $('#pc').value) return fail(t('mismatch'));
  return withBusy(async () => {
    const { data, error } = await sb.auth.signUp({ email: em, password: pw, options: { data: { username: un.slice(0, 100), display_name: dn.slice(0, 100) } } });
    if ((error && /regist|exist/i.test(error.message)) || (!error && data?.user && !data.user.identities?.length)) { authDlg('login'); const e = $('#e'); if (e) e.value = em; return fail(t('email_used')) }
    if (error) return fail(niceErr(error.message));
    let session = data.session;
    if (!session) { // some projects return no session even when confirmation is off: try to sign in right away
      const r = await sb.auth.signInWithPassword({ email: em, password: pw });
      session = r.data?.session;
      if (!session && r.error && !/invalid login|not confirmed/i.test(r.error.message)) return fail(niceErr(r.error.message));
    }
    if (!session) return mailDlg(em);
    dlg.close(); SFX.ok(); await ensureProfile(); await load(); render();
    toast(S.me ? t('welcome') : 'สมัครสำเร็จ แต่โหลดโปรไฟล์ไม่สำเร็จ กรุณาเข้าสู่ระบบอีกครั้ง');
  });
}
async function logout() { await sb.auth.signOut(); dlg.close(); await load(); render(); SFX.click() }
async function saveProf() {
  const { error } = await sb.from('profiles').update({ display_name: v('dn'), avatar_url: safeUrl(v('av')) || null, bio: v('bi') || null }).eq('id', S.uid);
  if (error) return fail(error.message);
  await load(); render(); dlg.close(); SFX.ok(); toast(t('saved'));
}
Object.assign(window, { login, signup, logout, saveProf, resendMail });
async function postNews() {
  if (!v('nt') || v('nt').length > 120 || v('nb').length > 2000) return fail(t('fill'));
  if (!gate('news')) return fail(t('wait'));
  const { error } = await sb.from('news').insert({ title: v('nt'), body: v('nb'), author: S.uid, author_name: S.me.display_name });
  if (error) return fail(error.message);
  dlg.close(); await load(); render(); SFX.ok(); window.starfall?.(24);
}
async function delNews(id) { const { error } = await sb.from('news').delete().eq('id', id); if (error) return fail(error.message); await load(); render() }
const cfgSet = async (k, val) => {
  const { error } = await sb.from('site_config').upsert({ key: k, value: val, updated_at: new Date().toISOString() });
  if (error) return fail(error.message);
  await load(); render(); SFX.ok(); toast(t('saved'));
};
Object.assign(window, { postNews, delNews, cfgSet });
async function setRole(id, role) { const { error } = await sb.from('profiles').update({ role }).eq('id', id); if (error) return fail(error.message); await load(); window.backstage?.('tab-people') }
async function ban(id, b) { const { error } = await sb.from('profiles').update({ banned: b }).eq('id', id); if (error) return fail(error.message); await load(); window.backstage?.('tab-people') }
Object.assign(window, { setRole, ban });

/* ----- live presence + realtime ----- */
function startRealtime() {
  if (!sb) return;
  sb.channel('db').on('postgres_changes', { event: '*', schema: 'public' }, refresh)
    .subscribe(x => { if (/ERROR|TIMED|CLOSED/.test(x) && !poll) poll = setInterval(refresh, 30000); if (x === 'SUBSCRIBED' && poll) { clearInterval(poll); poll = 0 } });
  const pr = sb.channel('presence', { config: { presence: { key: S.uid || crypto.randomUUID() } } });
  pr.on('presence', { event: 'sync' }, () => { S.online = Object.keys(pr.presenceState()).length; const e = $('#live'); if (e) e.textContent = `${Math.max(S.online, 1)} ${t('online')}` })
    .subscribe(s => { if (s === 'SUBSCRIBED') pr.track({ t: Date.now() }) });
}

/* ----- boot: intro -> loader -> site ----- */
$('#wm').innerHTML = [...'LUMINAETHER'].map((c, i) => `<span style="animation-delay:${.5 + i * .07}s">${c}</span>`).join('') + '<small>OFFICIAL</small>';
$('#goBtn').innerHTML = ic('star') + t('enter'); $('#skipBtn').textContent = t('skip');
let started = 0;
async function boot(fast) {
  if (started++) return;
  SFX.open(); $('#iA').hidden = true; $('#iB').hidden = false;
  const set = (p, m) => { $('#bar').style.width = p + '%'; $('#pct').textContent = p; if (m) $('#msg').textContent = t(m) };
  set(10, 'ld1'); await load(k => set(10 + k * 22, 'ld' + k));
  if (!fast) { for (const [p, m] of [[82, 'ld4'], [100, 'ld5']]) { await sleep(500); set(p, m) } await sleep(400) }
  SFX.ok(); render(true);
  $('#intro').classList.add('out'); setTimeout(() => $('#intro').remove(), 1000);
  if (!sb) { toast(t('no_backend')); return }
  startRealtime();
}
$('#goBtn').onclick = () => boot(false); $('#skipBtn').onclick = () => boot(true);
addEventListener('hashchange', () => { render(true); window.hashChanged?.(route()) });
addEventListener('error', () => toast(t('glitch')));
addEventListener('unhandledrejection', e => { e.preventDefault(); toast(t('glitch')) });
const net = () => { const e = $('#net'); e.hidden = navigator.onLine; e.textContent = t('offline'); if (navigator.onLine && started) refresh() };
addEventListener('online', net); addEventListener('offline', net);
document.addEventListener('visibilitychange', () => { if (!document.hidden && started && Date.now() - lastLoad > 20000) refresh() });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('click', e => { if (e.target.closest('.snd')) SFX.click() });
let lastH; document.addEventListener('pointerover', e => { const s = e.target.closest('.snd'); if (s && s !== lastH) { lastH = s; SFX.hover() } });

/* keep the header, drawer and account page in sync with the session (fixes "logged in but account not shown") */
if (sb) sb.auth.onAuthStateChange(async (ev) => {
  if (!started || !['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(ev)) return;
  await load(); if (ev === 'SIGNED_IN' && !S.me) await ensureProfile(); render();
});
