/* ===== projects.js · project list + full project pages (#p/<id>) + member profiles with history & links ===== */
(() => {
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'project';
  const DEF_MS = [{ t: 'วางแนวคิด', done: true }, { t: 'ร่างเนื้อหา', done: true }, { t: 'ผลิตต้นแบบ', done: false }, { t: 'เผยแพร่', done: false }];
  const projects = () => (Array.isArray(cfgOr('works')) ? cfgOr('works') : DEF.works).map((w, i) => ({
    ...w, id: w.id || slug(w.title) + '-' + i, progress: Math.max(0, Math.min(100, +w.progress || 0)),
    milestones: Array.isArray(w.milestones) && w.milestones.length ? w.milestones : DEF_MS
  }));
  window.projects = projects;
  const bg = (w) => safeUrl(w.cover) ? `background:url('${safeUrl(w.cover)}') center/cover` : 'background:linear-gradient(135deg,#1b2d6e,#070b1f)';

  /* ---------- works list ---------- */
  VIEWS.works = () => `<h2 class="sec reveal"><span class="k">Works</span>${t('works')}</h2>
    <div class="grid">${projects().map((w, i) => `<a class="plate proj-card reveal snd" href="#p/${esc(w.id)}" style="padding:0;overflow:hidden">
      <div style="aspect-ratio:16/9;${bg(w)};position:relative">
        <span style="position:absolute;left:16px;top:14px;font:500 11px var(--f-serif);letter-spacing:.2em;text-transform:uppercase;color:#cfe4ff">${esc(w.tag || '')}</span>
        <span style="position:absolute;right:14px;top:12px;color:var(--accent)">${ic(['book', 'project', 'layers', 'code', 'globe'][i % 5])}</span></div>
      <div style="padding:16px 18px 18px"><h3 style="font:600 18px var(--f-body)">${esc(w.title)}</h3>
        <p class="muted" style="font-size:13px">${esc(w.body || '')}</p>
        <div class="bar"><b style="width:${w.progress}%"></b></div>
        <div class="row" style="justify-content:space-between;font-size:12px"><span class="muted">ความคืบหน้า</span><b>${w.progress}%</b></div></div></a>`).join('') || `<p class="muted">${t('no_news')}</p>`}</div>
    <h2 class="sec reveal"><span class="k">Shop</span>${t('nav_shop') || 'สินค้า'}</h2>
    <div class="plate reveal"><p class="muted">${t('shop_empty')}</p></div>`;

  /* ---------- project page: a full page of its own inside the app ---------- */
  VIEWS.project = (id) => {
    const w = projects().find(x => x.id === id);
    if (!w) return `<div class="plate reveal"><p class="muted">ไม่พบโปรเจคนี้</p><br><a class="btn sm" href="#works">${ic('book')}กลับไปผลงาน</a></div>`;
    const done = w.milestones.filter(m => m.done).length, site = safeUrl(w.site);
    const gallery = (Array.isArray(w.gallery) ? w.gallery : []).map(safeUrl).filter(Boolean);
    return `<a class="btn sm snd reveal" href="#works" style="margin-bottom:12px">${ic('book')}ผลงานทั้งหมด</a>
      <div class="proj-hero">
        <div class="reveal"><span class="role">${esc(w.tag || '')}</span>
          <h1 style="font:700 clamp(28px,4.4vw,44px)/1.25 var(--f-body);margin:6px 0 10px">${esc(w.title)}</h1>
          <p style="color:#c9d6f5;white-space:pre-wrap">${esc(w.body || '')}</p>
          <div class="cta" style="margin-top:18px">
            ${site ? `<a class="btn pri snd" href="${site}" target="_blank" rel="noopener noreferrer">${ic('globe')}เข้าสู่เว็บไซต์โปรเจค</a>` : ''}
            <button class="btn snd" onclick="window.shareSite()">${ic('share')}แชร์</button>
          </div></div>
        <div class="cover-mini reveal"><div style="position:absolute;inset:0;${bg(w)}"></div>${safeUrl(w.cover) ? '' : `<span style="position:relative">${esc(w.title)}</span>`}</div>
      </div>
      <h2 class="sec reveal"><span class="k">Progress</span>${w.progress}% · ${done}/${w.milestones.length}</h2>
      <div class="plate reveal"><div class="bar" style="height:10px;background:var(--line);border-radius:10px;overflow:hidden"><b style="width:${w.progress}%;height:100%;display:block;background:linear-gradient(90deg,var(--accent2),var(--accent));box-shadow:0 0 14px var(--accent);transition:width 1.6s var(--ease)"></b></div>
        <ol class="milestones" style="margin-top:22px">${w.milestones.map(m => `<li class="${m.done ? 'done' : ''} reveal"><b>${esc(m.t)}</b><br><span style="font-size:12px">${m.done ? 'เสร็จแล้ว' : 'กำลังดำเนินการ'}</span></li>`).join('')}</ol></div>
      ${gallery.length ? `<h2 class="sec reveal"><span class="k">Gallery</span>แกลเลอรี</h2><div class="gallery">${gallery.map(g => `<img src="${g}" alt="" loading="lazy">`).join('')}</div>` : ''}`;
  };

  /* ---------- member profile dialog: history + contact links ---------- */
  window.memberDlg = (uid) => {
    const p = S.prof.find(x => x.id === uid); if (!p) return;
    const links = (Array.isArray(p.links) ? p.links : []).map(l => ({ name: String(l.name || 'ลิงก์').slice(0, 30), url: safeUrl(l.url) })).filter(l => l.url);
    SFX.open();
    show(`<div class="dlg-h"><h3>${esc(p.display_name)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
      <div class="row" style="margin-bottom:12px">${avatar(p)}<div><span class="role ${p.role}">${roleTxt(p.role)}</span><br><time>เป็นสมาชิกตั้งแต่ ${new Date(p.created_at).toLocaleDateString(lang)}</time></div></div>
      ${p.bio ? `<p style="margin-bottom:12px">${esc(p.bio)}</p>` : ''}
      <h3 style="font:600 15px var(--f-body);margin:10px 0 4px">ประวัติ</h3>
      <p class="muted" style="white-space:pre-wrap;font-size:14px">${esc(p.history || 'ยังไม่มีประวัติ')}</p>
      <h3 style="font:600 15px var(--f-body);margin:14px 0 4px">ช่องทางติดต่อ</h3>
      <div class="links-row">${links.map(l => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${ic('globe')}${esc(l.name)}</a>`).join('') || '<span class="muted">ยังไม่มีช่องทาง</span>'}</div>`);
  };
  document.addEventListener('click', e => {
    const card = e.target.closest?.('[data-uid]'); if (card) window.memberDlg(card.dataset.uid);
  });

  /* ---------- account: edit history + links (own profile only; DB limits length) ---------- */
  VIEWS.account = () => {
    if (!S.me) return `<h2 class="sec reveal"><span class="k">Account</span>${t('account')}</h2>
      <div class="plate reveal" style="max-width:520px"><p class="muted" style="margin-bottom:16px">เข้าสู่ระบบเพื่อจัดการโปรไฟล์และช่องทางติดต่อของคุณ</p>
      <div class="cta"><button class="btn pri snd" onclick="authDlg('login')">${ic('user')}${t('login')}</button><button class="btn snd" onclick="authDlg('signup')">${t('signup')}</button></div></div>`;
    const m = S.me, links = JSON.stringify(Array.isArray(m.links) ? m.links : [], null, 2);
    return `<h2 class="sec reveal"><span class="k">Account</span>${t('account')}</h2>
      <div class="plate reveal" style="max-width:600px"><div class="row">${avatar(m)}<div><b>${esc(m.display_name)}</b><br><span class="role ${m.role}">${roleTxt(m.role)}</span></div></div><br>
      ${field('dn', t('dname'), 'text', m.display_name)}${field('av', t('avatar'), 'url', m.avatar_url || '')}
      <label for="bi">${t('bio')}</label><textarea id="bi" rows="2">${esc(m.bio || '')}</textarea>
      <label for="hi">ประวัติ (สูงสุด 2000 ตัว)</label><textarea id="hi" rows="4">${esc(m.history || '')}</textarea>
      <label for="lk">ช่องทางติดต่อ (JSON: [{"name":"Discord","url":"https://..."}])</label><textarea id="lk" rows="4" style="font-family:ui-monospace,monospace;font-size:12px">${esc(links)}</textarea>
      <div class="cta"><button class="btn pri snd" onclick="saveProf2()">${t('save')}</button><button class="btn snd" onclick="logout()">${ic('lock')}${t('logout')}</button></div>
      <p class="err" id="err"></p></div>`;
  };
  window.saveProf2 = async () => {
    let links; try { links = JSON.parse(v('lk') || '[]') } catch (e) { return fail('ช่องทางติดต่อต้องเป็น JSON') }
    if (!Array.isArray(links) || links.length > 12) return fail('ช่องทางติดต่อต้องเป็นรายการไม่เกิน 12 รายการ');
    links = links.map(l => ({ name: String(l.name || '').slice(0, 30), url: safeUrl(l.url) })).filter(l => l.name && l.url);
    const hist = v('hi'); if (hist.length > 2000) return fail('ประวัติยาวเกิน 2000 ตัว');
    const { error } = await sb.from('profiles').update({ display_name: v('dn'), avatar_url: safeUrl(v('av')) || null, bio: v('bi') || null, history: hist || null, links }).eq('id', S.uid);
    if (error) return fail(error.message);
    await load(); render(); SFX.ok(); toast(t('saved'));
  };
})();
