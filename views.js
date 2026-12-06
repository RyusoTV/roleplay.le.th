/* ===== views.js · pages + backstage (หลังบ้าน) ===== */
const DEF = {
  hero: { name: 'Howl K. Ren', title: ['การเดินทางไม่มีวัน', 'สิ้นสุด หากพวกคุณ', 'ไม่ยอมแพ้'], subs: ['The Journey Never Ends.', "If You Guys Don't Give Up"], cover: '', coverTitle: 'ความจริง\nคืออะไร', coverTag: 'เมื่อคุณลืมตาได้ เมื่อนั้นคุณจะพบความจริง' },
  works: [
    { title: 'ความจริงคืออะไร', tag: 'Novel · Ongoing', progress: 60, body: 'นิยายเรื่องหลักของ Howl K. Ren', link: '' },
    { title: 'Samphatsara', tag: 'Minecraft Bedrock', progress: 70, body: 'โปรเจคแอดออนและเซิร์ฟเวอร์ Minecraft Bedrock', link: '' },
    { title: 'NATIONSFORUM', tag: 'Coming soon', progress: 15, body: 'เร็วๆ นี้', link: '' }
  ],
  hobbies: [
    { name: 'อ่านนิยาย', icon: 'book', desc: 'ชอบอ่านแนวลึกลับและปรัชญา' },
    { name: 'เขียนเรื่อง', icon: 'note', desc: 'ร่างโครงเรื่องและตัวละคร' },
    { name: 'เกมและ Minecraft', icon: 'pad', desc: 'สร้างโลกและแอดออน' },
    { name: 'ดนตรี', icon: 'play', desc: 'ฟังเพลงประกอบตอนดึก' },
    { name: 'ถ่ายภาพ', icon: 'cam', desc: 'จับแสงและท้องฟ้า' },
    { name: 'ดูดาว', icon: 'moon', desc: 'เฝ้ามองดาวทุกคืน' }
  ],
  links: [
    { name: 'YouTube', icon: 'play', url: 'https://youtube.com/@luminaetherofficial' },
    { name: 'Facebook', icon: 'chat', url: 'https://www.facebook.com/share/1ELhH6bZ2u/' },
    { name: 'TikTok', icon: 'note', url: 'https://www.tiktok.com/@luminaether.offic' },
    { name: 'LINE', icon: 'chat', url: 'https://lin.ee/Pqo4ovr' },
    { name: 'Discord', icon: 'pad', url: 'https://discord.gg/7tWSvdKcRp' },
    { name: 'Instagram', icon: 'cam', url: 'https://www.instagram.com/luminaethercompany' }
  ],
  skills: [
    { name: 'การเขียนเรื่อง', level: 80 }, { name: 'การออกแบบ', level: 65 }, { name: 'Minecraft Dev', level: 75 }, { name: 'การจัดการชุมชน', level: 70 }
  ],
  journey: [
    { y: '01', th: 'จุดเริ่มต้น', en: 'The Beginning' }, { y: '02', th: 'ผลงานชุดแรก', en: 'First Works' },
    { y: '03', th: 'ชุมชน LuminaEther', en: 'Community' }, { y: '04', th: 'ตอนต่อไป', en: 'Next Chapter' }
  ]
};
window.DEF = DEF;
const cfgOr = (k) => (S.cfg[k] ?? DEF[k]);
const heroCfg = () => ({ ...DEF.hero, ...(S.cfg.hero || {}) });
window.heroCfg = heroCfg;
const arr = (k) => (Array.isArray(cfgOr(k)) ? cfgOr(k) : DEF[k]);
const icon = n => ic(P[n] ? n : 'star');
window.cfgOr = cfgOr; window.arr = arr;

