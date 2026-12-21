/* ===== admin.js v3.11 · backstage editors as ordinary forms (no JSON needed). Code view is still available. ===== */
(() => {
  const h = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v) } c.flat().forEach(x => x != null && e.append(x.nodeType ? x : document.createTextNode(x))); return e };
  const LBL = { title: 'หัวข้อ', name: 'ชื่อ', body: 'รายละเอียด', img: 'รูปภาพ', image: 'รูปภาพ', cover: 'รูปปก', tag: 'หมวด', progress: 'ความคืบหน้า (%)', link: 'ลิงก์', url: 'ลิงก์', icon: 'ไอคอน', price: 'ราคา', desc: 'คำอธิบาย', level: 'ระดับ (%)', value: 'ข้อมูล', note: 'หมายเหตุ', unit: 'หน่วยเงินรางวัล', qr: 'รูป QR', promptpay: 'เลขพร้อมเพย์', accName: 'ชื่อบัญชี', p1: 'รางวัลที่ 1', p2: 'รางวัลที่ 2', p3: 'รางวัลที่ 3', f3: 'เลขหน้า 3 ตัว', f2: 'เลขหน้า 2 ตัว', l3: 'เลขท้าย 3 ตัว', l2: 'เลขท้าย 2 ตัว', nextAt: 'วันเวลาถัดไป', th: 'ภาษาไทย', en: 'English', text: 'ข้อความ', label: 'ป้ายชื่อ', sub: 'ข้อความรอง', subtitle: 'ข้อความรอง', logo: 'โลโก้', banner: 'แบนเนอร์', bg: 'ภาพพื้นหลัง' };
  const IMGK = /^(img|image|cover|photo|picture|avatar|logo|banner|thumb|thumbnail|poster|qr|bg|background)$|(_|^)(img|image|qr|cover|logo|banner|photo)$/i;
  const LINKK = /(^|_)(url|link|href)$/i, LONGK = /(body|desc|text|note|history|content|about|bio)/i;
  const iconNames = () => Object.keys(typeof P !== 'undefined' ? P : {});
  const label = k => LBL[k] || k;
  const blank = v => Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : '';
  const toLocal = iso => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` };

  function imageField(get, set) {
    const inp = h('input', { type: 'text', placeholder: 'ลิงก์รูป หรือกดอัปโหลด', value: get() || '', 'data-noup': '1' });
    const th = h('img', { class: 'upth', alt: '', hidden: true });
    const sync = () => { const u = safeUrl(inp.value); th.hidden = !u; if (u) th.src = u };
    inp.oninput = () => { set(inp.value.trim()); sync() };
    const btn = h('button', { type: 'button', class: 'btn sm snd upbtn', onclick: async () => {
      btn.disabled = true; btn.textContent = 'กำลังอัปโหลด...';
      try { const u = await window.pickImage(); if (u) { inp.value = u; set(u); sync(); toast('อัปโหลดรูปแล้ว') } } catch (e) { toast(String(e.message || e)) } finally { btn.disabled = false; btn.textContent = 'อัปโหลดรูป' }
    } }, 'อัปโหลดรูป');
    const clr = h('button', { type: 'button', class: 'btn sm snd', onclick: () => { inp.value = ''; set(''); sync() } }, 'ลบรูป');
    sync(); return h('div', { class: 'gb-img' }, th, h('div', { class: 'gb-imgc' }, inp, h('div', { class: 'cta' }, btn, clr)));
  }
  function leaf(key, val, set) {
    if (typeof val === 'boolean') return h('label', { class: 'gb-chk' }, h('input', { type: 'checkbox', checked: val, onchange: e => set(e.target.checked) }), ' เปิดใช้');
    if (typeof val === 'number') return h('input', { type: 'number', value: val, oninput: e => set(e.target.value === '' ? 0 : Number(e.target.value)) });
    if (IMGK.test(key)) return imageField(() => val, set);
    if (key === 'icon' && iconNames().length) { const sel = h('select', { onchange: e => set(e.target.value) }, h('option', { value: '' }, '(ไม่มี)'), ...iconNames().map(n => h('option', { value: n, selected: n === val }, n))); return sel }
    if (key === 'nextAt') return h('input', { type: 'datetime-local', value: toLocal(val), oninput: e => set(e.target.value ? new Date(e.target.value).toISOString() : '') });
    if (LONGK.test(key) || String(val).length > 80 || /\n/.test(val)) return h('textarea', { rows: 4, oninput: e => set(e.target.value) }, val ?? '');
    return h('input', { type: LINKK.test(key) ? 'url' : 'text', value: val ?? '', inputmode: LINKK.test(key) ? 'url' : null, oninput: e => set(e.target.value), 'data-noup': '1' });
  }
  function node(key, val, set, tpl, depth = 0) {
    if (Array.isArray(val)) {
      const objs = val.length ? val.every(x => x && typeof x === 'object' && !Array.isArray(x)) : (tpl && typeof tpl[0] === 'object');
      const box = h('div', { class: 'gb-list' }); const sample = () => blank(val[0] ?? tpl?.[0] ?? '');
      const draw = () => {
        box.replaceChildren(...val.map((it, i) => {
          const mv = d => () => { const j = i + d; if (j < 0 || j >= val.length) return; [val[i], val[j]] = [val[j], val[i]]; set(val); draw() };
          const head = h('div', { class: 'gb-ih' }, h('b', {}, `${label(key)} #${i + 1}${objs && it && (it.title || it.name) ? ' · ' + (it.title || it.name) : ''}`), h('span', { class: 'gb-sp' }),
            h('button', { type: 'button', class: 'btn sm snd', onclick: mv(-1), 'aria-label': 'ขึ้น' }, '▲'), h('button', { type: 'button', class: 'btn sm snd', onclick: mv(1), 'aria-label': 'ลง' }, '▼'),
            h('button', { type: 'button', class: 'btn sm snd', onclick: () => { if (confirm('ลบรายการนี้?')) { val.splice(i, 1); set(val); draw() } } }, 'ลบ'));
          const body = objs ? node(key, it, v => { val[i] = v; set(val) }, tpl?.[0], depth + 1) : leaf(key, it, v => { val[i] = v; set(val) });
          return h('div', { class: 'gb-item' }, head, body);
        }), h('button', { type: 'button', class: 'btn sm pri snd', onclick: () => { val.push(sample()); set(val); draw() } }, '+ เพิ่มรายการ'));
      };
      draw(); return box;
    }
    if (val && typeof val === 'object') {
      return h('div', { class: 'gb-obj' }, ...Object.keys(val).map(k => {
        const v = val[k], setk = x => { val[k] = x; set(val) };
        const complex = v && typeof v === 'object';
        return h('div', { class: 'gb-f' + (complex ? ' cx' : '') }, h('label', {}, label(k)), node(k, v, setk, tpl?.[k], depth + 1));
      }));
    }
    return leaf(key, val, set);
  }
  const clean = (k, v) => Array.isArray(v) ? v.map(x => clean(k, x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, (typeof b === 'string' && (IMGK.test(a) || LINKK.test(a))) ? (b ? (safeUrl(b) || '') : '') : clean(a, b)])) : v;

  window.jsonBox = (key, lbl, tpl, page) => {
    const cur = S.cfg[key] ?? DEF[key] ?? [];
    return `<div class="gb" data-gb="${esc(key)}" ${page ? 'data-page="1"' : ''}><div class="gb-ui"></div><textarea id="ta-${esc(key)}" class="gb-code" hidden rows="12" style="font-family:ui-monospace,monospace;font-size:12px">${esc(JSON.stringify(cur, null, 2))}</textarea><div class="gb-bar"></div></div>`;
  };
  function mount(root) {
    root.dataset.m = '1';
    const key = root.dataset.gb, page = !!root.dataset.page, ta = root.querySelector('textarea'), ui = root.querySelector('.gb-ui'), bar = root.querySelector('.gb-bar');
    let st; try { st = JSON.parse(ta.value) } catch (e) { st = [] }
    let code = false;
    const tpl = (() => { try { return JSON.parse((typeof TAB_TPL !== 'undefined' ? TAB_TPL : {})[key] || 'null') } catch (e) { return null } })() ?? (Array.isArray(DEF[key]) ? DEF[key] : null);
    const draw = () => { ui.replaceChildren(node(key, st, v => { st = v }, tpl)) };
    const sync = () => { ta.value = JSON.stringify(clean(key, st), null, 2) };
    const save = async () => {
      if (code) { try { st = JSON.parse(ta.value) } catch (e) { return fail('รูปแบบโค้ดไม่ถูกต้อง') } } else sync();
      if (page) { const v = JSON.parse(ta.value); if (JSON.stringify(v).length > 18000) return fail('ข้อมูลยาวเกินไป'); await cfgSet(key, v); SFX.ok?.(); toast('บันทึกแล้ว'); window.render?.(true) }
      else window.saveJson(key);
    };
    const toggle = h('button', { type: 'button', class: 'btn sm snd', onclick: () => { if (code) { try { st = JSON.parse(ta.value) } catch (e) { return fail('รูปแบบโค้ดไม่ถูกต้อง') } code = false; ta.hidden = true; ui.hidden = false; draw(); toggle.textContent = 'โหมดโค้ด (ขั้นสูง)' } else { sync(); code = true; ta.hidden = false; ui.hidden = true; toggle.textContent = 'กลับไปโหมดฟอร์ม' } } }, 'โหมดโค้ด (ขั้นสูง)');
    bar.append(h('div', { class: 'cta' }, h('button', { type: 'button', class: 'btn pri snd', onclick: save }, 'บันทึก'), h('button', { type: 'button', class: 'btn snd', onclick: () => { if (confirm('คืนค่าเริ่มต้น?')) (page ? cfgSet(key, DEF[key] ?? null).then(() => window.render?.(true)) : window.resetJson(key)) } }, 'คืนค่าเริ่มต้น'), toggle));
    draw();
  }
  const scan = () => document.querySelectorAll('[data-gb]:not([data-m])').forEach(mount);
  let q = false; new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; scan() }) } }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
