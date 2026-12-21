/* NationsForum [RolePlay] */
(() => {
const MENU = { home: 'หน้าหลัก', info: 'ข้อมูล', rules: 'กฎระเบียบ', joint: 'โปรเจคร่วม', works: 'ผลงาน', violation: 'โปรเจคที่มีความผิด', blacklist: 'บัญชีดำ' };
const ROLES = { ceo_le: 'CEO LuminaEther', ceo_rp: 'CEO Project RP', admin_rp: 'ADMIN Project RP', staff_le: 'Staff LuminaEther' };
const RANK = { ceo_le: 4, ceo_rp: 3, admin_rp: 2, staff_le: 1 };
const ST = { rules: ['อัตโนมัติ', 'ร่าง', 'พักการใช้', 'แก้ไขอยู่', 'ยกเลิก'], joint: ['กำลังดำเนินการ', 'เปิดรับ', 'พักโปรเจค', 'เสร็จสิ้น'], works: ['เผยแพร่แล้ว', 'กำลังจัดทำ'], violation: ['กำลังตรวจสอบ', 'มีความผิด', 'ระงับโปรเจค', 'พ้นความผิด'], blacklist: ['ถาวร', 'ชั่วคราว', 'อุทธรณ์อยู่', 'พ้นบัญชีดำ'], info: ['ปกติ'] };
let items = [], roles = [], cat = '', err = '';
const myRoles = () => { if (isCeo()) return 'ceo_le'; return roles.find(r => r.user_id === S.uid)?.role || (isStaff() ? 'staff_le' : '') };
const rank = () => RANK[myRoles()] || 0;
const can = () => rank() >= 1;
const team = () => S.prof.filter(p => !p.banned).map(p => [p, p.role === 'ceo' ? 'ceo_le' : roles.find(r => r.user_id === p.id)?.role || (p.role === 'staff' ? 'staff_le' : '')]).filter(x => x[1]);
const today = () => new Date().toLocaleDateString('en-CA');
const th = d => d ? new Date(d + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'medium' }) : '-';
const status = x => x.status !== 'อัตโนมัติ' ? x.status : x.effective_date && x.effective_date > today() ? 'รอบังคับใช้' : x.end_date && x.end_date < today() ? 'สิ้นสุดแล้ว' : 'บังคับใช้อยู่';
const card = x => `<article class="plate nf-card"><div class="nf-head"><h3>${esc(x.title)}</h3><span class="nf-st" data-s="${esc(status(x))}">${esc(status(x))}</span></div>
  <p class="muted">${esc(x.category || 'ทั่วไป')}</p><p class="nf-body">${esc(x.detail)}</p>
  ${x.penalty ? `<p><b>บทลงโทษ / เหตุผล:</b> ${esc(x.penalty)}</p>` : ''}
  <dl><dt>${x.section === 'rules' ? 'ตั้งเมื่อ' : 'วันที่บันทึก'}</dt><dd>${th(x.set_date)}</dd><dt>บังคับใช้ / เริ่ม</dt><dd>${th(x.effective_date)}</dd><dt>สิ้นสุด</dt><dd>${x.end_date ? th(x.end_date) : 'ไม่กำหนด'}</dd></dl>
  ${can(x.section) ? `<button class="btn sm" onclick="NF.edit('${x.section}','${x.id}')">แก้ไข</button> <button class="btn sm" onclick="NF.del('${x.id}')">ลบ</button>` : ''}</article>`;
function view() {
  const sub = MENU[route().split('/')[1]] ? route().split('/')[1] : 'home';
  const tabs = `<nav class="nf-tabs">${Object.entries(MENU).map(([k, v]) => `<a class="btn sm ${k === sub ? 'pri' : ''}" href="#nf/${k}">${v}</a>`).join('')}</nav>`;
  let body = '';
  if (sub === 'home') {
    body = `<div class="nf-grid">${['rules', 'joint', 'works', 'violation', 'blacklist'].map(k => `<a class="plate" href="#nf/${k}"><b class="nf-num">${items.filter(x => x.section === k).length}</b>${MENU[k]}</a>`).join('')}</div>
      <div class="plate"><h3>ผู้ดูแล NationsForum</h3>${team().map(([p, r]) => `<p>${esc(p.display_name)} : ${ROLES[r]}</p>`).join('') || '<p class="muted">ยังไม่มีการแต่งตั้ง</p>'}
      ${rank() >= 3 ? '<button class="btn sm pri" onclick="NF.roleDlg()">แต่งตั้ง / ถอดยศ</button>' : ''}</div>`;
  } else {
    const all = items.filter(x => x.section === sub), cats = [...new Set(all.map(x => x.category || 'ทั่วไป'))];
    const c = cats.includes(cat) ? cat : '';
    body = `${can(sub) ? `<button class="btn pri" onclick="NF.edit('${sub}')">เพิ่มใน${MENU[sub]}</button>` : ''}
      ${cats.length > 1 ? `<div class="nf-tabs">${['', ...cats].map((k, i) => `<button class="btn sm ${k === c ? 'pri' : ''}" onclick="NF.cat(${i})">${k ? esc(k) : 'ทุกหมวดหมู่'}</button>`).join('')}</div>` : ''}
      ${all.filter(x => !c || (x.category || 'ทั่วไป') === c).map(card).join('') || '<div class="plate muted">ยังไม่มีรายการ</div>'}`;
  }
  return `<h2 class="sec">NationsForum [RolePlay]</h2>${tabs}${err ? `<div class="plate">${esc(err)}</div>` : ''}${body}`;
}
async function load() {
  if (!sb) return;
  const [a, b] = await Promise.all([sb.from('nf_items').select('*').order('created_at', { ascending: false }), sb.from('nf_roles').select('*')]);
  err = a.error || b.error ? 'โหลด NationsForum ไม่ได้ ถ้าเพิ่งติดตั้ง ให้รัน supabase-v10-nationsforum.sql ใน Supabase' : '';
  items = a.data || []; roles = b.data || [];
  if (route().startsWith('nf')) render();
}
const opt = (list, v) => list.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('');
const val = id => document.getElementById(id).value.trim();
const done = async q => { const { error } = await q; if (error) return fail(error.message); dlg.close(); await load(); toast('บันทึกแล้ว') };
window.NF = {
  cat(i) { const s = route().split('/')[1]; cat = ['', ...new Set(items.filter(x => x.section === s).map(x => x.category || 'ทั่วไป'))][i]; render() },
  edit(section, id) {
    const x = items.find(i => i.id === id) || { set_date: today(), status: ST[section][0] };
    show(`<h3>${MENU[section]}</h3>${field('nt', 'หัวข้อ', 'text', x.title || '')}${field('nc', 'หมวดหมู่', 'text', x.category || '')}
      <label for="nd">รายละเอียด</label><textarea id="nd" rows="5">${esc(x.detail || '')}</textarea>${field('np', 'บทลงโทษ / เหตุผล (ถ้ามี)', 'text', x.penalty || '')}
      ${field('n1', 'ตั้งเมื่อ', 'date', x.set_date || '')}${field('n2', 'บังคับใช้ / เริ่ม', 'date', x.effective_date || '')}${field('n3', 'สิ้นสุด (เว้นว่างได้)', 'date', x.end_date || '')}
      <label for="ns">สถานะ</label><select id="ns">${opt(ST[section].map(s => [s, s]), x.status)}</select>
      <button class="btn pri" onclick="NF.save('${section}','${id || ''}')">บันทึก</button> <button class="btn" onclick="dlg.close()">ยกเลิก</button>`);
  },
  save(section, id) {
    if (!val('nt')) return fail('กรุณาใส่หัวข้อ');
    const row = { section, title: val('nt'), category: val('nc'), detail: val('nd'), penalty: val('np'), set_date: val('n1') || null, effective_date: val('n2') || null, end_date: val('n3') || null, status: val('ns') };
    return done(id ? sb.from('nf_items').update(row).eq('id', id) : sb.from('nf_items').insert(row));
  },
  del(id) { if (confirm('ลบรายการนี้?')) return sb.from('nf_items').delete().eq('id', id).then(r => r.error ? toast(r.error.message) : load()) },
  roleDlg() {
    const list = Object.entries(ROLES).filter(([k]) => rank() === 4 || k === 'admin_rp');
    show(`<h3>แต่งตั้งยศ</h3>${field('ru', 'ชื่อผู้ใช้ (username)')}<label for="rr">ยศ</label><select id="rr">${opt([...list, ['', 'ถอดยศ']], '')}</select>
      <button class="btn pri" onclick="NF.setRole()">บันทึก</button> <button class="btn" onclick="dlg.close()">ยกเลิก</button>`);
  },
  setRole() { return done(sb.rpc('nf_set_role', { uname: val('ru'), new_role: val('rr') })).then(() => window.load?.()) }
};
window.VIEWS.nf = view;
load();
if (sb) {
  sb.auth.onAuthStateChange(() => setTimeout(load, 300));
  sb.channel('nf').on('postgres_changes', { event: '*', schema: 'public', table: 'nf_items' }, load).on('postgres_changes', { event: '*', schema: 'public', table: 'nf_roles' }, load).subscribe();
}
})();
