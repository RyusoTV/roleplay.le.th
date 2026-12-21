/* ===== spadmin.js v3.11 · Samphatsara back office (staff only): forms and buttons, no code ===== */
(() => {
  const X = () => window.SPX, SP = () => window.SPX.SP;
  const TABS = [['overview', 'ภาพรวม', 'home'], ['apps', 'ใบสมัคร', 'pad'], ['seasons', 'ซีซั่น', 'trophy'], ['roles', 'บทบาท', 'user'], ['codes', 'โค้ด', 'star'], ['pay', 'ราคา / ชำระเงิน', 'bag'], ['info', 'ข้อมูล / ประกาศ', 'info'], ['prize', 'เงินรางวัล', 'trophy'], ['images', 'คลังรูปภาพ', 'palette']];
  const KINDS = { discount: 'ลดราคา (1-75%)', free_all: 'ใช้สิทธิ์ไม่ต้องจ่ายค่าต่างๆ', free_addon: 'ใส่แอดออนได้ฟรี', free_server: 'ไม่ต้องจ่ายค่าเซิร์ฟ', role: 'ใช้บทบาทพิเศษได้' };
  const at = () => X().parts()[2] || 'overview';
  const asid = () => SP().as || X().season()?.id || SP().seasons[0]?.id;
  const seasonName = id => SP().seasons.find(s => s.id === id)?.name || '-';
  const roleName = id => SP().roles.find(r => r.id === id)?.name || '';
  const reload = async () => { await load(); render(true) };
  const toLocal = iso => { if (!iso) return ''; const d = new Date(iso), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` };
  const toIso = s => s ? new Date(s).toISOString() : null;
  const when = (a, b) => a || b ? `${a ? new Date(a).toLocaleString('th-TH') : 'ทันที'} → ${b ? new Date(b).toLocaleString('th-TH') : 'ไม่จำกัด'}` : 'ไม่จำกัดเวลา';
  const seasonSel = (fn, cur) => `<select onchange="${fn}(this.value)" aria-label="ซีซั่น">${SP().seasons.map(s => `<option value="${s.id}" ${s.id === cur ? 'selected' : ''}>${esc(s.name)}${s.is_open ? ' (เปิดรับ)' : ''}</option>`).join('')}</select>`;
  const err = e => X().serr(e?.message || e);
  const tile = (n, l, hint = '') => `<div class="ad-t"><b>${n}</b><span>${l}</span>${hint ? `<small>${hint}</small>` : ''}</div>`;

  const bodies = {
    overview() {
      const s = X().season(), apps = SP().apps.filter(a => a.season_id === asid()), cnt = st => apps.filter(a => a.status === st).length;
      const codes = SP().codes.filter(c => c.active).length;
      return `<div class="ad-g">${tile(s ? esc(s.name) : '-', 'ซีซั่นที่เปิดรับ', s ? `${s.taken}/${s.capacity} ที่นั่ง` : 'ยังไม่เปิด')}${tile(cnt('pending'), 'รอตรวจสอบ')}${tile(cnt('approved'), 'อนุมัติแล้ว')}${tile(SP().chars.length, 'ตัวละครทั้งหมด')}${tile(SP().roles.filter(r => r.season_id === asid()).length, 'บทบาทในซีซั่น')}${tile(codes, 'โค้ดที่เปิดอยู่')}</div>
        <div class="plate"><h3>ทางลัด</h3><div class="cta"><a class="btn pri snd" href="#samphatsara/admin/apps">ตรวจใบสมัคร (${cnt('pending')})</a><a class="btn snd" href="#samphatsara/admin/codes">สร้างโค้ด</a><a class="btn snd" href="#samphatsara/admin/roles">จัดการบทบาท</a><button class="btn snd" onclick="spSeasonDlg()">เปิดซีซั่นใหม่</button></div></div>
        <p class="muted" style="font-size:13px">ทุกอย่างในหน้านี้กรอกเป็นฟอร์มได้เลย ไม่ต้องเขียนโค้ด</p>`;
    },
    apps() {
      const f = SP().af || '', list = SP().apps.filter(a => a.season_id === asid() && (!f || a.status === f)), M = { '': 'ทั้งหมด', pending: 'รอตรวจ', approved: 'อนุมัติ', rejected: 'ไม่อนุมัติ', form: 'ยังไม่ชำระ' };
      return `<div class="ad-bar">${seasonSel('spaSeason', asid())}${Object.entries(M).map(([k, l]) => `<button class="btn sm snd ${f === k ? 'pri' : ''}" onclick="spaFilter('${k}')">${l}</button>`).join('')}</div>
      ${list.map(a => { const c = X().charOf(a.uid), code = SP().codes.find(x => x.id === a.code_id); return `<div class="plate"><div class="row"><b style="flex:1">${esc(a.name || '')}${c ? ` · ${esc(c.nickname)}` : ''}</b><span class="stat ${a.status}">${X().ST[a.status] || a.status}</span></div>
        <small class="muted">${X().dt(a.created_at)} · ${Object.keys(a.items || {}).map(k => X().ILABEL[k] || k).join(', ') || '-'} · <b>${X().fmt(a.total)} บาท</b> · ${esc(a.method || '-')}${a.role_id ? ` · บทบาท: ${esc(roleName(a.role_id))}` : ''}${code ? ` · โค้ด: ${esc(code.code)}` : ''}${a.joined ? ' · เข้าดิสแล้ว' : ''}</small>
        <div class="cta">${c ? `<button class="btn sm snd" onclick="spChar(${c.id})">ตัวละคร / รหัสบัตร</button>` : ''}${a.form_proof ? `<button class="btn sm snd" data-p="${esc(a.form_proof)}" onclick="spView(this.dataset.p)">หลักฐานฟอร์ม</button>` : ''}${a.pay_proof ? `<button class="btn sm snd" data-p="${esc(a.pay_proof)}" onclick="spView(this.dataset.p)">สลิป</button>` : ''}${safeUrl(a.gift_link) ? `<a class="btn sm snd" href="${safeUrl(a.gift_link)}" target="_blank" rel="noopener noreferrer">ซองของขวัญ</a>` : ''}<button class="btn sm pri snd" onclick="spStatus(${a.id},'approved')">อนุมัติ</button><button class="btn sm snd" onclick="spStatus(${a.id},'rejected')">ไม่อนุมัติ</button></div></div>` }).join('') || '<p class="muted">ไม่มีใบสมัคร</p>'}`;
    },
    seasons() {
      const cur = X().season();
      return `<div class="plate"><div class="row"><h3 style="flex:1">${cur ? `ซีซั่นปัจจุบัน: ${esc(cur.name)}` : 'ยังไม่เปิดรับซีซั่น'}</h3></div><p class="muted" style="font-size:13px">เมื่อเปิดซีซั่นใหม่ ระบบสมัครรีเซ็ตทั้งหมด แต่ตัวละครเก่ายังอยู่ ชื่อซีซั่นตั้งอะไรก็ได้ เช่น "Samphatsara The Movies"</p>
        <div class="cta" style="margin-top:8px"><button class="btn pri snd" onclick="spSeasonDlg()">${ic('plus')}เปิดรับซีซั่นใหม่</button>${cur ? `<button class="btn snd" onclick="spEditSeason(${cur.id})">แก้ไขชื่อ / จำนวนที่รับ</button><button class="btn snd" onclick="spCloseSeason()">ปิดรับสมัคร</button>` : ''}</div></div>
        ${SP().seasons.map(s => `<div class="plate"><div class="row"><b style="flex:1">${esc(s.name)}</b><span class="stat ${s.is_open ? 'approved' : 'form'}">${s.is_open ? 'เปิดรับ' : 'ปิดแล้ว'}</span></div><small class="muted">${X().dd(s.opened_at)}${s.closed_at ? ' – ' + X().dd(s.closed_at) : ''} · อนุมัติ ${s.approved} · ที่นั่ง ${s.taken}/${s.capacity}</small><div class="cta"><button class="btn sm snd" onclick="spEditSeason(${s.id})">แก้ไข</button><button class="btn sm snd" onclick="spRoster(${s.id},'${esc(s.name).replace(/'/g, '')}')">ดูรายชื่อ</button></div></div>`).join('')}`;
    },
    roles() {
      const id = asid(), list = SP().roles.filter(r => r.season_id === id);
      const others = SP().seasons.filter(s => s.id !== id && SP().roles.some(r => r.season_id === s.id));
      return `<div class="ad-bar">${seasonSel('spaSeason', id)}<button class="btn pri snd" onclick="spaRoleDlg(0)">${ic('plus')}เพิ่มบทบาท</button>${others.length ? `<select id="rcp" aria-label="คัดลอกจาก">${others.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button class="btn sm snd" onclick="spaCopyRoles()">คัดลอกบทบาทมาที่ซีซั่นนี้</button>` : ''}</div>
      <p class="muted" style="font-size:13px">ตั้งจำนวนที่นั่งของแต่ละบทบาทได้ (เว้นว่าง = ไม่จำกัด) · "บทบาทพิเศษ" เลือกได้เฉพาะคนที่ใช้โค้ดบทบาท</p>
      ${list.map(r => { const pct = r.capacity ? Math.min(100, Math.round(r.taken / r.capacity * 100)) : 0; return `<div class="plate ad-role"><div class="ad-rp" style="${safeUrl(r.img) ? `background-image:url('${safeUrl(r.img)}')` : ''}"></div><div style="flex:1;min-width:0"><div class="row"><b style="flex:1">${esc(r.name)}</b>${r.special ? '<span class="stat pending">พิเศษ</span>' : ''}</div><p class="muted" style="font-size:13px">${esc(r.description || '')}</p><div class="sp-bar"><i style="width:${pct}%"></i></div><small class="muted">${r.taken} / ${r.capacity ?? '∞'} ที่นั่ง</small><div class="cta"><button class="btn sm snd" onclick="spaRoleDlg(${r.id})">แก้ไข</button><button class="btn sm snd" onclick="spaRoleDel(${r.id})">ลบ</button></div></div></div>` }).join('') || '<p class="muted">ซีซั่นนี้ยังไม่มีบทบาท (ถ้าไม่มีบทบาท ผู้เล่นจะไม่ต้องเลือก)</p>'}`;
    },
    codes() {
      const st = c => { const n = Date.now(); if (!c.active) return ['ปิดอยู่', 'off']; if (c.starts_at && n < +new Date(c.starts_at)) return ['ยังไม่เริ่ม', 'wait']; if (c.ends_at && n > +new Date(c.ends_at)) return ['หมดเวลา', 'off']; if (c.max_uses != null && c.used >= c.max_uses) return ['ครบสิทธิ์', 'off']; return ['ใช้งานได้', 'on'] };
      return `<div class="ad-bar"><button class="btn pri snd" onclick="spaCodeDlg(0)">${ic('plus')}สร้างโค้ดใหม่</button></div>
      ${SP().codes.map(c => { const [l, k] = st(c); return `<div class="plate ad-code"><div class="row"><b class="code">${esc(c.code)}</b><button class="btn sm snd" data-c="${esc(c.code)}" onclick="copyText(this.dataset.c)">คัดลอก</button><span style="flex:1"></span><span class="chip ${k}">${l}</span></div>
        <p>${KINDS[c.kind]}${c.kind === 'discount' ? ` ${c.percent}%` : ''}${c.kind === 'role' ? ` · ${esc(roleName(c.role_id))}` : ''}</p>
        <small class="muted">ใช้แล้ว ${c.used}/${c.max_uses ?? '∞'} · ${when(c.starts_at, c.ends_at)}${c.season_id ? ' · ' + esc(seasonName(c.season_id)) : ' · ทุกซีซั่น'}${c.note ? ' · ' + esc(c.note) : ''}</small>
        <div class="cta"><button class="btn sm snd" onclick="spaCodeToggle(${c.id})">${c.active ? 'ปิดโค้ด' : 'เปิดโค้ด'}</button><button class="btn sm snd" onclick="spaCodeDlg(${c.id})">แก้ไข</button><button class="btn sm snd" onclick="spaCodeDel(${c.id})">ลบ</button></div></div>` }).join('') || '<p class="muted">ยังไม่มีโค้ด</p>'}`;
    },
    pay() {
      const pr = X().PR(), cfg = S.cfg.sp_pay || {};
      return `<div class="plate"><h3>ราคา (บาท)</h3>${X().ITEMS.map(([k, l]) => `<div class="ad-f"><label for="pr_${k}">${l}</label><input id="pr_${k}" type="number" min="0" max="100000" value="${pr[k]}"></div>`).join('')}<button class="btn pri snd" onclick="spaSavePrices()">บันทึกราคา</button></div>
        <div class="plate"><h3>ช่องทางชำระเงิน</h3><div class="ad-f"><label for="qr_pp">รูป QR พร้อมเพย์</label><input id="qr_pp" value="${esc(cfg.qr_promptpay || '')}" placeholder="ว่าง = ใช้รูปเดิมของเว็บ"></div>
        <div class="ad-f"><label for="qr_tm">รูป QR TrueMoney</label><input id="qr_tm" value="${esc(cfg.qr_truemoney || '')}" placeholder="ว่าง = ใช้รูปเดิมของเว็บ"></div>
        <div class="ad-f"><label for="pay_note">ข้อความถึงผู้เล่น</label><textarea id="pay_note" rows="3">${esc(cfg.note || '')}</textarea></div><button class="btn pri snd" onclick="spaSavePay()">บันทึกช่องทางชำระเงิน</button></div>`;
    },
    info() { return `<div class="cta" style="margin-bottom:10px"><button class="btn sm pri snd" onclick="spPost()">${ic('plus')}ประกาศใหม่ (หน้าหลัก Samphatsara)</button></div><h3>หน้าข้อมูล</h3>${jsonBox('sp_info', 'ข้อมูล', null, true)}` },
    prize() { return `<h3>เงินรางวัลลอตเตอรี่</h3>${jsonBox('sp_prize', 'เงินรางวัล', null, true)}` },
    images() { return `<div class="ad-bar"><button class="btn pri snd" onclick="spaUpload()">${ic('plus')}อัปโหลดรูป (เลือกได้หลายไฟล์)</button></div><p class="muted" style="font-size:13px">รูปที่อัปโหลดแล้วกด "คัดลอกลิงก์" ไปวางที่ไหนก็ได้ หรือใช้ปุ่มอัปโหลดในแต่ละฟอร์มได้เลย</p><div class="ad-img" id="imgGrid"><p class="muted">กำลังโหลด...</p></div>` }
  };
  window.spAdminView = () => {
    const t = bodies[at()] ? at() : 'overview';
    return `<h1 class="sp-h">หลังบ้าน Samphatsara</h1><div class="ad-tabs">${TABS.map(([k, l, i]) => `<a class="snd ${k === t ? 'on' : ''}" href="#samphatsara/admin/${k}">${ic(i)}<span>${l}</span></a>`).join('')}</div>${bodies[t]()}`;
  };
  window.spAdminInit = async () => {
    if (at() !== 'images') return;
    const grid = $('#imgGrid'); if (!grid) return;
    const { data, error } = await sb.storage.from('media').list('image', { limit: 80, sortBy: { column: 'created_at', order: 'desc' } });
    if (error || !data) { grid.innerHTML = '<p class="muted">โหลดคลังรูปไม่ได้</p>'; return }
    const files = data.filter(f => f.name && !f.name.endsWith('/'));
    grid.innerHTML = files.map(f => { const u = sb.storage.from('media').getPublicUrl('image/' + f.name).data.publicUrl; return `<div class="ad-im"><img src="${esc(u)}" alt="" loading="lazy"><div class="cta"><button class="btn sm snd" data-u="${esc(u)}" onclick="copyText(this.dataset.u)">คัดลอกลิงก์</button>${isCeo() ? `<button class="btn sm snd" data-n="${esc(f.name)}" onclick="spaImgDel(this.dataset.n)">ลบ</button>` : ''}</div></div>` }).join('') || '<p class="muted">ยังไม่มีรูป</p>';
  };

  /* ----- handlers ----- */
  window.spaSeason = id => { SP().as = +id; render(true) };
  window.spaFilter = f => { SP().af = f; render(true) };
  window.spaUpload = async () => { try { const us = await pickImage(true); if (us?.length) { toast(`อัปโหลดแล้ว ${us.length} รูป`); render(true); window.spAdminInit() } } catch (e) { toast(err(e)) } };
  window.spaImgDel = async n => { if (!confirm('ลบรูปนี้?')) return; const { error } = await sb.storage.from('media').remove(['image/' + n]); if (error) return toast(error.message); window.spAdminInit() };
  window.spaSavePrices = async () => {
    const rows = X().ITEMS.map(([k]) => ({ key: k, amount: Math.max(0, Math.min(100000, parseInt($('#pr_' + k).value, 10) || 0)) }));
    const { error } = await sb.from('sp_prices').upsert(rows); if (error) return fail(err(error)); await reload(); toast('บันทึกราคาแล้ว'); SFX.ok?.();
  };
  window.spaSavePay = async () => {
    const cfg = { ...(S.cfg.sp_pay || {}), qr_promptpay: safeUrl(v('qr_pp')) || '', qr_truemoney: safeUrl(v('qr_tm')) || '', note: ($('#pay_note').value || '').trim().slice(0, 300) };
    try { await cfgSet('sp_pay', cfg); toast('บันทึกแล้ว'); render(true) } catch (e) { fail(err(e)) }
  };
  /* roles */
  window.spaRoleDlg = id => {
    const r = SP().roles.find(x => x.id === id) || {};
    show(`<div class="dlg-h"><h3>${id ? 'แก้ไขบทบาท' : 'เพิ่มบทบาท'}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
      <div class="ad-f"><label for="rn">ชื่อบทบาท</label><input id="rn" maxlength="80" value="${esc(r.name || '')}" data-noup="1"></div>
      <div class="ad-f"><label for="rd">คำอธิบาย</label><textarea id="rd" rows="3" maxlength="500">${esc(r.description || '')}</textarea></div>
      <div class="ad-f"><label for="rc">จำนวนที่รับ (เว้นว่าง = ไม่จำกัด)</label><input id="rc" type="number" min="1" max="1000" value="${r.capacity ?? ''}"></div>
      <div class="ad-f"><label for="rimg">รูปบทบาท</label><input id="rimg" value="${esc(r.img || '')}" placeholder="ลิงก์รูป หรือกดอัปโหลด"></div>
      <label class="gb-chk"><input type="checkbox" id="rs" ${r.special ? 'checked' : ''}> บทบาทพิเศษ (เลือกได้เฉพาะผู้ที่ใช้โค้ดบทบาท)</label><br>
      <button class="btn pri snd" onclick="spaRoleSave(${id || 0})">บันทึก</button><p class="err" id="err"></p>`);
  };
  window.spaRoleSave = async id => {
    const name = v('rn'); if (!name) return fail('ใส่ชื่อบทบาท');
    const cap = parseInt(v('rc'), 10), row = { name, description: $('#rd').value.trim() || null, capacity: cap > 0 ? cap : null, img: safeUrl(v('rimg')) || null, special: $('#rs').checked };
    const q = id ? sb.from('sp_roles').update(row).eq('id', id) : sb.from('sp_roles').insert({ ...row, season_id: asid(), sort: SP().roles.filter(r => r.season_id === asid()).length });
    const { error } = await q; if (error) return fail(err(error)); dlg.close(); await reload(); toast('บันทึกแล้ว'); SFX.ok?.();
  };
  window.spaRoleDel = async id => { if (!confirm('ลบบทบาทนี้? (ใบสมัครที่เลือกไว้จะไม่มีบทบาท)')) return; const { error } = await sb.from('sp_roles').delete().eq('id', id); if (error) return toast(err(error)); await reload() };
  window.spaCopyRoles = async () => { const from = +$('#rcp').value; const { data, error } = await sb.rpc('sp_copy_roles', { p_from: from, p_to: asid() }); if (error) return toast(err(error)); toast(`คัดลอก ${data} บทบาทแล้ว`); await reload() };
  /* codes */
  const gen = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  window.spaCodeDlg = id => {
    const c = SP().codes.find(x => x.id === id) || {}, roles = SP().roles.filter(r => r.season_id === asid());
    show(`<div class="dlg-h"><h3>${id ? 'แก้ไขโค้ด' : 'สร้างโค้ดใหม่'}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
      <div class="ad-f"><label for="cn">โค้ด (A-Z 0-9 ขีด)</label><div class="row"><input id="cn" maxlength="32" value="${esc(c.code || '')}" style="text-transform:uppercase" data-noup="1"><button class="btn sm snd" type="button" onclick="$('#cn').value='${gen()}'">สุ่ม</button></div></div>
      <div class="ad-f"><label for="ck">สิทธิ์ที่ได้รับ</label><select id="ck" onchange="spaKind()">${Object.entries(KINDS).map(([k, l]) => `<option value="${k}" ${c.kind === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="ad-f" id="rowp"><label for="cp">ส่วนลด (%) 1-75</label><input id="cp" type="number" min="1" max="75" value="${c.percent ?? 10}"></div>
      <div class="ad-f" id="rowr"><label for="cr">บทบาทพิเศษที่ใช้ได้ (ซีซั่น ${esc(seasonName(asid()))})</label><select id="cr">${roles.map(r => `<option value="${r.id}" ${c.role_id === r.id ? 'selected' : ''}>${esc(r.name)}${r.special ? ' (พิเศษ)' : ''}</option>`).join('') || '<option value="">(ยังไม่มีบทบาท ไปสร้างก่อน)</option>'}</select></div>
      <div class="ad-2"><div class="ad-f"><label for="cs">เริ่มใช้ได้</label><input id="cs" type="datetime-local" value="${toLocal(c.starts_at)}"></div><div class="ad-f"><label for="ce">หมดเวลา</label><input id="ce" type="datetime-local" value="${toLocal(c.ends_at)}"></div></div>
      <div class="ad-f"><label for="cm">จำกัดจำนวนคนที่ใช้ได้ (เว้นว่าง = ไม่จำกัด)</label><input id="cm" type="number" min="1" value="${c.max_uses ?? ''}"></div>
      <div class="ad-f"><label for="cz">ใช้กับ</label><select id="cz"><option value="">ทุกซีซั่น</option><option value="${asid()}" ${c.season_id ? 'selected' : ''}>เฉพาะซีซั่น ${esc(seasonName(asid()))}</option></select></div>
      <div class="ad-f"><label for="cno">หมายเหตุ (ทีมงานเห็น)</label><input id="cno" maxlength="200" value="${esc(c.note || '')}" data-noup="1"></div>
      <button class="btn pri snd" onclick="spaCodeSave(${id || 0})">บันทึก</button><p class="err" id="err"></p>`);
    window.spaKind();
  };
  window.spaKind = () => { const k = $('#ck').value; $('#rowp').hidden = k !== 'discount'; $('#rowr').hidden = k !== 'role' };
  window.spaCodeSave = async id => {
    const code = v('cn').toUpperCase().replace(/\s/g, ''), kind = $('#ck').value;
    if (!/^[A-Z0-9_-]{3,32}$/.test(code)) return fail('โค้ดใช้ได้เฉพาะ A-Z 0-9 _ - ยาว 3-32 ตัว');
    const row = { code, kind, percent: kind === 'discount' ? Math.max(1, Math.min(75, parseInt($('#cp').value, 10) || 0)) : null, role_id: kind === 'role' ? (+$('#cr').value || null) : null, season_id: +$('#cz').value || null, starts_at: toIso($('#cs').value), ends_at: toIso($('#ce').value), max_uses: parseInt($('#cm').value, 10) > 0 ? parseInt($('#cm').value, 10) : null, note: v('cno') || null };
    if (kind === 'discount' && !row.percent) return fail('ใส่เปอร์เซ็นต์ส่วนลด 1-75');
    if (kind === 'role') { if (!row.role_id) return fail('เลือกบทบาท'); row.season_id = SP().roles.find(r => r.id === row.role_id)?.season_id || row.season_id }
    if (row.starts_at && row.ends_at && row.ends_at <= row.starts_at) return fail('เวลาหมดต้องอยู่หลังเวลาเริ่ม');
    const { error } = id ? await sb.from('sp_codes').update(row).eq('id', id) : await sb.from('sp_codes').insert(row);
    if (error) return fail(/duplicate|unique/i.test(error.message) ? 'มีโค้ดนี้อยู่แล้ว' : err(error));
    dlg.close(); await reload(); toast('บันทึกโค้ดแล้ว'); SFX.ok?.();
  };
  window.spaCodeToggle = async id => { const c = SP().codes.find(x => x.id === id); const { error } = await sb.from('sp_codes').update({ active: !c.active }).eq('id', id); if (error) return toast(err(error)); await reload() };
  window.spaCodeDel = async id => { if (!confirm('ลบโค้ดนี้?')) return; const { error } = await sb.from('sp_codes').delete().eq('id', id); if (error) return toast(err(error)); await reload() };
})();
