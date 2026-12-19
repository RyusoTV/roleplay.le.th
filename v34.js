/* ===== v34.js · shop, team page, social drawer, editable texts, text animation, auto lite mode ===== */
(() => {
  const RM2 = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const D = window.DEF;
  Object.assign(D, {
    shop: [{ name: 'ชื่อสินค้า', price: '฿0', status: 'soon', img: '', desc: 'รายละเอียดสินค้า', link: '' }],
    sp_info: [{ title: 'หัวข้อข้อมูล', body: 'รายละเอียดที่ทีมงานต้องการแจ้งผู้เล่น', img: '' }],
    sp_pay: { qr: '', promptpay: '', accName: '', prices: { v: 5, server: 20, skill: 10, addon_shop: 10, addon_ai: 15 }, note: '' },
    sp_prize: { unit: 'เหรียญ', p1: 1000000, p2: 500000, p3: 100000, f3: 20000, f2: 10000, l3: 20000, l2: 5000 },
    contacts: [],
    texts: { th: { hero_btn1: T.th.hero_btn1, hero_btn2: T.th.hero_btn2, news: T.th.news }, en: { hero_btn1: T.en.hero_btn1, hero_btn2: T.en.hero_btn2, news: T.en.news } }
  });

  /* every UI text in app.js T{} can be overridden from backstage: site_config.texts = { th:{key:text}, en:{key:text} } */
  const applyTexts = () => {
    const x = S.cfg.texts; if (!x || typeof x !== 'object') return;
    for (const l of ['th', 'en']) if (x[l] && typeof x[l] === 'object') for (const k in x[l]) if (k !== '__proto__' && typeof x[l][k] === 'string') T[l][k] = x[l][k].slice(0, 300);
  };
  const origRender = window.render;
  window.render = a => { applyTexts(); origRender(a) };

  /* drawer: Social row opens each link directly */
  window.drawerItem = (m, cur) => m.id === 'social'
    ? `<div class="soc"><span class="st">${esc(label(m))}</span><small>SOCIAL</small><div class="soc-l">${arr('links').map(l => { const u = safeUrl(l.url); return u ? `<a class="snd" href="${u}" target="_blank" rel="noopener noreferrer" title="${esc(l.name)}" aria-label="${esc(l.name)}">${icon(l.icon)}</a>` : '' }).join('')}</div></div>`
    : `<a href="#${esc(m.id)}" class="${m.id === cur.id ? 'on' : ''}"><span>${esc(label(m))}</span><small>${esc(isCore(m.id) ? m.en : (m.en || ''))}</small></a>`;
  VIEWS.social = () => `<h2 class="sec reveal"><span class="k">Social</span>${t('social')}</h2><div class="grid">${arr('links').map(l => { const u = safeUrl(l.url); return u ? `<a class="plate tile reveal snd" href="${u}" target="_blank" rel="noopener noreferrer"><span class="ico-box">${icon(l.icon)}</span><b>${esc(l.name)}</b></a>` : '' }).join('')}</div>`;

  /* ----- info: team roster · hierarchy · team details · contact ----- */
  VIEWS.info = () => {
    const g = r => S.prof.filter(p => p.role === r && !p.banned), ceo = g('ceo'), st = g('staff'), h = heroCfg();
    const node = p => `<div class="node reveal">${avatar(p)}<b>${esc(p.display_name)}</b><span class="role ${p.role}">${roleTxt(p.role)}</span></div>`;
    const card = p => `<div class="plate member reveal" data-uid="${p.id}"><div class="row">${avatar(p)}<div><b>${esc(p.display_name)}</b> <small class="muted">@${esc(p.username || '')}</small><br><span class="role ${p.role}">${roleTxt(p.role)}</span></div></div>
      ${p.bio ? `<p style="margin-top:10px">${esc(p.bio)}</p>` : ''}${p.history ? `<p class="muted" style="margin-top:8px;white-space:pre-wrap">${esc(p.history)}</p>` : ''}
      ${(Array.isArray(p.links) ? p.links : []).map(l => { const u = safeUrl(l.url); return u ? `<a class="btn sm snd" style="margin:8px 6px 0 0" href="${u}" target="_blank" rel="noopener noreferrer">${esc(l.name)}</a>` : '' }).join('')}</div>`;
    const tile = (ico, name, sub, btn) => `<div class="plate tile reveal"><span class="ico-box">${ic(ico)}</span><div style="flex:1"><b>${esc(name)}</b><br><small class="muted">${esc(sub)}</small></div>${btn || ''}</div>`;
    return `<h2 class="sec reveal"><span class="k">About</span>${t('info')}</h2>
      <div class="plate reveal"><h3 style="font:600 20px var(--f-serif);color:#a9d4ff">${esc(h.name)}</h3><p class="muted">${esc((h.subs || [])[1] || '')}</p></div>
      <h2 class="sec reveal"><span class="k">Hierarchy</span>${lang === 'en' ? 'Team hierarchy' : 'ลำดับชั้นทีมงาน'}</h2>
      <div class="org">${ceo.map(node).join('')}${st.length ? `<i class="org-l"></i><div class="org-row">${st.map(node).join('')}</div>` : ''}</div>
      <p class="muted" style="text-align:center">${lang === 'en' ? 'Members' : 'สมาชิกทั้งหมด'} ${S.prof.length}</p>
      <h2 class="sec reveal"><span class="k">Team</span>${lang === 'en' ? 'Team profiles' : 'ข้อมูลทีมงาน'}</h2><div class="grid">${[...ceo, ...st].map(card).join('') || '<p class="muted">-</p>'}</div>
      <h2 class="sec reveal" id="contact"><span class="k">Contact</span>${lang === 'en' ? 'Contact' : 'ช่องทางการติดต่อ'}</h2>
      <div class="grid">${tile('mail', 'luminaethercompany@gmail.com', t('email'), `<button class="btn sm snd" onclick="copyText('luminaethercompany@gmail.com')">${lang === 'en' ? 'Copy' : 'คัดลอก'}</button>`)}
      ${arr('contacts').map(c => tile('chat', c.name || '', c.value || '', `<button class="btn sm snd" data-c="${esc(c.value || '')}" onclick="copyText(this.dataset.c)">${lang === 'en' ? 'Copy' : 'คัดลอก'}</button>`)).join('')}
      ${arr('links').map(l => { const u = safeUrl(l.url); return u ? `<a class="plate tile reveal snd" href="${u}" target="_blank" rel="noopener noreferrer"><span class="ico-box">${icon(l.icon)}</span><b>${esc(l.name)}</b></a>` : '' }).join('')}</div>`;
  };

  /* ----- shop with stock status ----- */
  const SS = { in: ['มีสินค้า', 'In stock'], out: ['หมด', 'Sold out'], restock: ['รอสต็อก', 'Restocking'], soon: ['ยังไม่วางขาย', 'Not yet on sale'] };
  const sk = p => SS[p.status] ? p.status : 'soon', sl = k => SS[k][lang === 'en' ? 1 : 0];
  let shf = '';
  VIEWS.shop = () => {
    const L = arr('shop'), F = L.filter(p => !shf || sk(p) === shf);
    return `<h2 class="sec reveal"><span class="k">Shop</span>${t('shop')}</h2>${L.length ? `<div class="chips"><button class="btn sm snd ${shf ? '' : 'pri'}" onclick="shopF('')">${lang === 'en' ? 'All' : 'ทั้งหมด'}</button>${Object.keys(SS).map(k => `<button class="btn sm snd ${shf === k ? 'pri' : ''}" onclick="shopF('${k}')">${sl(k)}</button>`).join('')}</div>
      <div class="grid">${F.map(p => `<div class="plate prod reveal snd" role="button" tabindex="0" onclick="openProd(${L.indexOf(p)})"><div class="pi">${safeUrl(p.img) ? `<img loading="lazy" decoding="async" src="${safeUrl(p.img)}" alt="">` : ic('bag')}</div><div class="pb"><span class="stt ${sk(p)}">${sl(sk(p))}</span><h3>${esc(p.name)}</h3><p class="muted">${esc(p.desc || '')}</p><div class="pr">${esc(p.price || '')}</div></div></div>`).join('')}</div>` : `<div class="plate"><p class="muted">${t('shop_empty')}</p></div>`}`;
  };
  window.shopF = k => { shf = k; render(true) };
  window.openProd = i => {
    const p = arr('shop')[i]; if (!p) return; const u = safeUrl(p.link), k = sk(p);
    show(`<div class="dlg-h"><h3>${esc(p.name)}</h3><button class="btn sm" onclick="dlg.close()">${t('close')}</button></div>
      ${safeUrl(p.img) ? `<img src="${safeUrl(p.img)}" alt="" style="width:100%;border-radius:14px;margin-bottom:12px">` : ''}
      <span class="stt ${k}">${sl(k)}</span> <b class="pr" style="margin-left:8px;color:var(--gold)">${esc(p.price || '')}</b>
      <p style="margin:12px 0;white-space:pre-wrap">${esc(p.desc || '')}</p>
      ${u && k === 'in' ? `<a class="btn pri snd" href="${u}" target="_blank" rel="noopener noreferrer">${ic('bag')}${lang === 'en' ? 'Order' : 'สั่งซื้อ'}</a>` : `<a class="btn snd" href="#info" onclick="dlg.close()">${ic('mail')}${lang === 'en' ? 'Contact the team' : 'ติดต่อทีมงาน'}</a>`}`);
  };

  /* ----- account: change everything (name, username, photo, bio, history, contact links) ----- */
  window.profileForm = m => `<div class="plate reveal" style="max-width:620px"><div class="row">${avatar(m)}<div><b>${esc(m.display_name)}</b> <small class="muted">@${esc(m.username || '')}</small><br><span class="role ${m.role}">${roleTxt(m.role)}</span></div></div><br>
    ${field('dn', t('dname'), 'text', m.display_name)}${field('un', t('uname'), 'text', m.username || '')}${field('av', t('avatar'), 'url', m.avatar_url || '')}
    <label for="bi">${t('bio')}</label><textarea id="bi" rows="3">${esc(m.bio || '')}</textarea>
    <label for="hi">${lang === 'en' ? 'History / team info' : 'ประวัติ / ข้อมูลทีมงาน'}</label><textarea id="hi" rows="4">${esc(m.history || '')}</textarea>
    <label for="lk">${lang === 'en' ? 'Contact links (one per line: name|link)' : 'ช่องทางติดต่อ (บรรทัดละ 1 รายการ: ชื่อ|ลิงก์)'}</label><textarea id="lk" rows="3">${esc((Array.isArray(m.links) ? m.links : []).map(l => `${l.name}|${l.url}`).join('\n'))}</textarea>
    <div class="cta"><button class="btn pri snd" onclick="saveProf()">${t('save')}</button><button class="btn snd" onclick="logout()">${ic('lock')}${t('logout')}</button></div><p class="err" id="err"></p></div>`;
  const oAcc = VIEWS.account;
  VIEWS.account = () => S.me ? `<h2 class="sec reveal"><span class="k">Account</span>${t('account')}</h2>${window.profileForm(S.me)}
    <div class="plate reveal" style="max-width:620px;margin-top:12px"><div class="row"><span class="ico-box" style="color:var(--gold)">${ic('trophy')}</span><b style="flex:1">${lang === 'en' ? 'Achievements' : 'ความสำเร็จ'}</b><button class="btn sm pri snd" onclick="openAch()" aria-label="achievements">${ic('trophy')}</button></div></div>` : oAcc();
  window.saveProf = async () => {
    const un = v('un'); if (un && !/^[\w.]{3,20}$/.test(un)) return fail(t('fill'));
    const L = ($('#lk')?.value || '').split('\n').map(x => x.split('|')).map(([n, u]) => ({ name: (n || '').trim().slice(0, 30), url: safeUrl((u || '').trim()) })).filter(x => x.name && x.url).slice(0, 6);
    const { error } = await sb.from('profiles').update({ display_name: v('dn'), username: un || S.me.username, avatar_url: safeUrl(v('av')) || null, bio: v('bi') || null, history: ($('#hi')?.value || '').slice(0, 2000) || null, links: L }).eq('id', S.uid);
    if (error) return fail(/duplicate|unique/i.test(error.message) ? t('uname_taken') : error.message);
    await load(); render(); SFX.ok(); toast(t('saved'));
  };

  /* ----- text animation: every heading / label / paragraph reveals grapheme-by-grapheme (Thai-safe) ----- */
  const SEG = window.Intl?.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null, GR = window.Intl?.Segmenter ? new Intl.Segmenter('th', { granularity: 'grapheme' }) : null;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('txin'); io.unobserve(e.target) } }), { threshold: .15 });
  function animText(root) {
    if (!SEG || RM2 || !root || document.body.classList.contains('lite')) return;
    let budget = 900;
    root.querySelectorAll('.sec,.plate h3,.plate b,.plate p,.sp-h,.chapter h3,.node b,.lot-r span').forEach(el => {
      if (el.dataset.tx || el.closest('[contenteditable],textarea,input,button,.reel,#typeSub')) return; el.dataset.tx = '1';
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) ns.push(w.currentNode);
      let i = 0;
      ns.forEach(n => {
        const s = n.nodeValue; if (!s.trim() || budget <= 0) return;
        const f = document.createDocumentFragment();
        for (const g of (s.length > 40 ? SEG : GR).segment(s)) {
          const x = g.segment; if (!x.trim() || budget <= 0) { f.append(x); continue }
          const sp = document.createElement('span'); sp.className = 'tx'; sp.style.setProperty('--i', Math.min(i++, 50)); sp.textContent = x; f.append(sp); budget--;
        }
        n.replaceWith(f);
      });
      el.setAttribute('aria-label', el.textContent); io.observe(el);
    });
  }
  const pa = window.afterRender;
  window.afterRender = id => { pa?.(id); document.body.classList.toggle('sp-mode', id === 'samphatsara'); animText(document.getElementById('view')); window.initSP?.(id) };

  /* ----- smoothness: auto "lite" mode when the device cannot hold ~40 fps (heavy blur + canvases switch off) ----- */
  (() => {
    if (/[?&]lite=0/.test(location.search)) ls('le_lite', '0');
    if (ls('le_lite') === '1' || /[?&]lite=1/.test(location.search)) document.body.classList.add('lite');
    let n = 0, t0 = performance.now(), slow = 0;
    document.addEventListener('visibilitychange', () => { n = 0; t0 = performance.now() });
    const f = now => {
      n++;
      if (now - t0 > 2000) {
        const fps = n * 1000 / (now - t0); slow = !document.hidden && fps < 40 ? slow + 1 : 0; n = 0; t0 = now;
        if (slow >= 3 && !document.body.classList.contains('lite')) { document.body.classList.add('lite'); ls('le_lite', '1') }
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  })();
})();