function coverHtml() {
  const h = heroCfg(), url = safeUrl(h.cover);
  if (url) return `<img src="${url}" alt="${esc(h.coverTitle || '')}" loading="lazy">`;
  const [a, b] = String(h.coverTitle || '').split('\n');
  return `<div style="aspect-ratio:2/3;position:relative;padding:28px 26px;background:radial-gradient(ellipse at 70% 30%,rgba(255,255,255,.55),transparent 45%),linear-gradient(180deg,#0a0d18,#1a1f2e 60%,#05070f);color:#fff;overflow:hidden">
    <div style="font:700 15px/1.2 Cinzel,serif;letter-spacing:.1em;color:#7cc8ff">LuminaEther<br><small style="font:400 10px Prompt;letter-spacing:.2em;color:#9ab">OFFICIAL</small></div>
    <div style="position:absolute;left:26px;right:20px;top:42%;font:700 40px/1.15 Prompt,sans-serif;text-shadow:0 4px 24px #000">${esc(a || '')}<br>${esc(b || '')}</div>
    <div style="position:absolute;left:26px;bottom:26px;right:20px;border-left:2px solid #7cc8ff;padding-left:10px;font-size:12px;color:#cfe">${esc(h.coverTag || '')}</div>
    <div style="position:absolute;inset:0;background:linear-gradient(105deg,transparent 45%,rgba(255,255,255,.06) 50%,transparent 55%)"></div></div>`;
}

