/* ===== stable.js v3.9 · crash recovery + safe mode. Loaded FIRST. =====
   If the browser tab crashed last time ("Aw, Snap!" / SIGILL / out of memory) or the device is weak,
   the site starts in SAFE MODE: no blur, no blend modes, no canvas effects, no animations. */
(() => {
  const H = document.documentElement, q = location.search;
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  const del = k => { try { localStorage.removeItem(k) } catch (e) {} };
  if (/[?&]safe=0/.test(q)) { set('le_safe', '0'); del('le_boot'); set('le_crash', '0') }
  if (/[?&]safe=1/.test(q)) set('le_safe', '1');
  let crashed = false;
  const b = +get('le_boot');
  if (b && Date.now() - b < 10 * 60 * 1000 && get('le_safe') !== '0') { crashed = true; set('le_crash', String((+get('le_crash') || 0) + 1)); set('le_safe', '1') }
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const on = get('le_safe') === '1' || (weak && get('le_safe') !== '0');
  /* the "page is alive" flag exists only while the page is visible; a crash leaves it behind */
  const alive = () => set('le_boot', String(Date.now())), gone = () => del('le_boot');
  alive();
  addEventListener('pagehide', gone);
  document.addEventListener('visibilitychange', () => document.hidden ? gone() : alive());
  window.SAFE = on;
  if (on) {
    H.classList.add('safe', 'calm');
    const s = document.createElement('style'); s.id = 'safecss';
    s.textContent = 'html.safe *,html.safe *::before,html.safe *::after{animation:none!important;transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;mix-blend-mode:normal!important;text-shadow:none!important;will-change:auto!important}' +
      'html.safe #bg,html.safe #comet,html.safe .scan,html.safe .orb,html.safe .idc-shine{display:none!important}' +
      'html.safe .idc{transform:none!important}html.safe .reveal,html.safe #view>*,html.safe .tx{opacity:1!important;transform:none!important}' +
      'html.safe #intro.out{display:none!important}html.safe dialog::backdrop{background:rgba(2,5,16,.85)}';
    document.head.append(s);
    document.addEventListener('DOMContentLoaded', () => document.body.classList.add('lite'));
  }
  window.toggleSafe = () => { set('le_safe', on ? '0' : '1'); del('le_boot'); location.reload() };
  document.addEventListener('DOMContentLoaded', () => {
    if (!crashed) return;
    const n = document.createElement('div'); n.id = 'safebar'; n.setAttribute('role', 'status');
    n.style.cssText = 'position:fixed;left:10px;right:10px;top:10px;z-index:9999;padding:12px 14px;border-radius:14px;background:#10204a;color:#fff;border:1px solid #e2c27a;font:14px/1.5 system-ui,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
    n.innerHTML = '<span style="flex:1;min-width:200px">หน้าเว็บเพิ่งล่มในครั้งก่อน ระบบจึงเปิด <b>โหมดปลอดภัย</b> (ลดเอฟเฟกต์) ให้อัตโนมัติ</span><button id="sbOff" style="padding:8px 14px;border-radius:10px;border:1px solid #fff;background:none;color:#fff;cursor:pointer">กลับโหมดปกติ</button><button id="sbOk" style="padding:8px 14px;border-radius:10px;border:0;background:#e2c27a;color:#1a1204;cursor:pointer">ตกลง</button>';
    document.body.append(n);
    n.querySelector('#sbOk').onclick = () => n.remove();
    n.querySelector('#sbOff').onclick = () => { set('le_safe', '0'); del('le_boot'); location.reload() };
    setTimeout(() => n.remove(), 15000);
  });
})();
