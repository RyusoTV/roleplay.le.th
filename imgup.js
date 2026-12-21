/* ===== imgup.js v3.11 · upload a picture FILE anywhere an image link is asked for ===== */
(() => {
  const TYPES = 'image/png,image/jpeg,image/webp,image/gif';
  /* copy into memory first (Android can revoke the original file), shrink big photos, then upload */
  async function prep(file) {
    const blob = new Blob([await file.arrayBuffer()], { type: file.type || 'application/octet-stream' });
    if (blob.type === 'image/gif' || blob.size < 1.2 * 1048576) return blob;
    try {
      const bm = await createImageBitmap(blob), k = Math.min(1, 1800 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, 'image/jpeg', .86)) || blob;
    } catch (e) { return blob }
  }
  window.uploadImg = async file => {
    if (!sb) throw new Error('ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์');
    if (!S.uid) throw new Error('ต้องเข้าสู่ระบบก่อนอัปโหลดรูป');
    const blob = await prep(file);
    if (isStaff() && window.uploadMedia) return window.uploadMedia(blob, 'image');   /* staff → media bucket */
    const type = await window.checkFile(blob, 'image');
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[type];
    const path = `${S.uid}/${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}.${ext}`;
    const { error } = await sb.storage.from('site-img').upload(path, blob, { contentType: type, cacheControl: '31536000' });
    if (error) throw new Error(error.message);
    return sb.storage.from('site-img').getPublicUrl(path).data.publicUrl;
  };
  /* open the file picker, upload, return the public URL(s) */
  window.pickImage = (multiple = false) => new Promise((res, rej) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = TYPES; i.multiple = !!multiple; i.style.display = 'none';
    i.onchange = async () => {
      try { const out = []; for (const f of [...i.files]) out.push(await window.uploadImg(f)); res(multiple ? out : out[0] || null) } catch (e) { rej(e) } finally { i.remove() }
    };
    i.oncancel = () => { i.remove(); res(null) };
    document.body.append(i); i.click();
  });
  const msg = e => { const m = String(e?.message || e); return /could not be read|permission/i.test(m) ? 'อ่านไฟล์ภาพไม่ได้ ลองเลือกภาพใหม่อีกครั้ง' : m };

  /* put an upload button next to any text box that is meant to hold a picture link */
  const IMG_RE = /(^|[^a-z])(img|image|cover|photo|picture|avatar|logo|banner|thumb|thumbnail|poster|qr|bg|background)([^a-z]|$)|รูป|ภาพ|พื้นหลัง|โลโก้/i;
  const labelOf = el => (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent) || el.closest('label')?.textContent || '';
  const wanted = el => el.tagName === 'INPUT' && ['text', 'url', ''].includes(el.type) && !el.dataset.noup && !el.dataset.up && IMG_RE.test([el.id, el.name, el.placeholder, labelOf(el)].join(' '));
  function enhance(el) {
    el.dataset.up = '1';
    const wrap = document.createElement('div'); wrap.className = 'upw';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn sm snd upbtn'; btn.textContent = 'อัปโหลดรูป';
    const th = document.createElement('img'); th.className = 'upth'; th.alt = ''; th.hidden = true;
    const sync = () => { const u = safeUrl(el.value); th.hidden = !u; if (u) th.src = u };
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = 'กำลังอัปโหลด...';
      try { const u = await window.pickImage(); if (u) { el.value = u; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); sync(); toast('อัปโหลดรูปแล้ว') } }
      catch (e) { toast(msg(e)) } finally { btn.disabled = false; btn.textContent = 'อัปโหลดรูป' }
    };
    el.addEventListener('input', sync);
    el.after(wrap); wrap.append(btn, th); sync();
  }
  let q = false;
  const scan = () => { q = false; document.querySelectorAll('input:not([data-up])').forEach(el => { if (wanted(el)) enhance(el) }) };
  new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(scan) } }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