const VIEWS = {
  home() {
    const h = heroCfg();
    const lines = (h.title || DEF.hero.title).map(l => `<span class="ln">${esc(l)}</span>`).join('');
    const journeyPts = [[80, 190], [300, 110], [560, 190], [820, 70]];
    const ms = arr('journey').slice(0, 4);
    return `<section class="hero">
      <div class="hero-txt">
        <div class="hero-art">${window.lineArtHero()}</div>
        <h1>${lines}</h1>
        <p class="sub" id="typeSub">${esc((h.subs || DEF.hero.subs)[0])}</p>
        ${window.signature(h.name || 'Howl K. Ren')}
        <div class="cta">
          <a class="btn pri snd" href="#info">${ic('info')}${t('hero_btn1')}</a>
          <a class="btn snd" href="#contact">${ic('mail')}${t('hero_btn2')}</a>
        </div>
      </div>
      <div class="hero-badge">${window.badgeHTML()}</div>
      <div class="hero-foot">
        <span class="chip-stat"><i class="dot"></i><span id="live">${Math.max(S.online, 1)} ${t('online')}</span></span>
        <span class="chip-stat">${ic('user')}<b data-count="${S.prof.length}">0</b> ${t('mem_l')}</span>
        <span class="chip-stat">${ic('book')}<b data-count="${S.news.length}">0</b> ${t('chapter')}</span>
        <span class="chip-stat">${ic('trophy')}<b id="achCount">0</b>/<span id="achTotal">0</span></span>
      </div>
    </section>
    ${S.cfg.announce ? `<div class="ticker"><span>${esc(S.cfg.announce)}</span></div>` : ''}
    <h2 class="sec reveal"><span class="k">01</span>${t('news')}${isStaff() ? `<button class="btn sm pri snd" style="margin-left:auto" onclick="newsDlg()">${ic('plus')}${t('post')}</button>` : ''}</h2>
    ${S.news.length ? S.news.map((n, i) => `<div class="chapter reveal"><div class="no">${String(S.news.length - i).padStart(2, '0')}</div>
        <div class="plate"><div class="row"><div style="flex:1"><h3>${esc(n.title)}</h3><time>${esc(n.author_name || '')} · ${new Date(n.created_at).toLocaleString(lang)}</time></div>
        ${isCeo() ? `<button class="btn sm snd" onclick="delNews(${n.id})" aria-label="${t('del') || 'delete'}">${ic('trash')}</button>` : ''}</div>
        <p style="margin-top:8px">${esc(n.body)}</p></div></div>`).join('') : `<p class="muted">${t('no_news')}</p>`}
    <h2 class="sec reveal"><span class="k">02</span>${t('journey')}</h2>
    <div class="journey reveal"><svg viewBox="0 0 900 260" role="img" aria-label="${t('journey')}">
      <path class="path" d="M80 190 C 190 60, 210 110, 300 110 S 470 200, 560 190 S 740 60, 820 70"/>
      ${ms.map((m, i) => `<circle class="star" cx="${journeyPts[i][0]}" cy="${journeyPts[i][1]}" r="6"/>
        <text x="${journeyPts[i][0]}" y="${journeyPts[i][1] - 22}" text-anchor="middle" class="lbl-sm">${esc(m.y || '')}</text>
        <text x="${journeyPts[i][0]}" y="${journeyPts[i][1] + 30}" text-anchor="middle">${esc(lang === 'en' ? (m.en || m.th) : (m.th || m.en))}</text>`).join('')}
    </svg></div>`;
  },
  info() {
    const g = r => S.prof.filter(p => p.role === r);
    const sec = (h, a) => a.length ? `<h2 class="sec reveal">${h}</h2><div class="grid">${a.map(p => `<div class="plate row reveal member" data-uid="${p.id}">${avatar(p)}<div><b>${esc(p.display_name)}</b><br><span class="role ${p.role}">${roleTxt(p.role)}</span>${p.bio ? `<br><small class="muted">${esc(p.bio)}</small>` : ''}</div></div>`).join('')}</div>` : '';
    const skills = arr('skills').map(s => `<div class="kv"><span>${esc(s.name)}</span><span class="muted">${+s.level || 0}%</span></div>
      <div class="barw" style="width:100%;margin:0 0 14px;height:6px;background:var(--line);border-radius:6px;overflow:hidden"><b style="display:block;height:100%;width:0;background:linear-gradient(90deg,var(--accent2),var(--accent));border-radius:6px;transition:width 1.4s var(--ease)" data-w="${+s.level || 0}"></b></div>`).join('');
    return `<h2 class="sec reveal"><span class="k">About</span>${t('info')}</h2>
      <div class="plate reveal" style="margin-bottom:10px"><div class="row" style="align-items:flex-start"><div style="flex:1"><h3 style="font:600 20px var(--f-serif);color:#a9d4ff">${esc(heroCfg().name)}</h3><p class="muted">${esc((heroCfg().subs || [])[1] || '')}</p></div></div></div>
      <h2 class="sec reveal">${t('skills') || 'ทักษะ'}</h2><div class="plate reveal">${skills}</div>
      ${sec(t('exec'), g('ceo'))}${sec(t('staff'), g('staff'))}${sec(`${t('member')} (${g('member').length})`, g('member'))}
      ${!S.prof.length ? `<p class="muted">${t('no_news')}</p>` : ''}`;
  },
  works() {
    const books = arr('works').map((w, i) => `<div class="book reveal snd" data-i="${i}" role="button" tabindex="0" style="--p:${+w.progress || 0}%">
        <span class="spine"></span><span class="shine"></span><span class="tag2">${esc(w.tag || '')}</span>
        <span class="book-ico">${ic(['book', 'project', 'layers', 'code', 'globe'][i % 5])}</span>
        <span class="ttl">${esc(w.title)}</span><span class="prog"><b></b></span></div>`).join('');
    return `<h2 class="sec reveal"><span class="k">Works</span>${t('works')}</h2>
      <div class="shelf">${books}</div>
      <h2 class="sec reveal"><span class="k">Shop</span>${t('nav_shop') || 'สินค้า'}</h2>
      <div class="plate reveal"><p class="muted">${t('shop_empty')}</p></div>`;
  },
  hobbies() {
    return `<h2 class="sec reveal"><span class="k">Hobbies</span>${t('hobbies')}</h2>
      <div class="grid">${arr('hobbies').map(h => `<div class="plate tile reveal"><span class="ico-box">${icon(h.icon)}</span><div><b>${esc(h.name)}</b><br><small class="muted">${esc(h.desc || '')}</small></div></div>`).join('')}</div>
      <h2 class="sec reveal"><span class="k">Trophy</span>${t('achievements') || 'ความสำเร็จ'}</h2>
      <div class="plate reveal"><div class="row"><span class="ico-box" style="color:var(--gold)">${ic('trophy')}</span><div style="flex:1"><b>ปลดล็อก <span id="achCount2">0</span> / <span id="achTotal2">0</span></b><br><small class="muted">สำรวจเว็บไซต์เพื่อปลดล็อกความสำเร็จ</small></div><button class="btn sm pri snd" onclick="openAch()">${ic('trophy')}ดูทั้งหมด</button></div></div>`;
  },
  contact() {
    return `<h2 class="sec reveal"><span class="k">Contact</span>${t('contact_t')}</h2>
      <div class="grid">
        <div class="plate tile reveal"><span class="ico-box">${ic('mail')}</span><div style="flex:1"><b>luminaethercompany@gmail.com</b><br><small class="muted">${t('email')}</small></div>
          <button class="btn sm snd" onclick="copyText('luminaethercompany@gmail.com')">คัดลอก</button></div>
      </div>
      <h2 class="sec reveal"><span class="k">Social</span>${t('follow')}</h2>
      <div class="grid">${arr('links').map(l => { const u = safeUrl(l.url); return u ? `<a class="plate tile reveal snd" href="${u}" target="_blank" rel="noopener noreferrer"><span class="ico-box">${icon(l.icon)}</span><b>${esc(l.name)}</b></a>` : '' }).join('')}</div>`;
  },
  account() {
    if (!S.me) return `<h2 class="sec reveal"><span class="k">Account</span>${t('account')}</h2>
      <div class="plate reveal" style="max-width:520px"><p class="muted" style="margin-bottom:16px">เข้าสู่ระบบเพื่อดูความคืบหน้าและรับความสำเร็จ</p>
      <div class="cta"><button class="btn pri snd" onclick="authDlg('login')">${ic('user')}${t('login')}</button><button class="btn snd" onclick="authDlg('signup')">${t('signup')}</button></div></div>`;
    const m = S.me;
    return `<h2 class="sec reveal"><span class="k">Account</span>${t('account')}</h2>
      <div class="plate reveal" style="max-width:560px"><div class="row">${avatar(m)}<div><b>${esc(m.display_name)}</b><br><span class="role ${m.role}">${roleTxt(m.role)}</span></div></div><br>
      ${field('dn', t('dname'), 'text', m.display_name)}${field('av', t('avatar'), 'url', m.avatar_url || '')}
      <label for="bi">${t('bio')}</label><textarea id="bi" rows="3">${esc(m.bio || '')}</textarea>
      <div class="cta"><button class="btn pri snd" onclick="saveProf()">${t('save')}</button><button class="btn snd" onclick="logout()">${ic('lock')}${t('logout')}</button></div>
      <p class="err" id="err"></p></div>`;
  }
};
window.VIEWS = VIEWS;

