/* ===== sp.js · Samphatsara sub-site: home · info · lottery · apply (+pay) · account · back ===== */
(() => {
  const RM2 = matchMedia('(prefers-reduced-motion:reduce)').matches, FORM = 'https://forms.gle/kNVQq5KTPpMBdqDF7';
  const SP = window.SP = { posts: [], lot: [], apps: [], seen: 0 };
  const parts = () => route().split('/'), sub = () => parts()[1] || 'home', step = () => parts()[2] || '';
  const PR = () => ({ server: 20, skill: 5, addon: 10, ...(S.cfg.sp_pay?.prices || {}) });
  const PZ = () => ({ unit: 'เหรียญ', p1: 1000000, p2: 500000, p3: 100000, f3: 20000, f2: 10000, l3: 20000, l2: 5000, ...(S.cfg.sp_prize || {}) });
  const fmt = n => Number(n || 0).toLocaleString('th-TH'), dt = s => new Date(s).toLocaleString('th-TH');
  const mine = () => SP.apps.filter(a => a.uid === S.uid);
  const ST = { form: 'ส่งฟอร์มแล้ว · รอชำระเงิน', pending: 'รอทีมงานตรวจสอบ', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' };
  const needLogin = () => `<div class="plate"><p>ต้องเข้าสู่ระบบก่อนจึงจะใช้งานส่วนนี้ได้</p><br><button class="btn pri snd" onclick="authDlg('login')">${ic('user')}${t('login')}</button></div>`;

  /* data: loaded together with the main site data */
  const _l = window.load;
  window.load = async function (s) { await _l(s); await loadSP() };
  async function loadSP() {
    if (!sb) return;
    const g = async q => { try { const r = await q; return r.error ? [] : r.data || [] } catch (e) { return [] } };
    [SP.posts, SP.lot, SP.apps] = await Promise.all([
      g(sb.from('sp_posts').select('*').order('created_at', { ascending: false }).limit(30)),
      g(sb.from('sp_lottery').select('*').order('id', { ascending: false }).limit(20)),
      S.uid ? g(sb.from('sp_apply').select('*').order('id', { ascending: false }).limit(100)) : []
    ]);
  }

  const NAV = [['home', 'หน้าหลัก', 'home'], ['info', 'ข้อมูล', 'info'], ['lottery', 'ลอตเตอรี่', 'trophy'], ['apply', 'สมัคร', 'pad'], ['account', 'บัญชี', 'user'], ['back', 'กลับ', 'globe']];
  const shell = (s, body) => `<div class="sp"><header class="sp-top"><div class="sp-logo">SAMPHATSARA</div><nav aria-label="Samphatsara">${NAV.map(([k, l, i]) => `<a class="snd ${k === s ? 'on' : ''}" href="${k === 'back' ? '#home' : '#samphatsara' + (k === 'home' ? '' : '/' + k)}">${ic(i)}<span>${l}</span></a>`).join('')}</nav></header>${body}</div>`;
  const steps = n => `<div class="steps"><b class="${n === 1 ? 'on' : ''}">1 · แบบฟอร์ม + หลักฐาน</b><b class="${n === 2 ? 'on' : ''}">2 · ชำระเงิน</b></div>`;

  const V = {
    home: () => `<h1 class="sp-h">ประกาศจากทีมงาน</h1>${isStaff() ? `<button class="btn sm pri snd" onclick="spPost()">${ic('plus')}ประกาศ</button><br><br>` : ''}
      ${SP.posts.map(p => `<div class="plate"><div class="row"><div style="flex:1"><h3>${esc(p.title)}</h3><time>${esc(p.author_name || '')} · ${dt(p.created_at)}</time></div>${isCeo() ? `<button class="btn sm snd" onclick="spDel(${p.id})" aria-label="delete">${ic('trash')}</button>` : ''}</div><p style="margin-top:8px;white-space:pre-wrap">${esc(p.body)}</p></div>`).join('') || '<p class="muted">ยังไม่มีประกาศ</p>'}`,
    info: () => `<h1 class="sp-h">ข้อมูล</h1>${arr('sp_info').map(x => `<div class="plate">${safeUrl(x.img) ? `<img src="${safeUrl(x.img)}" alt="" loading="lazy" style="width:100%;border-radius:12px;margin-bottom:10px">` : ''}<h3>${esc(x.title)}</h3><p style="white-space:pre-wrap">${esc(x.body)}</p></div>`).join('') || '<p class="muted">ทีมงานยังไม่ได้ใส่ข้อมูล</p>'}`,
    lottery: () => {
      const d = SP.lot[0], z = PZ(), LR = [['รางวัลที่ 1', 'p1'], ['รางวัลที่ 2', 'p2'], ['รางวัลที่ 3', 'p3'], ['เลขหน้า 3 ตัว', 'f3'], ['เลขหน้า 2 ตัว', 'f2'], ['เลขท้าย 3 ตัว', 'l3'], ['เลขท้าย 2 ตัว', 'l2']];
      return `<h1 class="sp-h">ลอตเตอรี่</h1>${d ? `<div class="plate">${LR.map(([l, k]) => `<div class="lot-r"><span>${l}</span><b class="reel" data-n="${esc(d[k])}">${esc(d[k])}</b><em>${fmt(z[k])} ${esc(z.unit)}</em></div>`).join('')}<time>งวดที่ ${d.id} · ${dt(d.drawn_at)} · สุ่มโดยระบบ (เรียกโดย ${esc(d.name || '')})</time></div>` : '<p class="muted">ยังไม่มีการออกรางวัล</p>'}
        ${isStaff() ? `<button class="btn pri snd" onclick="spDraw()">${ic('wand')}สุ่มรางวัลงวดใหม่</button><br><br>` : ''}
        <div class="plate"><h3>ตรวจเลขของฉัน</h3><input id="ln" inputmode="numeric" maxlength="6" placeholder="เลข 6 หลัก" oninput="spCheck()"><div id="lres" class="muted"></div></div>
        ${SP.lot.length > 1 ? `<h3 style="margin:18px 0 8px">งวดก่อนหน้า</h3>${SP.lot.slice(1).map(x => `<div class="plate"><time>งวดที่ ${x.id} · ${dt(x.drawn_at)}</time><p>1: ${esc(x.p1)} · 2: ${esc(x.p2)} · 3: ${esc(x.p3)} · หน้า3: ${esc(x.f3)} · หน้า2: ${esc(x.f2)} · ท้าย3: ${esc(x.l3)} · ท้าย2: ${esc(x.l2)}</p></div>`).join('')}` : ''}`;
    },
    apply: () => {
      if (!S.me) return `<h1 class="sp-h">สมัครเข้าโรล</h1>${needLogin()}`;
      if (step() === 'pay') return payView();
      const a = mine()[0];
      return `<h1 class="sp-h">สมัครเข้าโรล</h1>${steps(1)}<div class="plate"><h3>1) กรอกแบบฟอร์ม</h3><p class="muted">กรอกแบบฟอร์มให้ครบ แล้วแคปหน้าจอหลังส่งเป็นหลักฐาน</p><br><a class="btn pri snd" href="${FORM}" target="_blank" rel="noopener noreferrer">${ic('globe')}เปิดแบบฟอร์ม</a></div>
        <div class="plate"><h3>2) ส่งรูปหลักฐาน</h3><input id="pf" type="file" accept="image/png,image/jpeg,image/webp"><p class="muted" style="font-size:12px">PNG / JPG / WEBP ไม่เกิน 5 MB · ทีมงานเท่านั้นที่เห็นรูปนี้</p><button class="btn pri snd" onclick="spSendForm()">ส่งหลักฐานและไปขั้นตอนชำระเงิน</button><p class="err" id="err"></p></div>
        ${a ? `<div class="plate"><span class="stat ${a.status}">${ST[a.status]}</span> <a class="btn sm snd" href="#samphatsara/apply/pay">ไปหน้าชำระเงิน</a></div>` : ''}${staffApps()}`;
    },
    account: () => !S.me ? `<h1 class="sp-h">บัญชี</h1>${needLogin()}` : `<h1 class="sp-h">บัญชี</h1>${window.profileForm(S.me)}<h3 style="margin:18px 0 8px">ใบสมัครของฉัน</h3>${mine().map(a => `<div class="plate"><span class="stat ${a.status}">${ST[a.status] || a.status}</span> <small class="muted">${dt(a.created_at)} · ${fmt(a.total)} บาท</small></div>`).join('') || '<p class="muted">ยังไม่มีใบสมัคร</p>'}`
  };
  function payView() {
    const a = mine()[0], pr = PR(), pay = S.cfg.sp_pay || {};
    if (!a) return `<h1 class="sp-h">ชำระเงิน</h1><div class="plate"><p>ยังไม่ได้ส่งหลักฐานแบบฟอร์ม</p><br><a class="btn pri snd" href="#samphatsara/apply">ไปขั้นตอนที่ 1</a></div>`;
    return `<h1 class="sp-h">ชำระเงิน</h1>${steps(2)}<div class="plate"><h3>เลือกรายการ</h3>${[['server', 'ค่าเซิร์ฟ'], ['skill', 'ค่าสกิล'], ['addon', 'ค่าแอดออน']].map(([k, l]) => `<label class="it"><input type="checkbox" data-k="${k}" ${a.items?.[k] ? 'checked' : ''} onchange="spTotal()"><span>${l}</span><b>${fmt(pr[k])} บาท</b></label>`).join('')}<div class="it"><span>รวมทั้งหมด</span><b id="tot">0 บาท</b></div></div>
      <div class="plate"><h3>วิธีที่ 1 · พร้อมเพย์ (QR)</h3>${safeUrl(pay.qr) ? `<img class="qr" src="${safeUrl(pay.qr)}" alt="PromptPay QR">` : '<p class="muted">ทีมงานยังไม่ได้ตั้งค่า QR</p>'}<p>${esc(pay.accName || '')} ${esc(pay.promptpay || '')}</p><label for="ps">แนบสลิปการโอน</label><input id="ps" type="file" accept="image/png,image/jpeg,image/webp"></div>
      <div class="plate"><h3>วิธีที่ 2 · ซองของขวัญ TrueMoney</h3><p class="muted">สร้างซองของขวัญใน TrueMoney Wallet ตามยอดรวม แล้ววางลิงก์ซองด้านล่าง</p><input id="gl" placeholder="https://gift.truemoney.com/campaign/?v=..." value="${esc(a.gift_link || '')}"></div>
      ${pay.note ? `<p class="muted">${esc(pay.note)}</p>` : ''}<button class="btn pri snd" onclick="spSendPay()">ส่งการชำระเงิน</button><p class="err" id="err"></p>`;
  }
  const staffApps = () => !isStaff() ? '' : `<h2 class="sp-h">ใบสมัครทั้งหมด</h2>${SP.apps.map(a => `<div class="plate"><div class="row"><b style="flex:1">${esc(a.name || '')}</b><span class="stat ${a.status}">${ST[a.status] || a.status}</span></div><small class="muted">${dt(a.created_at)} · ${Object.keys(a.items || {}).join(', ') || '-'} · ${fmt(a.total)} บาท · ${esc(a.method || '-')}</small>
    <div class="cta">${a.form_proof ? `<button class="btn sm snd" data-p="${esc(a.form_proof)}" onclick="spView(this.dataset.p)">หลักฐานฟอร์ม</button>` : ''}${a.pay_proof ? `<button class="btn sm snd" data-p="${esc(a.pay_proof)}" onclick="spView(this.dataset.p)">สลิป</button>` : ''}${safeUrl(a.gift_link) ? `<a class="btn sm snd" href="${safeUrl(a.gift_link)}" target="_blank" rel="noopener noreferrer">ซองของขวัญ</a>` : ''}
    <button class="btn sm pri snd" onclick="spStatus(${a.id},'approved')">อนุมัติ</button><button class="btn sm snd" onclick="spStatus(${a.id},'rejected')">ไม่อนุมัติ</button></div></div>`).join('') || '<p class="muted">ยังไม่มี</p>'}`;

  VIEWS.samphatsara = () => { const s = V[sub()] ? sub() : 'home'; return shell(s, V[s]()) };

  /* handlers */
  const spin = (el, i) => {
    if (RM2) return; const fin = el.dataset.n, t0 = performance.now(), dur = 900 + i * 260;
    const h = setInterval(() => { if (performance.now() - t0 > dur || !document.body.contains(el)) { clearInterval(h); el.textContent = fin; return } el.textContent = Array.from({ length: fin.length }, () => Math.floor(Math.random() * 10)).join('') }, 60);
  };
  window.initSP = id => {
    if (id !== 'samphatsara') return;
    if (sub() === 'lottery' && SP.lot[0] && SP.seen !== SP.lot[0].id) { SP.seen = SP.lot[0].id; document.querySelectorAll('.reel').forEach((el, i) => spin(el, i)) }
    if (sub() === 'apply' && step() === 'pay') window.spTotal();
  };
  window.spTotal = () => { const pr = PR(); let s = 0; document.querySelectorAll('[data-k]').forEach(b => { if (b.checked) s += +pr[b.dataset.k] || 0 }); const e = $('#tot'); if (e) e.textContent = fmt(s) + ' บาท' };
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

  /* proof upload: size + real file signature are checked before upload; bucket is private (owner + staff) */
  async function upProof(f, k) {
    if (f.size > 5 * 1048576) throw new Error('ไฟล์ใหญ่เกิน 5 MB');
    const b = new Uint8Array(await f.slice(0, 12).arrayBuffer());
    const ext = b[0] === 0x89 && b[1] === 0x50 ? 'png' : b[0] === 0xFF && b[1] === 0xD8 ? 'jpg' : b[8] === 0x57 && b[9] === 0x45 ? 'webp' : null;
    if (!ext) throw new Error('รองรับเฉพาะ PNG, JPG, WEBP');
    const path = `${S.uid}/${k}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from('sp-proof').upload(path, f, { contentType: { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[ext] });
    if (error) throw error; return path;
  }
  window.spSendForm = async () => {
    const f = $('#pf')?.files?.[0]; if (!f) return fail('เลือกรูปหลักฐานก่อน');
    try { const path = await upProof(f, 'form'); const { error } = await sb.from('sp_apply').insert({ form_proof: path, status: 'form' }); if (error) throw error; await load(); location.hash = '#samphatsara/apply/pay'; toast('ส่งหลักฐานแล้ว'); SFX.ok() } catch (e) { fail(e.message) }
  };
  window.spSendPay = async () => {
    const a = mine()[0]; if (!a) return; const pr = PR(), items = {}; let total = 0;
    document.querySelectorAll('[data-k]').forEach(b => { if (b.checked) { items[b.dataset.k] = true; total += +pr[b.dataset.k] || 0 } });
    if (!total) return fail('เลือกอย่างน้อย 1 รายการ');
    const f = $('#ps').files[0], gl = v('gl');
    if (gl && !/^https:\/\/gift\.truemoney\.com\//.test(gl)) return fail('ลิงก์ซองต้องขึ้นต้นด้วย https://gift.truemoney.com/');
    if (!f && !gl) return fail('แนบสลิปพร้อมเพย์ หรือวางลิงก์ซองของขวัญ');
    try {
      const upd = { items, total, method: f ? 'promptpay' : 'truemoney', status: 'pending', updated_at: new Date().toISOString() };
      if (f) upd.pay_proof = await upProof(f, 'pay'); if (gl) upd.gift_link = gl;
      const { error } = await sb.from('sp_apply').update(upd).eq('id', a.id); if (error) throw error;
      await load(); location.hash = '#samphatsara/account'; toast('ส่งแล้ว รอทีมงานตรวจสอบ'); SFX.ok();
    } catch (e) { fail(e.message) }
  };
  window.spView = async p => { const { data, error } = await sb.storage.from('sp-proof').createSignedUrl(p, 300); if (error) return toast(error.message); window.open(data.signedUrl, '_blank', 'noopener') };
  window.spStatus = async (id, s) => { const { error } = await sb.from('sp_apply').update({ status: s, updated_at: new Date().toISOString() }).eq('id', id); if (error) return toast(error.message); await load(); render() };
})();
