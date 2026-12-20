/* ===== sp.js v3.5 · Samphatsara sub-site: home · info (+season history) · characters · lottery · apply (4 steps) · account · back ===== */
(() => {
  const RM2 = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FORM = 'https://forms.gle/kNVQq5KTPpMBdqDF7', DISCORD = 'https://discord.gg/dAXJ7SY8eE';
  const COUNTRIES = ['LUMENVALE', 'AURORIS', 'VALMORA', 'DRAKOR', 'SEREI', 'NOCTERRA', 'FROSTHOLD'];
  const SP = window.SP = { posts: [], lot: [], apps: [], chars: [], ids: [], seasons: [], seen: 0, cf: '', q: '' };
  const parts = () => route().split('/'), sub = () => parts()[1] || 'home', step = () => parts()[2] || '';
  const PR = () => { const base = { server: 20, skill: 10, addon_shop: 10, addon_ai: 15 }, o = S.cfg.sp_pay?.prices; return o && o.v === 5 ? { ...base, ...o } : base };
  const ITEMS = [['server', 'ค่าเซิร์ฟ', ''], ['skill', 'ค่าสกิล', ''], ['addon_shop', 'ค่าแอดออนพลัง / อาวุธ (ของร้าน)', ''], ['addon_ai', 'ค่าแอดออนพลัง / อาวุธ (ใช้ AI ทำ)', '']];
  const ILABEL = Object.fromEntries([...ITEMS.map(([k, l]) => [k, l]), ['addon', 'ค่าแอดออน']]);
  const PZ = () => ({ unit: 'เหรียญ', p1: 1000000, p2: 500000, p3: 100000, f3: 20000, f2: 10000, l3: 20000, l2: 5000, ...(S.cfg.sp_prize || {}) });
  const fmt = n => Number(n || 0).toLocaleString('th-TH'), dt = s => new Date(s).toLocaleString('th-TH'), dd = s => s ? new Date(s).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';
  const season = () => SP.seasons.find(s => s.is_open) || null;
  const myApp = () => { const s = season(); return s ? SP.apps.find(a => a.uid === S.uid && a.season_id === s.id) || null : null };
  const myChars = () => SP.chars.filter(c => c.uid === S.uid);
  const myChar = () => myChars().find(c => !c.is_extra) || myChars()[0] || null;   /* the character made when applying */
  const charOf = uid => SP.chars.find(c => c.uid === uid && !c.is_extra) || SP.chars.find(c => c.uid === uid) || null;
  const routeId = () => +parts()[3] || 0;
  const canExtra = () => { const a = myApp(); return !!(S.me && a && ['pending', 'approved'].includes(a.status)) };
  const idOf = c => SP.ids.find(x => x.char_id === c?.id)?.id_no || '';
  const fmtId = n => n && n.length === 13 ? `${n[0]}-${n.slice(1, 5)}-${n.slice(5, 10)}-${n.slice(10, 12)}-${n[12]}` : (n || '-');
  const ST = { form: 'ส่งฟอร์มแล้ว · รอชำระเงิน', pending: 'รอทีมงานตรวจสอบ', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' };
  const CST = { pending: 'รออนุมัติ', approved: 'อนุมัติแล้ว', rejected: 'ไม่ผ่าน' };
  const needLogin = () => `<div class="plate"><p>ต้องเข้าสู่ระบบก่อนจึงจะใช้งานส่วนนี้ได้</p><br><button class="btn pri snd" onclick="authDlg('login')">${ic('user')}${t('login')}</button></div>`;
  const SERR = [[/apply first/i, 'ต้องสมัครซีซั่นนี้ให้เสร็จ (ส่งชำระเงินแล้ว) ก่อน จึงจะสร้างตัวละครเพิ่มได้'], [/too many characters/i, 'สร้างตัวละครได้ไม่เกิน 10 ตัว'], [/READ_FILE|could not be read|NotReadable|permission problems/i, 'อ่านไฟล์ภาพไม่ได้ (มือถือบล็อกการเข้าถึงไฟล์) กรุณากดเลือกภาพใหม่จากแกลเลอรีหรือโฟลเดอร์ Downloads อีกครั้ง ถ้ายังไม่ได้ให้แคปหน้าจอภาพนั้นแล้วเลือกภาพแคป'], [/database error saving new user/i, 'ระบบสมัครสมาชิกยังไม่พร้อม ทีมงานต้องรัน supabase-ALL-IN-ONE.sql'], [/season full/i, 'ซีซั่นนี้เต็มแล้ว (ครบจำนวนที่รับ) กรุณารอซีซั่นหน้า'], [/registration closed|season closed/i, 'ตอนนี้ยังไม่เปิดรับสมัคร'], [/create character first/i, 'ต้องสร้างตัวละครก่อนชำระเงิน'], [/slow down/i, 'ลองใหม่เร็วเกินไป รอสักครู่'], [/complete payment first/i, 'ต้องชำระเงินก่อน'], [/not allowed/i, 'ไม่ได้รับอนุญาต'], [/staff only/i, 'เฉพาะทีมงาน'], [/null value|not-null/i, 'ข้อมูลไม่ครบ กรุณาตรวจสอบทุกช่องแล้วลองใหม่'], [/duplicate key|sp_apply_uid_season/i, 'คุณสมัครซีซั่นนี้ไปแล้ว'], [/check constraint|sp_apply_total_chk|sp_char_chk/i, 'ข้อมูลบางช่องไม่อยู่ในช่วงที่ระบบรับได้ กรุณาตรวจสอบอีกครั้ง'], [/invalid input syntax/i, 'รูปแบบข้อมูลไม่ถูกต้อง (อายุ ส่วนสูง น้ำหนัก ต้องเป็นตัวเลข)'], [/row-level security/i, 'ไม่มีสิทธิ์ทำรายการนี้ (ถ้าเพิ่งอัปเดตระบบ ให้รัน supabase-v8-multi-char.sql)'], [/sp_characters|sp_seasons|schema cache|does not exist/i, 'ฐานข้อมูลยังไม่ได้อัปเดต กรุณารัน supabase-v5-samphatsara.sql']];
  const serr = m => SERR.find(([r]) => r.test(String(m)))?.[1] || (window.niceErr ? niceErr(m) : String(m));

  /* ---------- data: loaded together with the main site data ---------- */
  const _l = window.load;
  window.load = async function (s) { await _l(s); await loadSP() };
  async function loadSP() {
    if (!sb) return;
    const g = async q => { try { const r = await q; return r.error ? [] : r.data || [] } catch (e) { return [] } };
    [SP.posts, SP.lot, SP.apps, SP.seasons, SP.chars, SP.ids] = await Promise.all([
      g(sb.from('sp_posts').select('*').order('created_at', { ascending: false }).limit(30)),
      g(sb.from('sp_lottery').select('*').order('id', { ascending: false }).limit(20)),
      S.uid ? g(sb.from('sp_apply').select('*').order('id', { ascending: false }).limit(1000)) : [],
      g(sb.rpc('sp_season_stats')),
      g(sb.from('sp_characters').select('*').order('id', { ascending: true }).limit(1000)),
      S.uid ? g(sb.from('sp_card_ids').select('*').limit(1000)) : []
    ]);
  }

  const NAV = [['home', 'หน้าหลัก', 'home'], ['info', 'ข้อมูล', 'info'], ['chars', 'ตัวละคร', 'user'], ['lottery', 'ลอตเตอรี่', 'trophy'], ['apply', 'สมัคร', 'pad'], ['account', 'บัญชี', 'user'], ['back', 'กลับ', 'globe']];
  const shell = (s, body) => `<div class="sp"><header class="sp-top"><div class="sp-logo"><img src="sp-wordmark.webp" alt="SAMPHATSARA"></div><nav aria-label="Samphatsara">${NAV.map(([k, l, i]) => `<a class="snd ${k === s ? 'on' : ''}" href="${k === 'back' ? '#home' : '#samphatsara' + (k === 'home' ? '' : '/' + k)}">${ic(i)}<span>${l}</span></a>`).join('')}</nav></header>${body}</div>`;
  const seasonBar = () => {
    const s = season();
    if (!s) return `<div class="plate sp-season closed"><div class="row"><b>ยังไม่เปิดรับสมัคร</b></div><p class="muted">รอทีมงานเปิดรับซีซั่นถัดไป</p></div>`;
    const pct = Math.min(100, Math.round(s.taken / s.capacity * 100)), full = s.taken >= s.capacity;
    return `<div class="plate sp-season ${full ? 'full' : ''}"><div class="row"><b style="flex:1">${esc(s.name)} · เปิดรับสมัคร</b><span>${s.taken} / ${s.capacity} คน</span></div><div class="sp-bar"><i style="width:${pct}%"></i></div><p class="muted" style="font-size:13px;margin-top:6px">${full ? 'ครบจำนวนแล้ว ไม่สามารถสมัครเพิ่มได้ ต้องรอซีซั่นหน้า' : `รับเพียง ${s.capacity} คนต่อ 1 ซีซั่น · เหลืออีก ${s.capacity - s.taken} ที่`}</p></div>`;
  };

  /* ---------- ID card ---------- */
  const cardHTML = (c, no) => {
    const ok = c.status === 'approved', img = safeUrl(c.img);
    return `<div class="idc ${ok ? 'ok' : ''}" id="idc"><i class="idc-bg"></i><img class="idc-lotus" src="sp-lotus.webp" alt=""><i class="idc-shine"></i>
      <div class="idc-top"><img src="sp-wordmark.webp" alt="SAMPHATSARA"><span>บัตรประจำตัวประชาชน<small>CITIZEN IDENTITY CARD</small></span></div>
      <div class="idc-no"><small>เลขประจำตัว / ID No.</small>${esc(fmtId(no))}</div>
      <div class="idc-main"><div class="idc-ph" style="${img ? `background-image:url('${img}')` : ''}"></div>
        <dl><dt>ชื่อ - นามสกุล</dt><dd class="big">${esc(c.first_name)} ${esc(c.last_name)}</dd><dt>ชื่อเล่น</dt><dd>${esc(c.nickname)}</dd>
        <div class="g2"><div><dt>เพศ</dt><dd>${esc(c.gender || '-')}</dd></div><div><dt>วันเกิด</dt><dd>${esc(dd(c.birthday))}</dd></div><div><dt>เผ่าพันธุ์</dt><dd>${esc(c.race || '-')}</dd></div><div><dt>ประเทศ</dt><dd>${esc(c.country)}</dd></div></div></dl></div>
      <div class="idc-foot">${ok ? `<div class="idc-seal"><b>APPROVED</b></div><p>ได้รับการอนุมัติจากทีมงาน LuminaEther Official<small>${esc(dd(c.approved_at))}${c.approved_by ? ' · ' + esc(c.approved_by) : ''}</small></p>`
        : c.status === 'rejected' ? `<p class="no">ไม่ผ่านการอนุมัติจากทีมงาน LuminaEther Official<small>กรุณาแก้ไขตัวละครแล้วส่งตรวจอีกครั้ง</small></p>` : `<p class="wait">รอการอนุมัติจากทีมงาน LuminaEther Official</p>`}</div></div>`;
  };
  function tilt() {
    const el = $('#idc'); if (!el || RM2) return;
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg'); el.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg') });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg') });
  }
  window.spCard = id => {
    const c = SP.chars.find(x => x.id === id); if (!c) return;
    const no = idOf(c);
    show(`<div class="dlg-h"><h3>บัตรประจำตัวประชาชน</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>${no ? cardHTML(c, no) : '<p class="muted">ไม่พบรหัสบัตร (เฉพาะเจ้าของบัตรและทีมงานเท่านั้นที่เห็นรหัส)</p>'}${c.uid === S.uid ? '<p class="muted" style="font-size:12px;margin-top:10px">รหัสบัตรนี้มีเฉพาะคุณและทีมงานเท่านั้นที่เห็น ผู้เล่นคนอื่นมองไม่เห็น</p>' : ''}`);
    tilt();
  };
  const rows = c => [['ชื่อ - นามสกุล', `${c.first_name} ${c.last_name}`], ['ชื่อเล่น', c.nickname], ['เพศ', c.gender], ['อายุ', c.age != null ? c.age + ' ปี' : ''], ['วันเกิด', c.birthday ? dd(c.birthday) : ''], ['เผ่าพันธุ์', c.race], ['เกี่ยวกับเผ่าพันธุ์', raceDesc(c.race)], ['ประเทศ', c.country], ['ส่วนสูง / น้ำหนัก', (c.height_cm != null || c.weight_kg != null) ? `${c.height_cm ?? '-'} ซม. / ${c.weight_kg ?? '-'} กก.` : ''], ['บทบาท', c.role], ['อาชีพ', c.job], ['อาวุธ', c.weapon], ['พลัง', c.power]];
  window.spChar = id => {
    const c = SP.chars.find(x => x.id === id); if (!c) return; const img = safeUrl(c.img), own = c.uid === S.uid;
    show(`<div class="dlg-h"><h3>${esc(c.nickname)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
      <div class="chd"><div class="chd-ph" style="${img ? `background-image:url('${img}')` : ''}"></div><div class="chd-i"><span class="stat ${c.status}">${CST[c.status]}</span>
      ${rows(c).filter(r => r[1]).map(([k, x]) => `<div class="kv"><span>${k}</span><b>${esc(x)}</b></div>`).join('')}</div></div>
      ${c.history ? `<h4 style="margin:14px 0 6px;color:var(--accent)">ประวัติ</h4><p style="white-space:pre-wrap">${esc(c.history)}</p>` : ''}
      ${(own || isStaff()) && idOf(c) ? `<div class="kv"><span>รหัสบัตร</span><b class="mono">${esc(fmtId(idOf(c)))}</b></div>` : ''}
      <div class="cta" style="margin-top:14px">${(own || isStaff()) ? `<button class="btn pri snd" onclick="spCard(${c.id})">${ic('star')}ดูบัตรประชาชน</button>` : ''}${own ? `<a class="btn snd" href="#samphatsara/apply/char-edit/${c.id}" onclick="dlg.close()">แก้ไขตัวละคร</a>` : ''}
      ${isStaff() ? `<button class="btn sm snd" onclick="spCharStatus(${c.id},'approved')">อนุมัติ</button><button class="btn sm snd" onclick="spCharStatus(${c.id},'rejected')">ไม่ผ่าน</button>` : ''}</div>`);
  };
  window.spCharStatus = async (id, s) => { const { error } = await sb.from('sp_characters').update({ status: s }).eq('id', id); if (error) return toast(serr(error.message)); await load(); render(); window.spChar(id); SFX.ok() };

  /* ---------- views ---------- */
  const V = {
    home: () => `<h1 class="sp-h">ประกาศจากทีมงาน</h1>${isStaff() ? `<button class="btn sm pri snd" onclick="spPost()">${ic('plus')}ประกาศ</button><br><br>` : ''}
      ${SP.posts.map(p => `<div class="plate"><div class="row"><div style="flex:1"><h3>${esc(p.title)}</h3><time>${esc(p.author_name || '')} · ${dt(p.created_at)}</time></div>${isCeo() ? `<button class="btn sm snd" onclick="spDel(${p.id})" aria-label="delete">${ic('trash')}</button>` : ''}</div><p style="margin-top:8px;white-space:pre-wrap">${esc(p.body)}</p></div>`).join('') || '<p class="muted">ยังไม่มีประกาศ</p>'}`,
    info: () => `<h1 class="sp-h">ข้อมูล</h1>${arr('sp_info').map(x => `<div class="plate">${safeUrl(x.img) ? `<img src="${safeUrl(x.img)}" alt="" loading="lazy" style="width:100%;border-radius:12px;margin-bottom:10px">` : ''}<h3>${esc(x.title)}</h3><p style="white-space:pre-wrap">${esc(x.body)}</p></div>`).join('') || '<p class="muted">ทีมงานยังไม่ได้ใส่ข้อมูล</p>'}
      <h2 class="sp-h">บันทึกซีซั่น</h2>${SP.seasons.map(s => `<div class="plate"><div class="row"><b style="flex:1">${esc(s.name)}</b><span class="stat ${s.is_open ? 'approved' : 'form'}">${s.is_open ? 'กำลังเปิดรับ' : 'ปิดแล้ว'}</span></div>
        <small class="muted">${dd(s.opened_at)}${s.closed_at ? ' – ' + dd(s.closed_at) : ' – ปัจจุบัน'} · ผู้เล่นที่ผ่านการอนุมัติ ${s.approved} คน · ที่นั่ง ${s.taken}/${s.capacity}</small>
        <div class="cta" style="margin-top:8px"><button class="btn sm snd" onclick="spRoster(${s.id},'${esc(s.name).replace(/'/g, '')}')">ดูรายชื่อผู้เล่น</button>${isStaff() ? `<button class="btn sm snd" onclick="spEditSeason(${s.id})">แก้ไขชื่อ / จำนวนที่รับ</button>` : ''}</div></div>`).join('') || '<p class="muted">ยังไม่มีข้อมูลซีซั่น</p>'}`,
    chars: () => {
      const q = SP.q.trim().toLowerCase();
      const list = SP.chars.filter(c => (c.status !== 'rejected' || c.uid === S.uid || isStaff()) && (!SP.cf || c.country === SP.cf) && (!q || `${c.nickname} ${c.first_name} ${c.last_name} ${c.race || ''}`.toLowerCase().includes(q)));
      return `<h1 class="sp-h">ตัวละครผู้เล่น</h1>${canExtra() ? '<a class="btn sm pri snd" href="#samphatsara/apply/char-new" style="margin-bottom:10px">+ สร้างตัวละครเพิ่ม</a>' : ''}<div class="chf"><select onchange="SP.cf=this.value;render()" aria-label="ประเทศ"><option value="">ทุกประเทศ</option>${COUNTRIES.map(c => `<option ${SP.cf === c ? 'selected' : ''}>${c}</option>`).join('')}</select><input id="chq" placeholder="ค้นหาชื่อ / เผ่าพันธุ์" value="${esc(SP.q)}" oninput="spQ(this.value)"></div>
      <div class="chg">${list.map(c => `<button class="chc snd" onclick="spChar(${c.id})"><span class="chc-ph" style="${safeUrl(c.img) ? `background-image:url('${safeUrl(c.img)}')` : ''}"></span><b>${esc(c.nickname)}</b><small>${esc(c.first_name)} ${esc(c.last_name)}</small><em>${esc(c.country)}</em>${c.status !== 'approved' ? `<i class="stat ${c.status}">${CST[c.status]}</i>` : ''}</button>`).join('') || '<p class="muted">ยังไม่มีตัวละคร</p>'}</div>`;
    },
    lottery: () => {
      const d = SP.lot[0], z = PZ(), LR = [['รางวัลที่ 1', 'p1'], ['รางวัลที่ 2', 'p2'], ['รางวัลที่ 3', 'p3'], ['เลขหน้า 3 ตัว', 'f3'], ['เลขหน้า 2 ตัว', 'f2'], ['เลขท้าย 3 ตัว', 'l3'], ['เลขท้าย 2 ตัว', 'l2']];
      return `<h1 class="sp-h">ลอตเตอรี่</h1>${d ? `<div class="plate">${LR.map(([l, k]) => `<div class="lot-r"><span>${l}</span><b class="reel" data-n="${esc(d[k])}">${esc(d[k])}</b><em>${fmt(z[k])} ${esc(z.unit)}</em></div>`).join('')}<time>งวดที่ ${d.id} · ${dt(d.drawn_at)} · สุ่มโดยระบบ (เรียกโดย ${esc(d.name || '')})</time></div>` : '<p class="muted">ยังไม่มีการออกรางวัล</p>'}
        ${isStaff() ? `<button class="btn pri snd" onclick="spDraw()">${ic('wand')}สุ่มรางวัลงวดใหม่</button><br><br>` : ''}
        <div class="plate"><h3>ตรวจเลขของฉัน</h3><input id="ln" inputmode="numeric" maxlength="6" placeholder="เลข 6 หลัก" oninput="spCheck()"><div id="lres" class="muted"></div></div>
        ${SP.lot.length > 1 ? `<h3 style="margin:18px 0 8px">งวดก่อนหน้า</h3>${SP.lot.slice(1).map(x => `<div class="plate"><time>งวดที่ ${x.id} · ${dt(x.drawn_at)}</time><p>1: ${esc(x.p1)} · 2: ${esc(x.p2)} · 3: ${esc(x.p3)} · หน้า3: ${esc(x.f3)} · หน้า2: ${esc(x.f2)} · ท้าย3: ${esc(x.l3)} · ท้าย2: ${esc(x.l2)}</p></div>`).join('')}` : ''}`;
    },
    apply: () => {
      const head = `<h1 class="sp-h">สมัครเข้าโรล</h1>`;
      if (!S.me) return head + seasonBar() + needLogin();
      const s = season(), a = myApp(), ch = myChar(), full = s && s.taken >= s.capacity;
      if (!s && !a) return head + seasonBar() + staffPanel();
      if (full && !a) return head + seasonBar() + `<div class="plate"><h3>ซีซั่นนี้เต็มแล้ว</h3><p class="muted">รับสมัครครบ ${s.capacity} คนแล้ว ไม่สามารถเข้าเล่นได้ในซีซั่นนี้ กรุณารอซีซั่นหน้า ติดตามประกาศได้ที่หน้าหลัก</p>${ch ? '<br><button class="btn snd" onclick="spCard(' + ch.id + ')">ดูบัตรประชาชนของฉัน</button>' : ''}</div>` + staffPanel();
      const done = [!!a, !!ch, !!a && ['pending', 'approved'].includes(a.status), !!a?.joined];
      const open = n => n === 1 || (n === 2 && done[0]) || (n === 3 && done[0] && done[1]) || (n === 4 && done[2]);
      let key = { form: 1, char: 2, 'char-edit': 2, 'char-new': done[2] ? 2 : 0, pay: 3, join: 4 }[step()];
      let cur = key && open(key) ? key : (done.findIndex(x => !x) + 1 || 4);
      if (!key && done.every(Boolean)) cur = 4;
      const NM = ['สมัครปกติ', 'สร้างตัวละคร', 'ชำระเงิน', 'รับยศ'], RT = ['form', 'char', 'pay', 'join'];
      const bar = `<div class="steps4">${NM.map((n, i) => `<a class="snd ${cur === i + 1 ? 'on' : ''} ${done[i] ? 'done' : ''} ${open(i + 1) ? '' : 'lock'}" ${open(i + 1) ? `href="#samphatsara/apply/${RT[i]}"` : ''}><i>${done[i] ? '✓' : i + 1}</i><span>${n}</span></a>`).join('')}</div>`;
      return head + seasonBar() + bar + [stepForm, stepChar, stepPay, stepJoin][cur - 1](a, ch, done) + staffPanel();
    },
    account: () => !S.me ? `<h1 class="sp-h">บัญชี</h1>${needLogin()}` : `<h1 class="sp-h">บัญชี</h1>${window.profileForm(S.me)}${myChars().length ? `<h3 style="margin:18px 0 8px">ตัวละครของฉัน</h3>${myChars().map(c => `<div class="plate"><div class="row"><b style="flex:1">${esc(c.nickname)} · ${esc(c.country)}${c.is_extra ? ' <small class="muted">(เพิ่มเติม)</small>' : ''}</b><span class="stat ${c.status}">${CST[c.status]}</span></div><div class="cta" style="margin-top:8px"><button class="btn sm snd" onclick="spChar(${c.id})">ข้อมูลตัวละคร</button><button class="btn sm pri snd" onclick="spCard(${c.id})">บัตรประชาชน</button></div></div>`).join('')}${canExtra() ? '<a class="btn sm snd" href="#samphatsara/apply/char-new">+ สร้างตัวละครเพิ่ม</a>' : ''}` : ''}<h3 style="margin:18px 0 8px">ใบสมัครของฉัน</h3>${SP.apps.filter(a => a.uid === S.uid).map(a => `<div class="plate"><span class="stat ${a.status}">${ST[a.status] || a.status}</span> <small class="muted">${esc(SP.seasons.find(s => s.id === a.season_id)?.name || '')} · ${dt(a.created_at)} · ${fmt(a.total)} บาท</small></div>`).join('') || '<p class="muted">ยังไม่มีใบสมัคร</p>'}`
  };

  /* ---------- apply: step 1 · normal application ---------- */
  function stepForm(a) {
    return `<div class="plate"><h3>1) กรอกแบบฟอร์มสมัคร</h3><p class="muted">กรอกแบบฟอร์มให้ครบ แล้วแคปหน้าจอหลังส่งเป็นหลักฐาน</p><br><a class="btn pri snd" href="${FORM}" target="_blank" rel="noopener noreferrer">${ic('globe')}เปิดแบบฟอร์ม</a></div>
      ${a ? `<div class="plate"><span class="stat approved">ส่งหลักฐานแล้ว</span><p class="muted" style="margin:8px 0">คุณสมัครซีซั่นนี้แล้ว ไปขั้นตอนถัดไปได้เลย</p><a class="btn pri snd" href="#samphatsara/apply/char">ถัดไป · สร้างตัวละคร</a></div>`
        : `<div class="plate" data-keep><h3>2) ส่งรูปหลักฐาน</h3><input id="pf" type="file" accept="image/png,image/jpeg,image/webp" onchange="spPick(this)"><p class="muted" style="font-size:12px">PNG / JPG / WEBP ไม่เกิน 5 MB · ทีมงานเท่านั้นที่เห็นรูปนี้</p><button class="btn pri snd" id="b1" onclick="spSendForm()">ส่งหลักฐานและไปขั้นตอนสร้างตัวละคร</button><p class="err" id="err"></p></div>`}`;
  }

  /* ---------- apply: step 2 · character ---------- */
  function stepChar(a, mainCh, done) {
    const isNew = step() === 'char-new', eid = routeId();
    const ch = isNew ? null : (eid ? SP.chars.find(x => x.id === eid && x.uid === S.uid) || null : mainCh);
    const editing = isNew || step() === 'char-edit' || !mainCh;
    if (!editing) {
      const no = idOf(mainCh), extras = myChars().filter(x => x.id !== mainCh.id);
      return `<div class="plate"><div class="row"><h3 style="flex:1">ตัวละครของคุณ</h3><span class="stat ${mainCh.status}">${CST[mainCh.status]}</span></div>${no ? cardHTML(mainCh, no) : '<p class="muted">กำลังออกรหัสบัตร...</p>'}<p class="muted" style="font-size:12px;margin:10px 0">รหัสบัตรมีเฉพาะคุณและทีมงานเท่านั้นที่เห็น</p>
        <div class="cta"><a class="btn snd" href="#samphatsara/apply/char-edit">แก้ไขตัวละคร</a><a class="btn pri snd" href="#samphatsara/apply/pay">ถัดไป · ชำระเงิน</a></div></div>
        ${extras.length ? `<h3 style="margin:14px 0 8px">ตัวละครเพิ่มเติม</h3>${extras.map(c => `<div class="plate"><div class="row"><b style="flex:1">${esc(c.nickname)} · ${esc(c.country)}</b><span class="stat ${c.status}">${CST[c.status]}</span></div><div class="cta" style="margin-top:8px"><button class="btn sm snd" onclick="spChar(${c.id})">ข้อมูล</button><button class="btn sm pri snd" onclick="spCard(${c.id})">บัตร</button><a class="btn sm snd" href="#samphatsara/apply/char-edit/${c.id}">แก้ไข</a></div></div>`).join('')}` : ''}
        ${done && done[2] ? `<div class="plate"><h3>สร้างตัวละครเพิ่ม</h3><p class="muted" style="font-size:13px">ผู้เล่นที่สมัครซีซั่นนี้แล้วสร้างตัวละครเพิ่มได้ ตัวละครเพิ่มเติม <b>ไม่นับ</b>เป็นที่นั่งของซีซั่น (ที่นั่งนับเฉพาะคนที่สมัครและสร้างตัวละครตั้งแต่เริ่ม)</p><br><a class="btn pri snd" href="#samphatsara/apply/char-new">+ สร้างตัวละครเพิ่ม</a></div>` : ''}`;
    }
    const c = ch || {}, o = (k, d = '') => esc(c[k] ?? d), sel = (list, cur, ph) => `<option value="">${ph}</option>` + list.map(x => `<option ${cur === x ? 'selected' : ''}>${x}</option>`).join('');
    return `<div class="plate cf" data-keep><h3>${isNew ? 'สร้างตัวละครเพิ่ม' : ch ? 'แก้ไขตัวละคร' : '2) สร้างตัวละคร'}</h3>${isNew ? '<p class="muted" style="font-size:13px">ตัวละครเพิ่มเติมไม่นับเป็นที่นั่งของซีซั่น</p>' : ''}${ch && ch.status === 'approved' ? '<p class="muted" style="font-size:13px">หากแก้ไข ตัวละครจะกลับไปรอทีมงานอนุมัติใหม่</p>' : ''}
      <div class="cf-top"><div class="cf-ph" id="cfpv" style="${safeUrl(c.img) ? `background-image:url('${safeUrl(c.img)}')` : ''}"><span>${ic('plus')}ภาพตัวละคร</span></div><div class="cf-g">
        <div><label for="cf_first">ชื่อ</label><input id="cf_first" maxlength="40" value="${o('first_name')}"></div><div><label for="cf_last">นามสกุล</label><input id="cf_last" maxlength="40" value="${o('last_name')}"></div>
        <div><label for="cf_nick">ชื่อเล่น</label><input id="cf_nick" maxlength="30" value="${o('nickname')}"></div><div><label for="cf_gender">เพศ</label><select id="cf_gender">${sel(['ชาย', 'หญิง', 'อื่นๆ'], c.gender, 'เลือกเพศ')}</select></div>
        <div><label for="cf_age">อายุ (ปี)</label><input id="cf_age" inputmode="numeric" maxlength="5" value="${o('age')}"></div><div><label for="cf_bd">วันเกิด</label><input id="cf_bd" type="date" value="${o('birthday')}"></div></div></div>
      <input id="cf_img" type="file" accept="image/png,image/jpeg,image/webp" onchange="spPick(this)" style="margin-top:8px"><p class="muted" style="font-size:12px">ภาพตัวละคร PNG / JPG / WEBP ไม่เกิน 3 MB ${ch ? '(ไม่เลือกใหม่ = ใช้ภาพเดิม)' : ''}</p>
      <div class="cf-g" style="margin-top:10px"><div class="wide"><label for="cf_race">เผ่าพันธุ์</label><select id="cf_race" onchange="spRaceDesc()">${raceOpts(c.race)}</select><small class="muted" id="cf_racedesc">${esc(raceDesc(c.race))}</small></div><div><label for="cf_country">ประเทศ</label><select id="cf_country">${sel(COUNTRIES, c.country, 'เลือกประเทศ')}</select></div>
        <div><label for="cf_h">ส่วนสูง (ซม.)</label><input id="cf_h" inputmode="decimal" maxlength="7" value="${o('height_cm')}"></div><div><label for="cf_w">น้ำหนัก (กก.)</label><input id="cf_w" inputmode="decimal" maxlength="7" value="${o('weight_kg')}"></div>
        <div><label for="cf_role">บทบาท</label><input id="cf_role" maxlength="80" value="${o('role')}"></div><div><label for="cf_job">อาชีพ</label><input id="cf_job" maxlength="80" value="${o('job')}"></div>
        <div><label for="cf_weapon">อาวุธ</label><input id="cf_weapon" maxlength="120" value="${o('weapon')}"></div><div><label for="cf_power">พลัง</label><input id="cf_power" maxlength="300" value="${o('power')}"></div></div>
      <label for="cf_hist">ประวัติ</label><textarea id="cf_hist" rows="6" maxlength="2500">${o('history')}</textarea>
      <p class="muted" style="font-size:12px">เมื่อบันทึกเสร็จ ระบบจะสุ่มรหัสบัตรประชาชนให้อัตโนมัติ</p>
      <div class="cta"><button class="btn pri snd" id="b2" onclick="spSaveChar()">${ch ? 'บันทึกการแก้ไข' : 'สร้างตัวละคร'}</button>${mainCh ? '<a class="btn snd" href="#samphatsara/apply/char">ยกเลิก</a>' : ''}${ch?.is_extra ? `<button class="btn snd" onclick="spDelChar(${ch.id})">ลบตัวละครนี้</button>` : ''}</div><p class="err" id="err"></p></div>`;
  }

  /* ---------- apply: step 3 · payment ---------- */
  function stepPay(a) {
    const pr = PR();
    if (['pending', 'approved'].includes(a.status)) {
      return `<div class="plate"><div class="row"><h3 style="flex:1">ชำระเงิน</h3><span class="stat ${a.status}">${ST[a.status]}</span></div>${Object.keys(a.items || {}).map(k => `<div class="it"><span>${esc(ILABEL[k] || k)}</span><b>${fmt(pr[k])} บาท</b></div>`).join('')}<div class="it"><span>รวมทั้งหมด</span><b>${fmt(a.total)} บาท</b></div><p class="muted" style="margin:8px 0">ช่องทาง: ${a.method === 'truemoney' ? 'TrueMoney' : 'พร้อมเพย์'}</p><a class="btn pri snd" href="#samphatsara/apply/join">ถัดไป · รับยศ</a></div>`;
    }
    const m = a.method || 'promptpay';
    return `<div class="plate" data-keep><h3>3) เลือกรายการที่ต้องจ่าย</h3><p class="muted" style="font-size:13px">ติ๊กเฉพาะรายการที่ต้องการ ระบบคำนวณยอดให้อัตโนมัติ</p>${ITEMS.map(([k, l]) => `<label class="it"><input type="checkbox" data-k="${k}" ${a.items?.[k] ? 'checked' : ''} onchange="spTotal()"><span>${l}</span><b>${fmt(pr[k])} บาท</b></label>`).join('')}<div class="it tot"><span>รวมทั้งหมด</span><b id="tot">0 บาท</b></div></div>
      <div class="plate"><h3>ช่องทางการชำระเงิน</h3><div class="pm"><label class="snd"><input type="radio" name="pm" value="promptpay" ${m === 'promptpay' ? 'checked' : ''} onchange="spPm()"><span>พร้อมเพย์ (Thai QR)</span></label><label class="snd"><input type="radio" name="pm" value="truemoney" ${m === 'truemoney' ? 'checked' : ''} onchange="spPm()"><span>TrueMoney Wallet</span></label></div>
        <div id="pm-promptpay" class="pmb"><img class="qr" src="qr-promptpay.webp" alt="Thai QR PromptPay"><p class="muted" style="font-size:13px">สแกนจ่ายด้วยแอปธนาคารใดก็ได้ ตามยอดรวมด้านบน</p></div>
        <div id="pm-truemoney" class="pmb"><img class="qr" src="qr-truemoney.webp" alt="TrueMoney QR"><p class="muted" style="font-size:13px">สแกนจ่ายด้วย TrueMoney Wallet หรือสร้างซองของขวัญแล้ววางลิงก์ด้านล่าง</p><input id="gl" placeholder="(ไม่บังคับ) https://gift.truemoney.com/campaign/?v=..." value="${esc(a.gift_link || '')}"></div>
        <label for="ps">แนบสลิปการโอน</label><input id="ps" type="file" accept="image/png,image/jpeg,image/webp" onchange="spPick(this)"><p class="muted" style="font-size:12px">PNG / JPG / WEBP ไม่เกิน 5 MB</p></div>
      ${S.cfg.sp_pay?.note ? `<p class="muted">${esc(S.cfg.sp_pay.note)}</p>` : ''}<button class="btn pri snd" id="b3" onclick="spSendPay()">ส่งการชำระเงิน</button><p class="err" id="err"></p>`;
  }

  /* ---------- apply: step 4 · rank ---------- */
  function stepJoin(a, ch, done) {
    if (!done[2]) return `<div class="plate"><h3>4) รับยศ</h3><p class="muted">ต้องทำขั้นตอนก่อนหน้าให้ครบก่อน</p></div>`;
    if (a.joined) return `<div class="plate fin"><div class="fin-seal">✓</div><h2>เสร็จสิ้น</h2><p class="muted">ขั้นตอนการสมัครครบทุกขั้นตอนแล้ว · สถานะ: ${ST[a.status]}</p><p class="muted" style="font-size:13px">ทีมงานจะมอบยศให้ในดิสคอร์ดหลังตรวจสอบ</p><br><a class="btn snd" href="${DISCORD}" target="_blank" rel="noopener noreferrer">${ic('globe')}เปิดดิสคอร์ดอีกครั้ง</a></div>`;
    return `<div class="plate"><h3>4) เข้ารับยศ</h3><p class="muted">ทุกขั้นตอนเสร็จแล้ว กดปุ่มเพื่อเข้าสู่ดิสคอร์ดและรับยศจากทีมงาน</p><br><button class="btn pri snd" id="b4" onclick="spJoin()">${ic('globe')}เข้าสู่ดิส</button><p class="err" id="err"></p></div>`;
  }

  /* ---------- staff panel (season control + applications) ---------- */
  function staffPanel() {
    if (!isStaff()) return '';
    const s = season(), sid = s?.id || SP.seasons[0]?.id, list = SP.apps.filter(a => a.season_id === sid);
    return `<h2 class="sp-h">ทีมงาน · จัดการซีซั่น</h2><div class="plate"><p>${s ? `ซีซั่นปัจจุบัน: <b>${esc(s.name)}</b> (${s.taken}/${s.capacity}) <button class="btn sm snd" onclick="spEditSeason(${s.id})">แก้ไขชื่อ</button>` : 'ตอนนี้ไม่มีซีซั่นที่เปิดรับ'}</p><p class="muted" style="font-size:13px">เมื่อเปิดซีซั่นใหม่ ระบบสมัครจะรีเซ็ตทั้งหมด แต่ตัวละครเก่ายังอยู่ และข้อมูลซีซั่นเก่าจะถูกบันทึกไว้ในหน้าข้อมูล</p>
      <div class="cta" style="margin-top:8px"><button class="btn pri snd" onclick="spSeasonDlg()">${ic('plus')}เปิดรับซีซั่นใหม่</button>${s ? '<button class="btn snd" onclick="spCloseSeason()">ปิดรับสมัคร</button>' : ''}</div></div>
      <h3 style="margin:14px 0 8px">ใบสมัคร ${esc(SP.seasons.find(x => x.id === sid)?.name || '')}</h3>${list.map(a => { const c = charOf(a.uid); return `<div class="plate"><div class="row"><b style="flex:1">${esc(a.name || '')}${c ? ` · ${esc(c.nickname)}` : ' · <small class="muted">ยังไม่มีตัวละคร</small>'}</b><span class="stat ${a.status}">${ST[a.status] || a.status}</span></div><small class="muted">${dt(a.created_at)} · ${Object.keys(a.items || {}).map(k => ILABEL[k] || k).join(', ') || '-'} · ${fmt(a.total)} บาท · ${esc(a.method || '-')}${a.joined ? ' · เข้าดิสแล้ว' : ''}</small>
        <div class="cta">${c ? `<button class="btn sm snd" onclick="spChar(${c.id})">ตัวละคร / รหัสบัตร</button>` : ''}${a.form_proof ? `<button class="btn sm snd" data-p="${esc(a.form_proof)}" onclick="spView(this.dataset.p)">หลักฐานฟอร์ม</button>` : ''}${a.pay_proof ? `<button class="btn sm snd" data-p="${esc(a.pay_proof)}" onclick="spView(this.dataset.p)">สลิป</button>` : ''}${safeUrl(a.gift_link) ? `<a class="btn sm snd" href="${safeUrl(a.gift_link)}" target="_blank" rel="noopener noreferrer">ซองของขวัญ</a>` : ''}
        <button class="btn sm pri snd" onclick="spStatus(${a.id},'approved')">อนุมัติ</button><button class="btn sm snd" onclick="spStatus(${a.id},'rejected')">ไม่อนุมัติ</button></div></div>` }).join('') || '<p class="muted">ยังไม่มีใบสมัคร</p>'}`;
  }

  VIEWS.samphatsara = () => { const s = V[sub()] ? sub() : 'home'; return shell(s, V[s]()) };

  /* ---------- handlers ---------- */
  const spin = (el, i) => {
    if (RM2) return; const fin = el.dataset.n, t0 = performance.now(), dur = 900 + i * 260;
    const h = setInterval(() => { if (performance.now() - t0 > dur || !document.body.contains(el)) { clearInterval(h); el.textContent = fin; return } el.textContent = Array.from({ length: fin.length }, () => Math.floor(Math.random() * 10)).join('') }, 60);
  };
  window.initSP = id => {
    if (id !== 'samphatsara') return;
    if (sub() === 'lottery' && SP.lot[0] && SP.seen !== SP.lot[0].id) { SP.seen = SP.lot[0].id; document.querySelectorAll('.reel').forEach((el, i) => spin(el, i)) }
    if (sub() === 'apply' && step() === 'pay') { window.spTotal(); window.spPm() }
    if (sub() === 'apply' && (step() === 'char' || !step())) tilt();
  };
  window.spQ = x => { SP.q = x; clearTimeout(spQ.h); spQ.h = setTimeout(() => { render(); const e = $('#chq'); if (e) { e.focus(); e.setSelectionRange(x.length, x.length) } }, 250) };
  window.spTotal = () => { const pr = PR(); let s = 0; document.querySelectorAll('[data-k]').forEach(b => { if (b.checked) s += +pr[b.dataset.k] || 0 }); const e = $('#tot'); if (e) e.textContent = fmt(s) + ' บาท' };
  window.spPm = () => { const m = document.querySelector('input[name=pm]:checked')?.value || 'promptpay'; ['promptpay', 'truemoney'].forEach(k => { const e = $('#pm-' + k); if (e) e.hidden = k !== m }) };
  window.spCheck = () => {
    const n = $('#ln').value.replace(/\D/g, '').slice(0, 6), d = SP.lot[0], z = PZ(), o = $('#lres'); if (!d) return;
    if (n.length < 6) { o.textContent = 'ใส่เลข 6 หลัก'; return }
    const W = []; if (n === d.p1) W.push(['รางวัลที่ 1', 'p1']); if (n === d.p2) W.push(['รางวัลที่ 2', 'p2']); if (n === d.p3) W.push(['รางวัลที่ 3', 'p3']);
    if (n.slice(0, 3) === d.f3) W.push(['เลขหน้า 3 ตัว', 'f3']); if (n.slice(0, 2) === d.f2) W.push(['เลขหน้า 2 ตัว', 'f2']); if (n.slice(-3) === d.l3) W.push(['เลขท้าย 3 ตัว', 'l3']); if (n.slice(-2) === d.l2) W.push(['เลขท้าย 2 ตัว', 'l2']);
    o.innerHTML = W.length ? W.map(([l, k]) => `<div class="lot-r"><span>${l}</span><em>${fmt(z[k])} ${esc(z.unit)}</em></div>`).join('') + `<b>รวม ${fmt(W.reduce((s, [, k]) => s + (+z[k] || 0), 0))} ${esc(z.unit)}</b>` : 'ไม่ถูกรางวัล';
  };
  window.spDraw = async () => { const { error } = await sb.rpc('sp_draw'); if (error) return toast(/slow/.test(error.message) ? 'รอสักครู่ก่อนสุ่มงวดใหม่' : error.message); SP.seen = 0; await load(); render(true); SFX.ok(); window.starfall?.(24) };
  window.spPost = () => show(`<div class="dlg-h"><h3>ประกาศ Samphatsara</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>${field('spt', t('title'))}<label for="spb">${t('body')}</label><textarea id="spb" rows="5"></textarea><button class="btn pri snd" onclick="spPub()">${t('publish')}</button>`);
  window.spPub = async () => { const ti = v('spt'), bo = $('#spb').value.trim(); if (!ti || ti.length > 120 || bo.length > 2000) return fail(t('fill')); const { error } = await sb.from('sp_posts').insert({ title: ti, body: bo, author: S.uid, author_name: S.me.display_name }); if (error) return fail(error.message); dlg.close(); await load(); render(true); SFX.ok() };
  window.spDel = async id => { await sb.from('sp_posts').delete().eq('id', id); await load(); render() };

  /* images: real file signature is checked first (png / jpg / webp only) */
  async function sniff(f) {
    const b = new Uint8Array(await f.slice(0, 12).arrayBuffer());
    return b[0] === 0x89 && b[1] === 0x50 ? 'png' : b[0] === 0xFF && b[1] === 0xD8 ? 'jpg' : b[8] === 0x57 && b[9] === 0x45 ? 'webp' : null;
  }
  async function upProof(f, k) {
    if (f.size > 5 * 1048576) throw new Error('ไฟล์ใหญ่เกิน 5 MB');
    const ext = await sniff(f); if (!ext) throw new Error('รองรับเฉพาะ PNG, JPG, WEBP');
    const path = `${S.uid}/${k}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('sp-proof').upload(path, f, { contentType: { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[ext] });
    if (error) throw error; return path;
  }
  async function upChar(f) {
    if (f.size > 12 * 1048576) throw new Error('ไฟล์ใหญ่เกินไป');
    if (!(await sniff(f))) throw new Error('รองรับเฉพาะ PNG, JPG, WEBP');
    let blob = f;
    if (f.size > 600 * 1024) try { // shrink to max 900 px so every phone can upload it; if shrinking stalls, send the original (checked below)
      const bm = await createImageBitmap(f), k = Math.min(1, 800 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      const small = await Promise.race([new Promise(r => c.toBlob(r, 'image/jpeg', .82)), sleep(6000).then(() => null)]);
      if (small) blob = small;
    } catch (e) { /* fall through to the original file */ }
    if (blob === f && f.size > 3 * 1048576) throw new Error('ภาพใหญ่เกิน 3 MB');
    const path = `${S.uid}/char-${Date.now()}.jpg`;
    const { error } = await sb.storage.from('sp-char').upload(path, blob, { contentType: blob.type || 'image/jpeg' });
    if (error) throw error; return sb.storage.from('sp-char').getPublicUrl(path).data.publicUrl;
  }
  const raceOpts = cur => `<option value="">เลือกเผ่าพันธุ์ (100 เผ่า)</option>` + (window.RACES || []).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(([n]) => `<option value="${esc(n)}" ${cur === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')
    + (cur && !(window.RACES || []).some(([, l]) => l.some(([n]) => n === cur)) ? `<option value="${esc(cur)}" selected>${esc(cur)}</option>` : '');
  const raceDesc = n => { for (const [, l] of window.RACES || []) for (const [a, d] of l) if (a === n) return d; return '' };
  window.spRaceDesc = () => { const e = $('#cf_racedesc'); if (e) e.textContent = raceDesc($('#cf_race').value) };
  /* files are copied into memory the moment they are picked: Android Chrome revokes access to the original
     ("requested file could not be read") if the page re-renders or the app is switched before saving */
  SP.pk = {};
  async function readPick(i) {
    const f = i.files?.[0]; if (!f) { delete SP.pk[i.id]; return null }
    try { const b = new Blob([await f.arrayBuffer()], { type: f.type || 'application/octet-stream' }); SP.pk[i.id] = b; return b }
    catch (e) { delete SP.pk[i.id]; try { i.value = '' } catch (x) {} throw new Error('READ_FILE') }
  }
  const picked = async id => SP.pk[id] || (($('#' + id)?.files?.[0]) ? readPick($('#' + id)) : null);
  window.spPick = async i => {
    try { const b = await readPick(i); const e = $('#cfpv'); if (i.id === 'cf_img' && b) { if (e) e.style.backgroundImage = `url('${URL.createObjectURL(b)}')`; SP.up = { src: b, p: upChar(b) }; SP.up.p.catch(() => {}) } /* upload starts now, so saving later is instant */ if (b) toast('เลือกไฟล์แล้ว: ' + (i.files[0]?.name || 'ภาพ')) }
    catch (e) { bad(serr(e.message)) }
  };
  const lock = (id, on) => { const b = $('#' + id); if (b) b.disabled = on };
  window.spPrev = i => window.spPick(i);

  window.spSendForm = async () => {
    let f; try { f = await picked('pf') } catch (e) { return bad(serr(e.message)) } if (!f) return fail('เลือกรูปหลักฐานก่อน'); if (!myApp() && !season()) return fail('ตอนนี้ยังไม่เปิดรับสมัคร'); lock('b1', true);
    try { const path = await upProof(f, 'form'); const { error } = await sb.from('sp_apply').insert({ form_proof: path, status: 'form' }); if (error) throw error; await load(); location.hash = '#samphatsara/apply/char'; SP.pk = {}; toast('ส่งหลักฐานแล้ว'); SFX.ok() } catch (e) { fail(serr(e.message)) } finally { lock('b1', false) }
  };
  const bad = m => { fail(m); toast(m) };
  const takeUpload = async f => { if (SP.up && SP.up.src === f) { try { return await SP.up.p } catch (e) {} } return upChar(f) };
  window.spSaveChar = async () => {
    const isNew = step() === 'char-new', eid = routeId(), old = isNew ? null : (eid ? SP.chars.find(x => x.id === eid && x.uid === S.uid) : myChar());
    const num = k => { const x = v(k).replace(',', '.'); return x === '' ? null : Number(x) };
    const row = { first_name: v('cf_first'), last_name: v('cf_last'), nickname: v('cf_nick'), gender: v('cf_gender') || null, age: num('cf_age'), birthday: v('cf_bd') || null, race: v('cf_race') || null, country: v('cf_country'), height_cm: num('cf_h'), weight_kg: num('cf_w'), role: v('cf_role') || null, job: v('cf_job') || null, weapon: v('cf_weapon') || null, power: v('cf_power') || null, history: $('#cf_hist').value.trim() || null };
    if (!row.first_name || !row.last_name || !row.nickname) return bad('กรอกชื่อ นามสกุล และชื่อเล่น');
    if (!row.race) return bad('เลือกเผ่าพันธุ์'); if (!COUNTRIES.includes(row.country)) return bad('เลือกประเทศ');
    if (row.age !== null && (!Number.isInteger(row.age) || row.age < 0 || row.age > 999)) return bad('อายุต้องเป็นจำนวนเต็ม (ปี)');
    for (const k of ['height_cm', 'weight_kg']) if (row[k] !== null && (!Number.isFinite(row[k]) || row[k] < 0 || row[k] > 9999)) return bad('ส่วนสูง / น้ำหนัก ต้องเป็นตัวเลข');
    if (row.birthday && !/^\d{4}-\d{2}-\d{2}$/.test(row.birthday)) return bad('วันเกิดไม่ถูกต้อง');
    let f; try { f = await picked('cf_img') } catch (e) { return bad(serr(e.message)) } if (!f && !old?.img) return bad('เลือกภาพตัวละครก่อน');
    const btn = $('#b2'); if (btn) { btn.disabled = true; btn.dataset.l = btn.textContent; btn.textContent = 'กำลังบันทึก...' }
    let up = null, saved = false; // up = uploaded image url; removed again if the database save fails
    try {
      if (f) { up = await takeUpload(f); row.img = up }
      const r = old
        ? await sb.from('sp_characters').update(row).eq('id', old.id).select().single()
        : await sb.from('sp_characters').insert({ ...row, uid: S.uid }).select().single(); // owner must be sent explicitly
      if (r.error) throw r.error;
      saved = true; SP.pk = {}; SP.up = null;
      /* show the result straight away from the server's answer: no full reload */
      const i = SP.chars.findIndex(x => x.id === r.data.id); if (i >= 0) SP.chars[i] = r.data; else SP.chars.push(r.data);
      location.hash = '#samphatsara/apply/char'; render(true); SFX.ok();
      if (!old) {
        const { data: idr } = await sb.from('sp_card_ids').select('*').eq('char_id', r.data.id).maybeSingle();
        if (idr) SP.ids.push(idr); render(true); window.spCard(r.data.id);
      } else toast('บันทึกแล้ว');
    } catch (e) {
      if (up && !saved) sb.storage.from('sp-char').remove([up.split('/sp-char/')[1]]).catch(() => {});
      bad(serr(e.message));
    } finally { const b = $('#b2'); if (b) { b.disabled = false; if (b.dataset.l) b.textContent = b.dataset.l } }
  };
  window.spDelChar = async id => {
    if (!confirm('ลบตัวละครนี้?')) return;
    const { error } = await sb.from('sp_characters').delete().eq('id', id); if (error) return bad(serr(error.message));
    SP.chars = SP.chars.filter(x => x.id !== id); SP.ids = SP.ids.filter(x => x.char_id !== id); location.hash = '#samphatsara/apply/char'; render(true); toast('ลบแล้ว');
  };
  window.spSendPay = async () => {
    const a = myApp(); if (!a) return; const pr = PR(), items = {}; let total = 0;
    document.querySelectorAll('[data-k]').forEach(b => { if (b.checked) { items[b.dataset.k] = true; total += +pr[b.dataset.k] || 0 } });
    if (!total) return fail('เลือกอย่างน้อย 1 รายการ');
    const m = document.querySelector('input[name=pm]:checked')?.value || 'promptpay', f = await picked('ps').catch(() => null), gl = m === 'truemoney' ? v('gl') : '';
    if (gl && !/^https:\/\/gift\.truemoney\.com\//.test(gl)) return fail('ลิงก์ซองต้องขึ้นต้นด้วย https://gift.truemoney.com/');
    if (!f && !gl) return fail('แนบสลิปการโอน' + (m === 'truemoney' ? ' หรือวางลิงก์ซองของขวัญ' : ''));
    lock('b3', true);
    try {
      const upd = { items, total, method: m, status: 'pending' };
      if (f) upd.pay_proof = await upProof(f, 'pay'); if (gl) upd.gift_link = gl;
      const { error } = await sb.from('sp_apply').update(upd).eq('id', a.id); if (error) throw error;
      await load(); location.hash = '#samphatsara/apply/join'; toast('ส่งแล้ว รอทีมงานตรวจสอบ'); SFX.ok();
    } catch (e) { fail(serr(e.message)) } finally { lock('b3', false) }
  };
  window.spJoin = async () => {
    const a = myApp(); if (!a) return; window.open(DISCORD, '_blank', 'noopener'); lock('b4', true);
    try { const { error } = await sb.from('sp_apply').update({ joined: true }).eq('id', a.id); if (error) throw error; await load(); render(true); SFX.ok(); window.starfall?.(30) } catch (e) { fail(serr(e.message)) } finally { lock('b4', false) }
  };
  window.spView = async p => { const { data, error } = await sb.storage.from('sp-proof').createSignedUrl(p, 300); if (error) return toast(error.message); window.open(data.signedUrl, '_blank', 'noopener') };
  window.spStatus = async (id, s) => { const { error } = await sb.from('sp_apply').update({ status: s }).eq('id', id); if (error) return toast(serr(error.message)); await load(); render() };

  /* seasons */
  window.spSeasonDlg = () => show(`<div class="dlg-h"><h3>เปิดรับซีซั่นใหม่</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div><p class="muted" style="font-size:13px">ซีซั่นปัจจุบัน (ถ้ามี) จะถูกปิด ระบบสมัครรีเซ็ตทั้งหมด ตัวละครเก่ายังอยู่</p>${field('ssn', 'ชื่อซีซั่นใหม่ (ตั้งชื่ออะไรก็ได้ เช่น Ss2 หรือ Samphatsara The Movies)')}${field('ssc', 'จำนวนที่รับ', 'number', '50')}<button class="btn pri snd" onclick="spOpenSeason()">เปิดรับสมัคร</button>`);
  window.spOpenSeason = async () => {
    const n = v('ssn'), c = parseInt(v('ssc'), 10) || 50; if (!n || n.length > 100) return fail('ใส่ชื่อซีซั่น (ไม่เกิน 100 ตัวอักษร)');
    const { error } = await sb.rpc('sp_open_season', { p_name: n, p_cap: c }); if (error) return fail(serr(error.message));
    dlg.close(); await load(); render(true); SFX.ok(); toast('เปิดรับ ' + n + ' แล้ว');
  };
  window.spEditSeason = id => {
    const s = SP.seasons.find(x => x.id === id); if (!s) return;
    show(`<div class="dlg-h"><h3>แก้ไขซีซั่น</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>${field('ssn', 'ชื่อซีซั่น', 'text', s.name)}${field('ssc', 'จำนวนที่รับ', 'number', s.capacity)}<button class="btn pri snd" onclick="spSaveSeason(${id})">บันทึก</button>`);
  };
  window.spSaveSeason = async id => {
    const n = v('ssn'), c = parseInt(v('ssc'), 10) || 50; if (!n || n.length > 100) return fail('ใส่ชื่อซีซั่น (ไม่เกิน 100 ตัวอักษร)');
    const { error } = await sb.rpc('sp_edit_season', { p_id: id, p_name: n, p_cap: c }); if (error) return fail(serr(error.message));
    dlg.close(); await load(); render(true); SFX.ok(); toast('บันทึกแล้ว');
  };
  window.spCloseSeason = async () => { if (!confirm('ปิดรับสมัครซีซั่นนี้?')) return; const { error } = await sb.rpc('sp_close_season'); if (error) return toast(serr(error.message)); await load(); render() };
  window.spRoster = async (id, name) => {
    const { data, error } = await sb.rpc('sp_season_roster', { p_season: id }); if (error) return toast(serr(error.message));
    show(`<div class="dlg-h"><h3>ผู้เล่น ${esc(name)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>${(data || []).map(r => `<div class="it"><span class="av" style="${safeUrl(r.img) ? `background-image:url('${safeUrl(r.img)}')` : ''}"></span><span style="flex:1">${esc(r.nickname)} <small class="muted">${esc(r.first_name)} ${esc(r.last_name)}</small></span><em class="muted">${esc(r.country)}</em></div>`).join('') || '<p class="muted">ไม่มีข้อมูลผู้เล่นที่ผ่านการอนุมัติ</p>'}`);
  };
})();