window.afterRender = (id) => {
  const h = heroCfg();
  if (id === 'home') {
    window.typewrite($('#typeSub'), h.subs || DEF.hero.subs, 50);
  }
  if (id === 'home') window.initBadge?.();
  if (id === 'info') requestAnimationFrame(() => document.querySelectorAll('[data-w]').forEach(b => b.style.width = b.dataset.w + '%'));
  if (id === 'works') document.querySelectorAll('.book').forEach(b => {
    const open = () => openWork(+b.dataset.i);
    b.onclick = open; b.onkeydown = e => { if (e.key === 'Enter') open() };
  });
  if (id === 'home' || id === 'hobbies') window.refreshAch?.();
};
function openWork(i) {
  const w = arr('works')[i]; if (!w) return;
  const link = safeUrl(w.link);
  SFX.open();
  show(`<div class="dlg-h"><h3>${esc(w.title)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
    <span class="role">${esc(w.tag || '')}</span>
    <p style="margin:12px 0;white-space:pre-wrap">${esc(w.body || '')}</p>
    <div class="kv"><span>ความคืบหน้า</span><span>${+w.progress || 0}%</span></div>
    ${link ? `<a class="btn pri snd" href="${link}" target="_blank" rel="noopener noreferrer">${ic('globe')}เปิดลิงก์</a>` : ''}`);
}
window.openWork = openWork;

