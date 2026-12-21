/* Samphatsara: กฎระเบียบ */
(() => {
const ST = ['อัตโนมัติ', 'ร่าง', 'พักการใช้', 'แก้ไขอยู่', 'ยกเลิก'];
let rows = [], cat = '', err = '';
const today = () => new Date().toLocaleDateString('en-CA');
const th = d => d ? new Date(d + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'medium' }) : '-';
const status = x => x.status !== 'อัตโนมัติ' ? x.status : x.effective_date && x.effective_date > today() ? 'รอบังคับใช้' : x.end_date && x.end_date < today() ? 'สิ้นสุดแล้ว' : 'บังคับใช้อยู่';
const cats = () => ['', ...new Set(rows.map(x => x.category || 'ทั่วไป'))];
const val = id => document.getElementById(id).value.trim();
async function load() {
  if (!sb) return;
  const r = await sb.from('sp_rules').select('*').order('category').order('id');
  err = r.error ? 'โหลดกฎระเบียบไม่ได้ ถ้าเพิ่งติดตั้ง ให้รัน supabase-v12-sp-rules.sql' : ''; rows = r.data || [];
  if (route().startsWith('samphatsara/rules')) render();
}
window.spRulesView = () => {
  const c = cats().includes(cat) ? cat : '';
  return `<h1 class="sp-h">กฎระเบียบ</h1>${isStaff() ? '<button class="btn sm pri" onclick="SPR.edit()">เพิ่มกฎ</button>' : ''}
  ${err ? `<div class="plate">${esc(err)}</div>` : ''}
  ${cats().length > 2 ? `<div class="nf-tabs">${cats().map((k, i) => `<button class="btn sm ${k === c ? 'pri' : ''}" onclick="SPR.cat(${i})">${k ? esc(k) : 'ทุกหมวดหมู่'}</button>`).join('')}</div>` : ''}
  ${rows.filter(x => !c || (x.category || 'ทั่วไป') === c).map(x => `<article class="plate nf-card"><div class="nf-head"><h3>${esc(x.title)}</h3><span class="nf-st">${esc(status(x))}</span></div>
    <p class="muted">${esc(x.category || 'ทั่วไป')}</p><p class="nf-body">${esc(x.detail)}</p>${x.penalty ? `<p><b>บทลงโทษ:</b> ${esc(x.penalty)}</p>` : ''}
    <dl><dt>ตั้งเมื่อ</dt><dd>${th(x.set_date)}</dd><dt>บังคับใช้</dt><dd>${th(x.effective_date)}</dd><dt>สิ้นสุด</dt><dd>${x.end_date ? th(x.end_date) : 'ไม่กำหนด'}</dd></dl>
    ${isStaff() ? `<button class="btn sm" onclick="SPR.edit(${x.id})">แก้ไข</button> <button class="btn sm" onclick="SPR.del(${x.id})">ลบ</button>` : ''}</article>`).join('') || '<div class="plate muted">ยังไม่มีกฎระเบียบ</div>'}`;
};
window.SPR = {
  cat(i) { cat = cats()[i]; render() },
  edit(id) {
    const x = rows.find(r => r.id === id) || { set_date: today(), status: ST[0] };
    show(`<h3>กฎระเบียบ Samphatsara</h3>${field('rt', 'หัวข้อ', 'text', x.title || '')}${field('rc', 'หมวดหมู่', 'text', x.category || '')}
      <label for="rd">รายละเอียด</label><textarea id="rd" rows="5">${esc(x.detail || '')}</textarea>${field('rp', 'บทลงโทษ', 'text', x.penalty || '')}
      ${field('r1', 'ตั้งเมื่อ', 'date', x.set_date || '')}${field('r2', 'บังคับใช้', 'date', x.effective_date || '')}${field('r3', 'สิ้นสุด (เว้นว่างได้)', 'date', x.end_date || '')}
      <label for="rs">สถานะ</label><select id="rs">${ST.map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="btn pri" onclick="SPR.save(${id || 0})">บันทึก</button> <button class="btn" onclick="dlg.close()">ยกเลิก</button>`);
  },
  async save(id) {
    if (!val('rt')) return fail('กรุณาใส่หัวข้อ');
    const row = { title: val('rt'), category: val('rc'), detail: val('rd'), penalty: val('rp'), set_date: val('r1') || null, effective_date: val('r2') || null, end_date: val('r3') || null, status: val('rs') };
    const { error } = await (id ? sb.from('sp_rules').update(row).eq('id', id) : sb.from('sp_rules').insert(row));
    if (error) return fail(error.message);
    dlg.close(); await load(); toast('บันทึกแล้ว');
  },
  async del(id) { if (!confirm('ลบกฎนี้?')) return; const { error } = await sb.from('sp_rules').delete().eq('id', id); if (error) return toast(error.message); load() }
};
load();
if (sb) {
  sb.auth.onAuthStateChange(() => setTimeout(load, 300));
  sb.channel('sp-rules').on('postgres_changes', { event: '*', schema: 'public', table: 'sp_rules' }, load).subscribe();
}
})();