window.copyText = async (s) => { try { await navigator.clipboard.writeText(s); toast('คัดลอกแล้ว') } catch (e) { toast(s) } };
window.newsDlg = () => show(field('nt', t('title')) + `<label for="nb">${t('body')}</label><textarea id="nb" rows="5"></textarea><button class="btn pri snd" onclick="postNews()">${t('publish')}</button>`);

/* ===== backstage: หลังบ้าน ===== */
const BS_TABS = [
  ['tab-hobby', 'งานอดิเรก', 'hobbies', true], ['tab-works', 'ผลงาน', 'works', true], ['tab-newpage', 'หน้าใหม่', null, true],
  ['tab-skills', 'ทักษะ', 'skills', true], ['tab-links', 'ลิงก์ (หน้าโซเชียล)', 'links', true], ['tab-contact', 'ช่องทางติดต่อ', 'contacts', true],
  ['tab-hero', 'หน้าโหลด / หน้าแรก', 'hero', true], ['tab-news', 'ข้อความทั้งหมด', null, false], ['tab-people', 'สมาชิก', null, false], ['tab-settings', 'ตั้งค่า', null, false]
];
const TAB_TPL = {
  hobbies: '[{"name":"ชื่องานอดิเรก","icon":"book","desc":"คำอธิบายสั้นๆ"}]',
  works: '[{"title":"ชื่อผลงาน","tag":"หมวด","progress":50,"body":"รายละเอียด","link":"https://..."}]',
  skills: '[{"name":"ชื่อทักษะ","level":70}]',
  links: '[{"name":"YouTube","icon":"play","url":"https://..."}]',
  contacts: '[{"name":"Email","value":"mail@example.com"}]'
};
const ICON_NAMES = Object.keys(P).join(', ');
window.backstage = (tab = 'tab-news') => {
  if (!isStaff()) return authDlg('login');
  const avail = BS_TABS.filter(x => x[3] || isCeo());
  const cur = avail.find(x => x[0] === tab) || avail[0];
  const tabs = avail.map(x => `<button class="btn sm snd ${x[0] === cur[0] ? 'pri' : ''}" aria-selected="${x[0] === cur[0]}" onclick="backstage('${x[0]}')">${esc(x[1])}</button>`).join('');
  show(`<div class="dlg-h"><h3>${t('backstage')}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
    <div class="tabs">${tabs}</div><div class="panel" id="bsBody">${bsBody(cur[0], cur[2])}</div>
    <div class="foot-dlg"><span>แก้ไขแล้วเห็นผลทันที แต่ยังไม่บันทึกจนกว่าจะกดปุ่ม</span></div>`);
  if (cur[0] === 'tab-news') setTimeout(() => window.bsAuditLoad?.(), 0);
};
function jsonBox(key, label, tpl) {
  const cur = S.cfg[key] ?? DEF[key] ?? [];
  return `<label for="ta-${key}">${label} (JSON)</label>
    <textarea id="ta-${key}" rows="10" style="font-family:ui-monospace,monospace;font-size:12px">${esc(JSON.stringify(cur, null, 2))}</textarea>
    <p class="muted" style="font-size:12px">ไอคอนที่ใช้ได้: ${esc(ICON_NAMES)}</p>
    <div class="cta"><button class="btn sm pri snd" onclick="saveJson('${key}')">${t('save')}</button><button class="btn sm snd" onclick="resetJson('${key}')">คืนค่าเริ่มต้น</button></div>`;
}
function bsBody(tab, key) {
  if (key) return jsonBox(key);
  if (tab === 'tab-newpage') return `<div class="kv"><span>${t('menu_edit') || 'หน้าต่างเมนู'}</span><span></span></div>
    ${customMenu().map(m => `<div class="row" style="margin:6px 0"><span style="flex:1">${ic(m.i || 'star')} ${esc(label(m))}</span><button class="btn sm snd" onclick="menuDel('${esc(m.id)}')">${ic('trash')}</button></div>`).join('') || '<p class="muted">ยังไม่มีหน้าใหม่</p>'}
    <br>${field('wt', 'ชื่อหน้า (ไทย)')}${field('we', 'Page name (English)')}
    <label for="wb">${t('body')}</label><textarea id="wb" rows="3"></textarea>
    <button class="btn sm pri snd" onclick="menuAdd()">${ic('plus')}เพิ่มหน้า</button>`;
  if (tab === 'tab-news') return `${isStaff() ? `<div class="row" style="margin-bottom:12px"><button class="btn sm pri snd" onclick="newsDlg()">${ic('plus')}${t('post')}</button></div>` : ''}
    <div class="sbar"><div><b>${S.news.length}</b><span>ข้อความ</span></div><div><b>${S.prof.length}</b><span>สมาชิก</span></div><div><b id="aOn">-</b><span>ออนไลน์</span></div></div>
    ${S.news.map(n => `<div class="row" style="margin:8px 0;align-items:flex-start"><div style="flex:1"><b>${esc(n.title)}</b><br><time>${esc(n.author_name || '')} · ${new Date(n.created_at).toLocaleString(lang)}</time></div>${isCeo() ? `<button class="btn sm snd" onclick="delNews(${n.id})">${ic('trash')}</button>` : ''}</div>`).join('') || `<p class="muted">${t('no_news')}</p>`}`;
  if (tab === 'tab-people') return S.prof.filter(p => p.role !== 'ceo').map(p => `<div class="row" style="margin:6px 0">${avatar(p)}<span style="flex:1">${esc(p.display_name)} ${p.banned ? '<small class="muted">(แบน)</small>' : ''}</span>
      ${isCeo() ? `<button class="btn sm snd" onclick="setRole('${p.id}','${p.role === 'staff' ? 'member' : 'staff'}')">${p.role === 'staff' ? t('demote') : t('promote')}</button><button class="btn sm snd" onclick="ban('${p.id}',${!p.banned})">${p.banned ? t('unban') : t('ban')}</button>` : ''}</div>`).join('') || '<p class="muted">-</p>';
  if (tab === 'tab-settings') return `${field('an', 'ข้อความประกาศบนหน้าแรก', 'text', S.cfg.announce || '')}<button class="btn sm pri snd" onclick="cfgSet('announce',v('an'))">${t('save')}</button>
    ${field('bu', 'ลิงก์รูปพื้นหลัง', 'url', S.cfg.bg || '')}<button class="btn sm pri snd" onclick="cfgSet('bg',safeUrl(v('bu')))">${t('save')}</button>
    <h3 style="margin:18px 0 6px;font-size:16px">${t('audit')}</h3><div id="aud" style="font-size:12px;color:var(--mute)"></div>`;
  return '';
}
window.bsBody = bsBody;
function menuAdd() { if (!v('wt') && !v('we')) return fail(t('fill')); cfgSet('menu', [...customMenu(), { id: 'w' + Date.now().toString(36), i: 'star', th: v('wt'), en: v('we') || v('wt'), body: v('wb') }]).then(() => backstage('tab-newpage')) }
function menuDel(id) { cfgSet('menu', customMenu().filter(m => m.id !== id)).then(() => backstage('tab-newpage')) }
async function saveJson(key) {
  let val; try { val = JSON.parse($('#ta-' + key).value) } catch (e) { return fail('JSON ไม่ถูกต้อง') }
  if (JSON.stringify(val).length > 18000) return fail('ข้อมูลยาวเกินไป');
  if (key === 'hero' && (typeof val !== 'object' || Array.isArray(val))) return fail('ต้องเป็นวัตถุ {}');
  if (key !== 'hero' && !Array.isArray(val)) return fail('ต้องเป็นรายการ [ ]');
  if (key === 'links') val = val.map(l => ({ ...l, url: safeUrl(l.url) })).filter(l => l.url);
  if (key === 'works') val = val.map(w => ({ ...w, link: safeUrl(w.link) || '' }));
  const tab = BS_TABS.find(x => x[2] === key)?.[0] || 'tab-settings';
  await cfgSet(key, val); backstage(tab);
}
async function resetJson(key) { await cfgSet(key, DEF[key] ?? null); backstage() }
Object.assign(window, { menuAdd, menuDel, saveJson, resetJson, jsonBox });
