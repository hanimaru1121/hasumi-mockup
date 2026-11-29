/* 葉澄 HASUMI MATCHA — 試作サイト本体（ハッシュで画面を切り替える1ページ構成） */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'hasumi_mock_v1';

  /* ---------- 状態 ---------- */
  const fresh = () => ({
    lang: 'ja',
    theme: 'lab',
    cart: [],
    draft: { size: 30, b: 2, a: 2, u: 2, m: 2, name: '', wrap: 'none', card: '', sub: 'once', qty: 1 },
    co: { step: 0, email: '', last: '', first: '', lastK: '', firstK: '', zip: '', pref: '', city: '', bldg: '', tel: '', gift: false, rLast: '', rFirst: '', rLastK: '', rFirstK: '', rTel: '', hidePrice: true, date: '', time: '', pay: 'card', cardNo: '', cardExp: '', cardCvc: '', cardName: '', coupon: '', couponOk: false, agree: false },
    lastOrder: null,
    sheet: { preset: 'first', size: 30, cont: 'tin', qty: 1 },
  });
  let S = fresh();
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) S = Object.assign(fresh(), saved, { draft: Object.assign(fresh().draft, saved.draft), co: Object.assign(fresh().co, saved.co), sheet: Object.assign(fresh().sheet, saved.sheet) }); } catch (e) {}
  if (!['yoru', 'gallery', 'lab', 'label', 'machiya', 'film'].includes(S.theme)) S.theme = 'lab';
  const save = () => { try { const co = Object.assign({}, S.co, { cardNo: '', cardExp: '', cardCvc: '', cardName: '' }); localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S, { co }))); } catch (e) {} };

  /* ---------- 文言・書式 ---------- */
  const t = (k, v) => { let s = HS.T[S.lang][k] ?? HS.T.ja[k] ?? k; if (v && typeof s === 'string') for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
  const L = (o, f = '') => o[(S.lang === 'ja' ? 'ja' : 'en') + f] ?? o['ja' + f];
  const yen = (n) => '¥' + Math.round(n).toLocaleString('ja-JP');
  const code = (o) => `${o.b}-${o.a}-${o.u}-${o.m}`;
  const size = (id) => HS.SIZES.find((s) => s.id === +id) || HS.SIZES[0];
  const wrap = (id) => HS.WRAPS.find((w) => w.id === id) || HS.WRAPS[0];
  const cont = (id) => HS.CONTAINERS.find((c) => c.id === id) || HS.CONTAINERS[0];
  const subp = (id) => HS.SUBS.find((s) => s.id === id) || HS.SUBS[0];
  const lv = (key, n) => HS.AXES.find((a) => a.key === key).levels[n - 1];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtDate = (d) => S.lang === 'ja'
    ? `${d.getMonth() + 1}月${d.getDate()}日(${'日月火水木金土'[d.getDay()]})`
    : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const etaDate = () => addDays(new Date(), 4);

  /* ---------- 金額 ---------- */
  const unitPrice = (it) => {
    const tea = size(it.size).price, off = subp(it.sub).off;
    const c = cont(it.cont).price;
    return { tea, teaDisc: Math.round(tea * off), wrap: wrap(it.wrap).price, cont: c, unit: Math.round(tea * (1 - off)) + wrap(it.wrap).price + c };
  };
  const lineTotal = (it) => unitPrice(it).unit * it.qty;
  const totals = () => {
    const sub = S.cart.reduce((s, it) => s + lineTotal(it), 0);
    const subDisc = S.cart.reduce((s, it) => s + unitPrice(it).teaDisc * it.qty, 0);
    const coupon = S.co.couponOk ? Math.round(sub * HS.COUPON.off) : 0;
    const ship = sub === 0 ? 0 : sub >= HS.FREE_SHIP ? 0 : HS.SHIP_FEE;
    const cod = S.co.pay === 'cod' ? HS.COD_FEE : 0;
    return { sub, subDisc, coupon, ship, cod, total: sub - coupon + ship + cod, count: S.cart.reduce((s, it) => s + it.qty, 0) };
  };

  /* ---------- 缶 ---------- */
  const can = (o, cls = '') => `<div class="can ${cls}">${HS.canSVG(o)}</div>`;

  /* ---------- デザイン案（友人に見せるための切り替え） ---------- */
  const THEMES = [
    { id: 'yoru', k: 'B', ja: '夜の茶室', en: 'Night tea room', dja: '高級・落ち着き', den: 'Luxurious, calm' },
    { id: 'gallery', k: 'D', ja: '白いギャラリー', en: 'White gallery', dja: 'ミニマル', den: 'Minimal' },
    { id: 'lab', k: 'F', ja: '調合室', en: 'Blending lab', dja: 'B×Dの中間・ラボ風', den: 'Between B & D, lab-like' },
    { id: 'label', k: 'G', ja: '名入れ', en: 'The label', dja: 'ラベルが主役・白と黒', den: 'Label-led, black & white' },
    { id: 'machiya', k: 'H', ja: '町家の工房', en: 'Machiya workshop', dja: '古い木と灯り・工房を見せる', den: 'Old wood, open workshop' },
    { id: 'film', k: 'I', ja: 'フィルム', en: 'Film', dja: '白黒写真・色は抹茶だけ', den: 'B&W film, matcha only' },
  ];
  let themeOpen = window.innerWidth >= 760;
  function renderThemeBar() {
    let bar = $('#themeBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'themeBar'; document.body.appendChild(bar); }
    const cur = THEMES.find((x) => x.id === S.theme);
    bar.className = 'theme-bar' + (themeOpen ? ' open' : '');
    bar.innerHTML = `
      <button class="tb-toggle" data-tbtoggle aria-expanded="${themeOpen}"><span class="tb-dot"></span>${S.lang === 'ja' ? 'デザイン案' : 'Design'} <b>${cur.k}</b> ${L(cur)}</button>
      <div class="tb-list" role="group" aria-label="${S.lang === 'ja' ? 'デザイン案' : 'Design'}">${THEMES.map((x) => `<button data-theme="${x.id}" aria-pressed="${x.id === S.theme}"><b>${x.k}</b><span>${L(x)}<small>${L({ ja: x.dja, en: x.den })}</small></span><i class="sw sw-${x.id}"></i></button>`).join('')}<a class="tb-all" href="index.html">${S.lang === 'ja' ? '6案を並べて見る' : 'Compare all 6'}</a></div>`;
  }

  /* ---------- 画面の外枠 ---------- */
  function renderChrome() {
    document.documentElement.lang = S.lang;
    const qd = new URLSearchParams(location.search).get('d');
    if (qd && THEMES.some((x) => x.id === qd) && !renderChrome.qdUsed) { S.theme = qd; renderChrome.qdUsed = true; save(); }
    document.documentElement.className = 't-' + S.theme;
    $('#demoBar').innerHTML = `${t('demo')}<a class="demo-back" href="index.html">${S.lang === 'ja' ? '6案の一覧に戻る' : 'Back to all 6 designs'}</a>`;
    const r = route().path;
    const nav = [['sheet', 'nav_sheet'], ['blend', 'nav_blend'], ['about', 'nav_about'], ['gift', 'nav_gift'], ['faq', 'nav_faq']];
    if (r !== 'one' && !/^(checkout|complete|legal\/)/.test(r)) S.coFrom = null;
    const one = r === 'one' || (S.coFrom === 'one' && /^(checkout|complete|legal\/)/.test(r));
    const { count } = totals();
    document.body.classList.toggle('is-one', one);
    if (one) {
      $('#siteHeader').innerHTML = `
      <div class="wrap hd">
        <span class="logo" aria-label="葉澄 HASUMI MATCHA"><b>葉澄</b><span>HASUMI MATCHA</span></span>
        <div class="hd-right"><div class="lang" role="group" aria-label="Language">
          <button data-lang="ja" aria-pressed="${S.lang === 'ja'}">日本語</button><button data-lang="en" aria-pressed="${S.lang === 'en'}">EN</button>
        </div></div>
      </div>`;
      $('#siteFooter').innerHTML = `
      <div class="wrap one-ft">
        <span class="logo"><b>葉澄</b><span>HASUMI MATCHA</span></span>
        <p class="one-legal"><a href="#/legal/shipping">${t('legal_ship')}</a><a href="#/legal/tokusho">${t('legal_tokusho')}</a><a href="#/legal/privacy">${t('legal_privacy')}</a><a href="mailto:hello@example.com">${t('contact')}</a></p>
        <div class="ft-bottom">© HASUMI MATCHA — mockup</div>
      </div>`;
      return;
    }
    $('#siteHeader').innerHTML = `
      <div class="wrap hd">
        <button class="menu-btn" id="menuBtn" aria-label="${t('menu')}" aria-expanded="false"><i></i><i></i><i></i></button>
        <a class="logo" href="#/" aria-label="葉澄 HASUMI MATCHA"><b>葉澄</b><span>HASUMI MATCHA</span></a>
        <nav class="gnav" aria-label="main">${nav.map(([p, k]) => `<a href="#/${p}" ${r === p ? 'aria-current="page"' : ''}>${t(k)}</a>`).join('')}</nav>
        <div class="hd-right">
          <div class="lang" role="group" aria-label="Language">
            <button data-lang="ja" aria-pressed="${S.lang === 'ja'}">日本語</button><button data-lang="en" aria-pressed="${S.lang === 'en'}">EN</button>
          </div>
          <a class="cart-btn" id="cartBtn" href="#/cart" aria-label="${t('cart')} ${count}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="lbl">${t('cart')}</span><span class="count ${count ? '' : 'zero'}">${count}</span></a>
        </div>
      </div>`;
    $('#siteFooter').innerHTML = `
      <div class="wrap">
        <div class="ft">
          <div><a class="logo" href="#/"><b>葉澄</b><span>HASUMI MATCHA</span></a><p>${t('footer_about')}</p></div>
          <div><h4>${S.lang === 'ja' ? 'お買い物' : 'Shop'}</h4><ul>
            <li><a href="#/blend">${t('nav_blend')}</a></li><li><a href="#/gift">${t('nav_gift')}</a></li><li><a href="#/cart">${t('cart')}</a></li><li><a href="#/faq">${t('nav_faq')}</a></li></ul></div>
          <div><h4>${S.lang === 'ja' ? 'ご案内' : 'Info'}</h4><ul>
            <li><a href="#/about">${t('nav_about')}</a></li><li><a href="#/legal/shipping">${t('legal_ship')}</a></li><li><a href="#/legal/tokusho">${t('legal_tokusho')}</a></li><li><a href="#/legal/privacy">${t('legal_privacy')}</a></li><li><a href="mailto:hello@example.com">${t('contact')}</a></li></ul></div>
        </div>
        <div class="ft-bottom">© HASUMI MATCHA — mockup</div>
      </div>`;
  }
  function jump(id) {
    const el = document.getElementById('o-' + id); if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - ($('#siteHeader') ? $('#siteHeader').offsetHeight : 0) - 8;
    scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function bumpCart() {
    const { count } = totals();
    const b = $('#cartBtn'); if (!b) return;
    const c = $('.count', b); c.textContent = count; c.classList.toggle('zero', !count);
    b.setAttribute('aria-label', `${t('cart')} ${count}`);
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  /* ---------- ドロワー（カート追加・メニュー・クイズ） ---------- */
  let lastFocus = null, openedAt = 0;
  function openDrawer(html, kind = 'right') {
    const d = $('#drawer');
    openedAt = Date.now();
    lastFocus = document.activeElement;
    d.className = 'drawer' + (kind === 'left' ? ' left' : kind === 'modal' ? ' modal' : '');
    d.innerHTML = html;
    $('#scrim').hidden = false;
    document.body.classList.add('lock');
    d.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => { d.classList.add('open'); const f = d.querySelector('[data-autofocus]') || d.querySelector('button, a, input'); f && f.focus(); });
  }
  function closeDrawer(instant) {
    const d = $('#drawer');
    if (!d.classList.contains('open')) return;
    if (instant === true) { d.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => (d.style.transition = ''))); }
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true');
    $('#scrim').hidden = true; document.body.classList.remove('lock');
    const mb = $('#menuBtn'); mb && mb.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!d.classList.contains('open')) d.innerHTML = ''; }, 300);
    lastFocus && document.contains(lastFocus) && lastFocus.focus();
  }
  const drHead = (title) => `<div class="dr-head"><h2 id="drawerTitle">${title}</h2><button class="x" data-close aria-label="${t('close')}"></button></div>`;

  function openMenu() {
    $('#menuBtn').setAttribute('aria-expanded', 'true');
    openDrawer(`${drHead('葉澄')}<div class="dr-body"><nav class="mnav">
      <a href="#/">${S.lang === 'ja' ? 'トップ' : 'Home'}</a><a href="#/sheet">${t('nav_sheet')}</a><a href="#/blend">${t('nav_blend')}</a><a href="#/about">${t('nav_about')}</a><a href="#/gift">${t('nav_gift')}</a><a href="#/faq">${t('nav_faq')}</a><a href="#/cart">${t('cart')}（${totals().count}）</a></nav></div>`, 'left');
  }

  function freebar() {
    const { sub } = totals();
    const pct = Math.min(100, (sub / HS.FREE_SHIP) * 100);
    return `<div class="freebar"><span>${sub >= HS.FREE_SHIP ? t('got_free') : `${t('ship')} ${yen(HS.SHIP_FEE)} ・ ${t('to_free', { n: yen(HS.FREE_SHIP - sub) })}`}</span><div class="track"><div class="fill" style="width:${pct}%"></div></div></div>`;
  }
  function itemMeta(it) {
    const w = wrap(it.wrap), sp = subp(it.sub);
    const parts = HS.AXES.map((a) => `${L(a)} <b>${L(lv(a.key, it[a.key]))}</b>`).join(S.lang === 'ja' ? '、' : ', ');
    return `${parts}<br>${S.lang === 'ja' ? 'お名前' : 'Name'} <b>${esc(it.name ? it.name.toUpperCase() : (S.lang === 'ja' ? 'なし（HASUMI）' : 'None (HASUMI)'))}</b>
      ${it.cont && it.cont !== 'tin' ? `<br>${S.lang === 'ja' ? '容器' : 'Container'} <b>${L(cont(it.cont))}</b>` : ''}${it.wrap !== 'none' ? `<br>${t('wrap')} <b>${L(w)}</b>` : ''}${it.card ? `<br>${t('card')} <b>「${esc(it.card.length > 24 ? it.card.slice(0, 24) + '…' : it.card)}」</b>` : ''}
      ${it.sub !== 'once' ? `<br><b>${L(sp)}</b>（10%OFF）` : ''}`;
  }
  function openAdded(it, updated, capped) {
    openDrawer(`${drHead(t('cart'))}
      <div class="dr-body mini">
        <p class="added-msg">${updated ? t('updated') : t('added')}</p>
        <div class="item" style="background:var(--paper);margin:0 -12px;padding:14px 12px;border-radius:4px">${can(it)}<div><h3>${it.size}g ・ ${t('blend_no')} ${code(it)}</h3><div class="meta">${itemMeta(it)}</div><div class="ip">${yen(lineTotal(it))} <small>${yen(unitPrice(it).unit)} × ${it.qty}</small></div>${capped ? `<p class="err" style="margin-top:8px">${S.lang === 'ja' ? '1つの配合は10缶までです。10缶にしました。' : 'Max 10 tins per blend. Set to 10.'}</p>` : ''}</div></div>
        ${S.cart.filter((x) => x.id !== it.id).length ? `<p class="help" style="margin:18px 0 4px">${S.lang === 'ja' ? 'カートのほかの缶' : 'Also in your cart'}</p>${S.cart.filter((x) => x.id !== it.id).map((x) => `<div class="item other" style="grid-template-columns:44px 1fr auto;padding:10px 0;align-items:center">${can(x)}<p style="font-size:14px">${x.size}g ・ ${code(x)} ・ ${esc(x.name ? x.name.toUpperCase() : 'HASUMI')} × ${x.qty}</p><span class="num" style="font-size:14px">${yen(lineTotal(x))}</span></div>`).join('')}` : ''}
        <div style="height:14px"></div>
        ${freebar()}
        <dl class="lines" style="margin-top:14px">
          <div><dt>${t('subtotal')}（${totals().count}${S.lang === 'ja' ? '点' : ' items'}）</dt><dd class="num">${yen(totals().sub)}</dd></div>
          <div><dt>${t('ship')}</dt><dd class="num">${totals().ship ? yen(totals().ship) + (S.lang === 'ja' ? '（' + yen(HS.FREE_SHIP) + '以上で無料）' : '') : t('free')}</dd></div>
        </dl>
      </div>
      <div class="dr-foot">
        <a class="btn block" href="#/checkout" data-autofocus>${t('checkout')}</a>
        <a class="btn ghost block" href="#/cart">${t('view_cart')}</a>
        <button class="link" data-close style="justify-self:center;padding:8px">${t('continue')}</button>
      </div>`);
  }

  /* クイズ */
  let Q = { i: 0, ans: [] };
  function quizResult() {
    const r = { b: 2, a: 2, u: 2, m: 2 };
    Q.ans.forEach((ai, qi) => Object.assign(r, HS.QUIZ[qi].opts[ai].set));
    return r;
  }
  function renderQuiz() {
    const done = Q.i >= HS.QUIZ.length;
    let body;
    if (!done) {
      const q = HS.QUIZ[Q.i];
      body = `<div class="quiz">
        <div class="qn"><span>${t('quiz_q', { i: Q.i + 1 })}</span><span class="dots">${HS.QUIZ.map((_, i) => `<i class="${i <= Q.i ? 'on' : ''}"></i>`).join('')}</span></div>
        <h3 id="qh" tabindex="-1" data-autofocus style="outline:none">${L(q)}</h3>
        <div class="answers" role="group" aria-labelledby="qh">${q.opts.map((o, i) => `<button data-qa="${i}">${L(o)}</button>`).join('')}</div>
        ${Q.i > 0 ? `<button class="link" data-qback>${t('quiz_back')}</button>` : ''}
      </div>`;
    } else {
      const r = quizResult();
      const o = Object.assign({}, S.draft, r);
      body = `<div class="quiz">
        <p class="qn" id="qh" tabindex="-1" data-autofocus style="outline:none">${t('quiz_result')}</p>
        <div class="quiz-res">${can(o)}<div><h3 class="mincho">${t('blend_no')} ${code(r)}</h3>
          <div class="meta" style="font-size:14px;color:var(--sub);margin-top:8px">${HS.AXES.map((a) => `${L(a)}：${L(lv(a.key, r[a.key]))}`).join('<br>')}</div><p style="margin-top:10px;font-size:14px">30g ${yen(HS.SIZES[0].price)}${S.lang === 'ja' ? 'から・次の画面でサイズや名前を選べます' : '+ · choose size and name next'}</p></div></div>
        <button class="btn block" data-qapply>${t('quiz_apply')}</button>
        <button class="link" data-qretry style="justify-self:center">${t('quiz_retry')}</button>
      </div>`;
    }
    const d = $('#drawer');
    if (d.classList.contains('open') && d.classList.contains('modal')) {
      $('.dr-body', d).innerHTML = body;
      const f = d.querySelector('[data-autofocus]'); f && f.focus();
    } else openDrawer(`${drHead(t('quiz_title'))}<div class="dr-body">${body}</div>`, 'modal');
  }

  /* ---------- トースト ---------- */
  let toastTimer;
  function toast(html, ms = 3200) {
    const el = $('#toast'); el.innerHTML = html; el.classList.add('show');
    el.style.pointerEvents = html.includes('<button') ? 'auto' : 'none';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.classList.remove('show'); el.style.pointerEvents = 'none'; undoItem = null; }, ms);
  }

  /* ---------- ルーティング ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [p, q] = h.split('?');
    return { path: p || '', q: new URLSearchParams(q || '') };
  }
  const views = {};
  let prevPath = null, draftBeforeEdit = null;
  function render() {
    closeDrawer(true);
    const r = route();
    if (prevPath === 'blend' && r.path !== 'blend' && editId) { if (draftBeforeEdit) S.draft = draftBeforeEdit; draftBeforeEdit = null; editId = null; save(); }
    prevPath = r.path;
    renderChrome();
    const v = views[r.path] || views.notfound;
    const app = $('#app');
    document.body.classList.remove('has-mbar');
    app.innerHTML = v.html(r);
    document.title = (v.title ? v.title() + '｜' : '') + '葉澄 HASUMI MATCHA';
    v.mount && v.mount(r);
    if (!render.keepScroll) window.scrollTo(0, 0);
    render.keepScroll = false;
    const fs = render.focusSel; render.focusSel = null;
    const ft = fs && $(fs);
    if (ft) ft.focus({ preventScroll: true });
    else if (render.count) app.focus({ preventScroll: true });
    render.count++;
  }
  render.count = 0;
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };

  /* ===== トップ ===== */
  let demo = { b: 2, a: 2, u: 2, m: 2 };
  views[''] = {
    title: () => (S.lang === 'ja' ? 'オーダーメイド抹茶' : 'Made-to-order matcha'),
    html: () => `
    <section class="hero ${S.lang}">
      <div class="hero-text">
        <h1 class="hero-v ${S.lang}">${esc(t('hero_v'))}</h1>
        <div class="hero-side">
          <p class="lead">${t('hero_lead')}</p>
          <div class="hero-actions"><a class="btn" href="#/blend">${t('hero_cta')}</a><button class="btn ghost" data-quiz>${t('hero_cta2')}</button></div>
          <p class="hero-note">${t('hero_note')}</p>
        </div>
      </div>
      <div class="hero-img"><img src="img/${({ kasumi: 'hero-can', yoru: 'hero-yoru', pop: 'hero-pop', gallery: 'hero-gallery', shu: 'hero-shu', lab: 'hero-lab', label: 'hero-label', machiya: 'hero-machiya', film: 'hero-film' })[S.theme]}.jpg" alt="${S.lang === 'ja' ? '抹茶の雫がかかった黒い缶と、抹茶をすくった茶匙' : 'A black tin with matcha powder spilling over it, beside a scoop of matcha'}" style="object-position:${({ kasumi: '72% 50%', yoru: '70% 50%', pop: '60% 50%', gallery: '50% 50%', shu: '60% 50%', lab: '62% 50%', label: '62% 50%', machiya: '64% 50%', film: '66% 50%' })[S.theme]}"></div>
    </section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><h2>${t('how_title')}</h2></div>
      <ol class="how">${t('how').map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><h2>${t('axes_title')}</h2><p class="lead">${t('axes_lead')}</p></div>
      <div class="axes-demo">
        <div id="demoCan">${can(Object.assign({ size: 30, name: '' }, demo))}</div>
        <div>
          <dl class="axes-list">${HS.AXES.map((a) => `<div class="axis-row"><dt>${L(a)}</dt><dd role="group" aria-label="${L(a)}">${a.levels.map((l, i) => `<button data-demo="${a.key}" data-v="${i + 1}" aria-pressed="${demo[a.key] === i + 1}">${L(l)}</button>`).join('')}</dd></div>`).join('')}</dl>
          <div class="axes-cta"><button class="btn" data-demo-go>${S.lang === 'ja' ? 'この配合で注文に進む' : 'Order this blend'}</button><span class="code" id="demoCode">${t('blend_no')} ${code(demo)}</span></div>
        </div>
      </div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><h2>${t('presets_title')}</h2><p class="lead">${t('presets_lead')}</p></div>
      <div class="presets">${HS.PRESETS.map((p) => `<article class="preset">${can(Object.assign({ size: 30, name: '' }, p), 'pcan')}<h3>${L(p)}</h3><p class="pcode">${t('blend_no')} ${code(p)}</p><p>${L({ ja: p.dja, en: p.den })}</p><a class="btn ghost" href="#/blend?preset=${p.id}">${t('use_preset')}</a></article>`).join('')}</div>
    </div></section>

    <section class="sec"><div class="wrap split">
      <div class="ph"><img src="img/gift.jpg" alt="${S.lang === 'ja' ? '白い箱に入った缶と、緑の紐、メッセージカード' : 'A tin in a white box with green cord and a card'}" loading="lazy"></div>
      <div class="txt"><h2>${t('gift_title')}</h2><p class="lead">${t('gift_lead')}</p><a class="btn ghost" href="#/gift">${t('gift_cta')}</a></div>
    </div></section>

    <section class="sec"><div class="wrap split rev">
      <div class="ph wide"><img src="img/blending.jpg" alt="${S.lang === 'ja' ? '抹茶を茶こしでふるう手元' : 'Hands sifting matcha'}" loading="lazy"></div>
      <div class="txt"><h2>${t('shop_title')}</h2><p class="lead">${t('shop_lead')}</p><a class="btn ghost" href="#/about">${t('shop_cta')}</a></div>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><h2>${t('reviews_title')}</h2></div>
      <div class="reviews">${HS.REVIEWS.map((r) => `<figure class="review" style="margin:0"><q>${L(r)}</q><figcaption class="who">${r.name}<b>${t('blend_no')} ${r.blend}</b></figcaption></figure>`).join('')}</div>
      <p class="note">${t('reviews_note')}</p>
    </div></section>

    <section class="sec"><div class="wrap">
      <div class="sec-head"><h2>${t('nav_faq')}</h2></div>
      ${faqList(HS.FAQ.slice(0, 4))}
      <p style="margin-top:28px"><a class="link" href="#/faq">${t('faq_more')}</a></p>
    </div></section>`,
  };
  const faqList = (arr) => `<div class="faq-list">${arr.map((f) => `<details><summary>${L(f)}</summary><div class="ans">${L({ ja: f.aja, en: f.aen })}</div></details>`).join('')}</div>`;

  /* ===== 配合をつくる ===== */
  let editId = null;
  const NAME_RE = /^[A-Za-z0-9 .&'\-’]*$/;
  views.blend = {
    title: () => t('blend_title'),
    html: (r) => {
      const pid = r.q.get('preset'), eid = r.q.get('edit');
      if (pid) { const p = HS.PRESETS.find((x) => x.id === pid); if (p) Object.assign(S.draft, { b: p.b, a: p.a, u: p.u, m: p.m }); }
      if (eid) {
        const it = S.cart.find((x) => x.id === eid);
        if (it) { if (!editId) draftBeforeEdit = Object.assign({}, S.draft, { qty: 1 }); editId = eid; S.draft = Object.assign({}, it); delete S.draft.id; }
      }
      if (pid !== null || eid !== null) history.replaceState(null, '', '#/blend');
      if (editId && !S.cart.find((x) => x.id === editId)) editId = null;
      const d = S.draft;
      const radio = (name, val, checked, inner) => `<div class="opt"><input type="radio" name="${name}" id="${name}-${val}" value="${val}" ${checked ? 'checked' : ''}><label for="${name}-${val}">${inner}</label></div>`;
      return `
      <div class="wrap">
        <p class="crumb"><a href="#/">${S.lang === 'ja' ? 'トップ' : 'Home'}</a> / ${t('blend_title')}</p>
        <div class="pdp">
          <form id="blendForm" novalidate>
            <div class="pdp-head">
              <h1>${t('blend_title')}</h1>
              <p class="lead">${t('blend_lead')}</p>
            </div>
            <div class="pdp-preview" aria-hidden="true"><div class="m-can">${can(d)}</div><div><p class="mincho" style="font-size:18px">${t('blend_no')} <span data-code>${code(d)}</span></p><p class="help" style="margin:0">${S.lang === 'ja' ? '苦味・香り・うまみ・口当たりの順の段階（ラベルの B・A・U・M）。この番号で同じ味を何度でも頼めます。' : 'Levels for bitterness, aroma, umami, mouthfeel (B, A, U, M on the label). Reorder with this number.'}</p><p class="eta" style="text-align:left">${t('ship_eta', { d: fmtDate(etaDate()) })}</p></div></div>

            <fieldset class="field"><legend><span class="stepno">1</span><h2>${t('step_size')}</h2></legend>
              <div class="opts c3 sizes">${HS.SIZES.map((s) => radio('size', s.id, d.size === s.id, `<span class="big">${s.id}g</span><span class="price">${yen(s.price)}</span><span class="sub">${t('per_g')} ${yen(s.price / s.id)}・${t('cups', { n: s.cups })}</span>`)).join('')}</div>
            </fieldset>

            <fieldset class="field"><legend><span class="stepno">2</span><h2>${t('step_taste')}</h2></legend>
              <p class="help" style="margin:0 0 14px">${t('taste_help')}</p>
              <div class="presets-inline"><button type="button" class="chip" data-quiz>${t('quiz_open')}</button>
                ${HS.PRESETS.map((p) => `<button type="button" class="chip small" data-preset="${p.id}" aria-pressed="${code(p) === code(d)}">${L(p)}</button>`).join('')}</div>
              ${HS.AXES.map((a) => `
                <div class="axis" role="radiogroup" aria-labelledby="ax-${a.key}">
                  <h3 id="ax-${a.key}">${L(a)}</h3>
                  <div class="opts c4">${a.levels.map((l, i) => radio(a.key, i + 1, d[a.key] === i + 1, `<span class="main"><span class="lv">${i + 1}</span>${L(l)}</span>`)).join('')}</div>
                  <p class="desc" data-desc="${a.key}" aria-live="polite"></p>
                </div>`).join('')}
            </fieldset>

            <fieldset class="field"><legend><span class="stepno">3</span><h2>${t('step_name')}</h2></legend>
              <div class="fl"><label for="nm">${t('name_label')}</label>
                <input class="input" id="nm" name="name" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t('name_ph')}" value="${esc(d.name)}" aria-describedby="nmHelp nmErr">
                <div class="help" id="nmHelp"><span>${t('name_help')}</span><span class="counter" id="nmCount">${d.name.length}/20</span></div>
                <p class="err" id="nmErr" role="alert"></p>
              </div>
              <div class="name-prev" aria-hidden="true"><div class="m-can">${can(d)}</div><p>${S.lang === 'ja' ? '入れた名前はすぐラベルに反映されます' : 'Your name appears on the label as you type'}</p></div>
            </fieldset>

            <fieldset class="field"><legend><span class="stepno">4</span><h2>${t('step_gift')}</h2></legend>
              <div class="opts c3 wraps">${HS.WRAPS.map((w) => radio('wrap', w.id, d.wrap === w.id, `<span class="main">${L(w)}</span><span class="sub">${w.price ? '+' + yen(w.price) + '・' : ''}${L({ ja: w.dja, en: w.den })}</span>`)).join('')}</div>
              <div class="fl" id="cardBox" style="margin-top:18px" ${d.wrap === 'none' ? 'hidden' : ''}><label for="cardMsg">${t('card_label')}</label>
                <textarea class="textarea" id="cardMsg" name="card" maxlength="100" placeholder="${t('card_ph')}">${esc(d.card)}</textarea>
                <div class="help"><span>${t('card_help')}</span><span class="counter" id="cardCount">${d.card.length}/100</span></div>
              </div>
            </fieldset>

            <fieldset class="field"><legend><span class="stepno">5</span><h2>${t('step_plan')}</h2></legend>
              <div class="opts c3 subs">${HS.SUBS.map((s) => radio('sub', s.id, d.sub === s.id, `<span class="main">${L(s)}</span><span class="sub">${s.off ? '10%OFF・' + (S.lang === 'ja' ? 'いつでも停止' : 'cancel anytime') : (S.lang === 'ja' ? '1回だけのお届け' : 'Single delivery')}</span>`)).join('')}</div>
              <p class="help">${t('sub_help')}</p>
            </fieldset>

            <fieldset class="field"><legend><span class="stepno">6</span><h2>${t('step_qty')}</h2></legend>
              <div class="qty" role="group" aria-label="${t('qty')}"><button type="button" data-q="-1" aria-label="−1">−</button><output id="qtyOut" aria-live="polite">${d.qty}</output><button type="button" data-q="1" aria-label="+1">＋</button></div>
            </fieldset>
          </form>

          <aside class="aside" aria-label="${t('your_tin')}">
            <h2>${t('your_tin')}</h2>
            <div id="asideCan">${can(d)}</div>
            <p class="help" style="margin:-4px 0 0;display:block;text-align:center">${t('blend_no')} <b class="mincho" style="color:var(--matcha);font-size:15px" data-code>${code(d)}</b><br>${S.lang === 'ja' ? 'ラベルの●は 苦味(B)・香り(A)・うまみ(U)・口当たり(M) の段階です。番号を伝えれば同じ味を何度でも頼めます。' : 'Dots show Bitterness, Aroma, Umami, Mouthfeel. Reorder anytime with this number.'}</p>
            <div class="profile"><h3>${t('profile')}</h3><div id="profile"></div></div>
            <dl class="lines" id="lines"></dl>
            <div class="aside-buy">
              <div class="price-row"><span>${t('subtotal')}</span><strong class="num" id="subt"></strong></div>
              <button class="btn block" type="submit" form="blendForm" data-addbtn>${editId ? t('update_cart') : t('add_cart')}</button>
              <p class="eta">${t('ship_eta', { d: fmtDate(etaDate()) })}</p>
            </div>
          </aside>
        </div>
      </div>
      <div class="mbar"><div class="p"><small>${t('subtotal')}</small><strong class="num" id="msubt"></strong></div><button class="btn" type="submit" form="blendForm" data-addbtn>${editId ? t('update_cart') : t('add_cart')}</button></div>`;
    },
    mount: () => { document.body.classList.add('has-mbar'); updateBlend(false); },
  };
  function nameValid() { return NAME_RE.test(S.draft.name); }
  function updateBlend(anim = true) {
    const d = S.draft;
    const up = unitPrice(d);
    const ac = $('#asideCan'); if (!ac) return;
    ac.innerHTML = can(d, anim ? 'pop' : '');
    $$('.m-can').forEach((el) => (el.innerHTML = can(d)));
    $$('[data-code]').forEach((el) => (el.textContent = code(d)));
    HS.AXES.forEach((a) => { const l = lv(a.key, d[a.key]); const el = $(`[data-desc="${a.key}"]`); if (el) el.innerHTML = `<b>${L(l)}</b>${L({ ja: l.dja, en: l.den })}`; });
    $('#profile').innerHTML = HS.AXES.map((a) => `<div class="pbar"><span>${L(a)}</span><span class="track"><span class="fill" style="width:${d[a.key] * 25}%;display:block"></span></span><span class="v">${L(lv(a.key, d[a.key]))}</span></div>`).join('');
    const rows = [
      [t('step_size'), `${d.size}g ・ ${yen(up.tea)}`],
      [t('wrap'), d.wrap === 'none' ? t('none') : `${L(wrap(d.wrap))} +${yen(up.wrap)}`],
      [t('step_plan'), d.sub === 'once' ? L(subp(d.sub)) : `${L(subp(d.sub))} <span class="disc">−${yen(up.teaDisc * d.qty)}</span>`],
      [t('qty'), d.qty],
    ];
    $('#lines').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const total = yen(lineTotal(d));
    $('#subt').textContent = total; $('#msubt').textContent = total;
    $('#qtyOut').textContent = d.qty;
    $('[data-q="-1"]').disabled = d.qty <= 1; $('[data-q="1"]').disabled = d.qty >= 10;
    $$('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', code(HS.PRESETS.find((p) => p.id === b.dataset.preset)) === code(d)));
    const ok = nameValid();
    $('#nmErr').textContent = ok ? '' : t('name_err');
    $('#nm').setAttribute('aria-invalid', String(!ok));
    $$('[data-addbtn]').forEach((b) => (b.disabled = !ok));
    save();
  }

  /* ===== カート ===== */
  views.cart = {
    title: () => t('cart_title'),
    html: () => {
      if (!S.cart.length) return `<div class="wrap"><div class="page-head"><h1>${t('cart_title')}</h1></div><div class="empty"><p>${t('cart_empty')}</p><a class="btn" href="#/blend">${t('cart_empty_cta')}</a></div><div style="height:96px"></div></div>`;
      const tt = totals();
      return `<div class="wrap"><div class="page-head"><h1>${t('cart_title')}</h1></div>
      <div class="cart-layout">
        <div class="items">${S.cart.map((it) => `
          <article class="item" data-id="${it.id}">
            ${can(it)}
            <div><h3>${it.size}g ・ ${t('blend_no')} ${code(it)}</h3><div class="meta">${itemMeta(it)}</div>
              <div class="acts">
                <div class="qty sm" role="group" aria-label="${t('qty')}"><button data-cq="-1" ${it.qty <= 1 ? 'disabled' : ''} aria-label="−1">−</button><output>${it.qty}</output><button data-cq="1" ${it.qty >= 10 ? 'disabled' : ''} aria-label="+1">＋</button></div>
                <a class="link" href="#/blend?edit=${it.id}">${S.lang === 'ja' ? 'サイズ・味・名前を変える' : 'Change size, taste, name'}</a>
                <button class="link" data-rm>${t('remove')}</button>
              </div></div>
            <div class="ip num">${yen(lineTotal(it))}<small>${yen(unitPrice(it).unit)} × ${it.qty}</small></div>
          </article>`).join('')}
          <p style="margin-top:24px"><a class="link" href="#/blend">${S.lang === 'ja' ? 'もう一缶つくる' : 'Make another tin'}</a></p>
        </div>
        <aside class="aside" style="gap:14px">
          ${freebar()}
          <dl class="lines">
            <div><dt>${t('subtotal')}</dt><dd class="num">${yen(tt.sub)}</dd></div>
            ${tt.subDisc ? `<div><dt>${t('sub_off')}</dt><dd class="disc num">${S.lang === 'ja' ? '適用済み' : 'applied'} −${yen(tt.subDisc)}</dd></div>` : ''}
            ${tt.coupon ? `<div><dt>${t('discount')}（${HS.COUPON.code}）</dt><dd class="disc num">−${yen(tt.coupon)}</dd></div>` : ''}
            <div><dt>${t('ship')}</dt><dd class="num">${tt.ship ? yen(tt.ship) : t('free')}</dd></div>
          </dl>
          <div class="price-row"><span>${t('total')}</span><strong class="num">${yen(tt.total - tt.cod)}</strong></div>
          ${tt.cod ? '' : ''}
          <a class="btn block" href="#/checkout">${t('checkout')}</a>
          <p class="eta">${t('ship_eta', { d: fmtDate(etaDate()) })}</p>
        </aside>
      </div></div>
      <div class="mbar"><div class="p"><small>${t('total')}</small><strong class="num">${yen(tt.total - tt.cod)}</strong></div><a class="btn" href="#/checkout">${t('checkout')}</a></div>`;
    },
    mount: () => { if (S.cart.length) document.body.classList.add('has-mbar'); },
  };

  /* ===== チェックアウト ===== */
  const ja = () => S.lang === 'ja';
  const fld = (id, label, opts = {}) => {
    const v = S.co[id] ?? '';
    const req = !opts.optional;
    return `<div class="fl" ${opts.span ? 'style="grid-column:1/-1"' : ''}>
      <label for="f-${id}">${label}${req ? `<span class="tag">${t('req')}</span>` : `<span class="tag opt-tag">${ja() ? '任意' : 'Optional'}</span>`}</label>
      <input class="input" id="f-${id}" data-co="${id}" value="${esc(v)}" ${opts.attrs || ''} aria-describedby="e-${id} ${opts.help ? 'h-' + id : ''}">
      ${opts.help ? `<p class="help" id="h-${id}">${opts.help}</p>` : ''}
      <p class="err" id="e-${id}"></p></div>`;
  };
  const CHECKS = {
    0: () => {
      const e = {};
      const c = S.co;
      const order = ['email', 'last', 'first', 'lastK', 'firstK', 'tel', 'rLast', 'rFirst', 'rLastK', 'rFirstK', 'rTel', 'zip', 'pref', 'city'];
      if (!c.email) e.email = t('err_req'); else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = t('err_email');
      ['last', 'first', 'city'].forEach((k) => { if (!c[k].trim()) e[k] = t('err_req'); });
      if (ja()) ['lastK', 'firstK'].forEach((k) => { if (!c[k].trim()) e[k] = t('err_req'); else if (!/^[ァ-ヶー\s　]+$/.test(c[k])) e[k] = t('err_kana'); });
      if (!/^\d{7}$/.test(c.zip.replace(/[-ー－\s]/g, ''))) e.zip = c.zip ? t('err_zip') : t('err_req');
      if (!c.pref) e.pref = t('err_req');
      const tel = c.tel.replace(/[-ー－\s()]/g, '');
      if (!tel) e.tel = t('err_req'); else if (!/^\d{10,11}$/.test(tel)) e.tel = t('err_tel');
      if (c.gift) {
        ['rLast', 'rFirst'].forEach((k) => { if (!c[k].trim()) e[k] = t('err_req'); });
        if (ja()) ['rLastK', 'rFirstK'].forEach((k) => { if (!c[k].trim()) e[k] = t('err_req'); else if (!/^[ァ-ヶー\s　]+$/.test(c[k])) e[k] = t('err_kana'); });
        const rt = c.rTel.replace(/[-ー－\s()]/g, '');
        if (!rt) e.rTel = t('err_req'); else if (!/^\d{10,11}$/.test(rt)) e.rTel = t('err_tel');
      }
      const out = {}; order.forEach((k) => { if (e[k]) out[k] = e[k]; }); return out;
    },
    1: () => ({}),
    2: () => {
      const c = S.co, e = {};
      if (c.pay === 'card') {
        if (c.cardNo.replace(/\s/g, '').length < 14 || !/^\d{2}\/\d{2}$/.test(c.cardExp) || c.cardCvc.length < 3 || !c.cardName.trim()) e.cardNo = t('err_card');
      }
      return e;
    },
    3: () => (S.co.agree ? {} : { agree: t('agree_err') }),
  };
  function showErrors(e) {
    $$('.err[id^="e-"]').forEach((el) => (el.textContent = ''));
    $$('[data-co]').forEach((el) => el.removeAttribute('aria-invalid'));
    const keys = Object.keys(e);
    keys.forEach((k) => { const el = $('#e-' + k); if (el) el.textContent = e[k]; const f = $('#f-' + k); f && f.setAttribute('aria-invalid', 'true'); });
    if (keys.length) { const f = $('#f-' + keys[0]) || $('#e-' + keys[0]); f && (f.focus({ preventScroll: true }), f.scrollIntoView({ block: 'center', behavior: 'smooth' })); }
    return !keys.length;
  }
  function localISO(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function dateOptions() {
    const base = etaDate();
    let o = `<option value="">${t('date_any')}${ja() ? '・' : ' · '}${fmtDate(base)}〜</option>`;
    for (let i = 0; i < 14; i++) { const d = addDays(base, i); const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; o += `<option value="${v}" ${S.co.date === v ? 'selected' : ''}>${fmtDate(d)}</option>`; }
    return o;
  }
  function summary() {
    const tt = totals();
    return `
      <div class="items" style="border-top:0">${S.cart.map((it) => `<div class="item" style="grid-template-columns:64px 1fr auto;gap:14px;padding:14px 0">${can(it)}<div><h3 style="font-size:15px">${it.size}g ・ ${code(it)}</h3><p class="meta" style="margin:2px 0 0">${esc(it.name ? it.name.toUpperCase() : 'HASUMI')}${it.cont && it.cont !== 'tin' ? ' ・ ' + L(cont(it.cont)) : ''}${it.wrap !== 'none' ? ' ・ ' + L(wrap(it.wrap)) : ''}${it.sub !== 'once' ? ' ・ ' + L(subp(it.sub)) : ''} ・ ×${it.qty}</p></div><div class="ip num" style="font-size:15px">${yen(lineTotal(it))}</div></div>`).join('')}</div>
      <div class="fl"><label for="f-coupon" style="font-size:13px">${t('coupon')}</label>
        <div class="coupon"><input class="input" id="f-coupon" data-co="coupon" value="${esc(S.co.coupon)}" autocomplete="off" placeholder="${ja() ? 'お持ちの方のみ' : 'If you have one'}"><button class="btn ghost" type="button" data-coupon>${t('coupon_apply')}</button></div>
        <p class="${S.co.couponOk ? 'ok' : 'err'}" id="couponMsg">${S.co.couponOk ? t('coupon_ok') : ''}</p></div>
      <dl class="lines">
        <div><dt>${t('subtotal')}</dt><dd class="num">${yen(tt.sub)}</dd></div>
        ${tt.coupon ? `<div><dt>${t('discount')}（${HS.COUPON.code}）</dt><dd class="disc num">−${yen(tt.coupon)}</dd></div>` : ''}
        <div><dt>${t('ship')}</dt><dd class="num">${tt.ship ? yen(tt.ship) : t('free')}</dd></div>
        ${tt.cod ? `<div><dt>${ja() ? '代引き手数料' : 'COD fee'}</dt><dd class="num">${yen(tt.cod)}</dd></div>` : ''}
      </dl>
      <div class="price-row"><span>${t('total')}</span><strong class="num">${yen(tt.total)}</strong></div>`;
  }
  let sumOpen = false;
  views.checkout = {
    title: () => t('co_title'),
    html: () => {
      if (!S.cart.length) { setTimeout(() => location.replace(S.coFrom === 'one' ? '#/one' : '#/cart')); return ''; }
      if (S.co.step >= 3 && S.co.pay === 'card' && !S.co.cardNo) S.co.step = 2;
      if (S.co.date && S.co.date < localISO(etaDate())) S.co.date = '';
      const st = S.co.step, c = S.co;
      const stepsBar = `<ol class="steps">${t('co_steps').map((s, i) => `<li class="${i === st ? 'on' : i < st ? 'done' : ''}" ${i === st ? 'aria-current="step"' : ''}><b>${i + 1}</b>${s}</li>`).join('')}</ol>`;
      let body = '';
      if (st === 0) {
        const choice = (v, title, sub) => `<div class="payopt ${(c.gift ? '1' : '0') === v ? 'on' : ''}"><label><input type="radio" name="gift" value="${v}" data-co="gift" ${(c.gift ? '1' : '0') === v ? 'checked' : ''}><span style="display:grid;gap:2px">${title}<small style="font-weight:400;color:var(--sub);font-size:13px">${sub}</small></span></label></div>`;
        body = `
        <section class="form-sec"><h2 tabindex="-1">${ja() ? 'どこに届けますか？' : 'Where should we send it?'}</h2>
          <div class="payopts" role="radiogroup" aria-label="${ja() ? 'お届け先' : 'Delivery'}">
            ${choice('0', ja() ? 'ご自宅に届ける' : 'To me', ja() ? 'ご注文者（あなた）の住所にお届けします' : 'Ship to your own address')}
            ${choice('1', ja() ? '贈り物として、別の方に届ける' : 'As a gift to someone else', ja() ? '贈る相手の住所に直接お届けします。納品書に金額は載せません' : 'Ship directly to the recipient. Prices are hidden')}
          </div>
        </section>
        <section class="form-sec" style="margin-top:36px"><h2>${ja() ? 'ご注文者（あなた）' : 'You (the buyer)'}</h2>
          ${fld('email', t('email'), { attrs: 'type="email" autocomplete="email" inputmode="email"', help: t('email_help') })}
          <div class="grid2 keep">${fld('last', t('last'), { attrs: 'autocomplete="family-name"' })}${fld('first', t('first'), { attrs: 'autocomplete="given-name"' })}</div>
          ${ja() ? `<div class="grid2 keep">${fld('lastK', t('last_k'), { attrs: 'placeholder="ヤマダ"' })}${fld('firstK', t('first_k'), { attrs: 'placeholder="ハナコ"' })}</div>` : ''}
          ${fld('tel', t('tel'), { attrs: 'type="tel" inputmode="tel" autocomplete="tel"', help: ja() ? (c.gift ? 'ご注文について確認が必要なときに使います。' : '配送業者からの連絡にも使います。') : 'Used if we need to reach you.' })}
        </section>
        <section class="form-sec" style="margin-top:36px"><h2>${c.gift ? (ja() ? 'お届け先（贈る相手）' : 'Recipient') : (ja() ? 'お届け先（ご自宅）' : 'Your address')}</h2>
          ${c.gift ? `
            <div class="grid2 keep">${fld('rLast', t('last'), { attrs: 'autocomplete="off"' })}${fld('rFirst', t('first'), { attrs: 'autocomplete="off"' })}</div>
            ${ja() ? `<div class="grid2 keep">${fld('rLastK', t('last_k'), { attrs: 'placeholder="サトウ"' })}${fld('rFirstK', t('first_k'), { attrs: 'placeholder="カズコ"' })}</div>` : ''}` : ''}
          <div class="grid3">${fld('zip', t('zip'), { attrs: `inputmode="numeric" ${c.gift ? 'autocomplete="off"' : 'autocomplete="postal-code"'} maxlength="8"` })}
            <div class="fl"><label for="f-pref">${t('pref')}<span class="tag">${t('req')}</span></label>
              <select class="select" id="f-pref" data-co="pref" aria-describedby="e-pref"><option value="">${ja() ? '選んでください' : 'Select'}</option>${HS.PREFS.map((p) => `<option ${c.pref === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
              <p class="err" id="e-pref"></p></div></div>
          <p class="help" id="zipMsg" style="margin-top:-8px" aria-live="polite">${t('zip_help')}</p>
          ${fld('city', t('city'))}
          ${fld('bldg', t('bldg'), { optional: true })}
          ${c.gift ? `${fld('rTel', ja() ? '贈る相手の電話番号' : 'Recipient phone', { attrs: 'type="tel" inputmode="tel" autocomplete="off"', help: ja() ? '配送業者が相手の方に連絡するときに使います。' : 'For the courier only.' })}
            <label class="check"><input type="checkbox" data-co="hidePrice" ${c.hidePrice ? 'checked' : ''}><span>${t('hide_price')}</span></label>` : ''}
        </section>`;
      }
      if (st === 1) body = `
        <section class="form-sec"><h2 tabindex="-1">${t('co_steps')[1]}</h2>
          <div class="review-block"><h3>${t('ship_method')}</h3><p>${t('ship_std')} ・ ${totals().ship ? yen(totals().ship) : t('free')}</p></div>
          <div class="grid2">
            <div class="fl"><label for="f-date">${t('date')}</label><select class="select" id="f-date" data-co="date">${dateOptions()}</select></div>
            <div class="fl"><label for="f-time">${t('time')}</label><select class="select" id="f-time" data-co="time"><option value="">${t('time_any')}</option>${t('times').map((x) => `<option ${c.time === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          </div>
          <p class="help">${ja() ? '店舗でブレンドしてから発送するため、お届けは4日後以降になります。' : 'We blend before shipping, so delivery starts 4 days from today.'}</p>
        </section>`;
      if (st === 2) body = `
        <section class="form-sec"><h2 tabindex="-1">${t('co_steps')[2]}</h2>
          <div class="payopts" role="radiogroup" aria-label="${t('pay')}">
            ${[['card', t('pay_card')], ['apple', t('pay_apple')], ['konbini', t('pay_konbini')], ['cod', t('pay_cod')]].map(([id, lb]) => `
              <div class="payopt ${c.pay === id ? 'on' : ''}"><label><input type="radio" name="pay" value="${id}" data-co="pay" ${c.pay === id ? 'checked' : ''}>${lb}${id === 'card' ? '<span class="cards"><i>VISA</i><i>Mastercard</i><i>JCB</i><i>AMEX</i></span>' : ''}</label>
              ${c.pay === id ? `<div class="pay-body">${id === 'card' ? `
                <p class="demo-note">${t('card_demo')}</p>
                <button type="button" class="chip small" data-fillcard style="justify-self:start">${t('card_fill')}</button>
                ${fld('cardNo', t('card_no'), { attrs: 'inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="19"' })}
                <div class="grid2 keep">${fld('cardExp', t('card_exp'), { attrs: 'inputmode="numeric" autocomplete="off" placeholder="MM/YY" maxlength="5"' })}${fld('cardCvc', t('card_cvc'), { attrs: 'inputmode="numeric" autocomplete="off" placeholder="123" maxlength="4"' })}</div>
                ${fld('cardName', t('card_name'), { attrs: 'autocomplete="off" placeholder="HANAKO YAMADA"' })}`
                : `<p>${t(id + '_note')}</p>`}</div>` : ''}
              </div>`).join('')}
          </div>
        </section>`;
      if (st === 3) {
        const nm = (l, f, lk, fk) => `${esc(l)} ${esc(f)}${ja() && lk ? `（${esc(lk)} ${esc(fk)}）` : ''}${ja() ? ' 様' : ''}`;
        const addr = `〒${esc(c.zip.replace(/^(\d{3})(\d{4})$/, '$1-$2'))} ${esc(c.pref)}${esc(c.city)} ${esc(c.bldg)}<br>${c.gift ? `${nm(c.rLast, c.rFirst, c.rLastK, c.rFirstK)}<br>${esc(c.rTel)}` : `${nm(c.last, c.first, c.lastK, c.firstK)}<br>${esc(c.tel)}`}`;
        const buyer = `${nm(c.last, c.first, c.lastK, c.firstK)}<br>${esc(c.email)} ・ ${esc(c.tel)}`;
        const itemsHtml = S.cart.map((it) => `<p><b style="color:var(--ink)">${it.size}g ・ ${t('blend_no')} ${code(it)} × ${it.qty}</b><br>${ja() ? 'ラベル' : 'Label'}：${esc(it.name ? it.name.toUpperCase() : 'HASUMI')}${it.cont && it.cont !== 'tin' ? `<br>${ja() ? '容器' : 'Container'}：${L(cont(it.cont))}` : ''}${it.wrap !== 'none' ? `<br>${t('wrap')}：${L(wrap(it.wrap))}` : ''}${it.card ? `<br>${t('card')}：「${esc(it.card)}」` : ''}${it.sub !== 'once' ? `<br>${L(subp(it.sub))}（10%OFF）` : ''}</p>`).join('');
        const payL = { card: `${t('pay_card')}（**** ${esc(c.cardNo.replace(/\s/g, '').slice(-4))}）`, apple: t('pay_apple'), konbini: t('pay_konbini'), cod: t('pay_cod') }[c.pay];
        body = `
        <section class="form-sec"><h2 tabindex="-1">${t('co_steps')[3]}</h2>
          <p class="help" style="margin:0">${t('review_note')}</p>
          <div class="review-block"><header><h3>${ja() ? 'ご注文の品' : 'Items'}</h3><a class="link" href="${S.coFrom === 'one' ? '#/one' : '#/cart'}">${t('edit_step')}</a></header>${itemsHtml}</div>
          <div class="review-block"><header><h3>${c.gift ? (ja() ? 'お届け先（贈る相手）' : 'Recipient') : (ja() ? 'お届け先（ご自宅）' : 'Ship to')}</h3><button class="link" data-gostep="0">${t('edit_step')}</button></header><p>${addr}${c.gift && c.hidePrice ? `<br>${ja() ? '納品書に金額は載せません' : 'Prices hidden on packing slip'}` : ''}</p></div>
          <div class="review-block"><header><h3>${ja() ? 'ご注文者（あなた）' : 'Buyer'}</h3><button class="link" data-gostep="0">${t('edit_step')}</button></header><p>${buyer}</p></div>
          <div class="review-block"><header><h3>${t('co_steps')[1]}</h3><button class="link" data-gostep="1">${t('edit_step')}</button></header><p>${t('ship_std')} ・ ${c.date ? fmtDate(new Date(c.date + 'T00:00')) : t('date_any')} ・ ${c.time || t('time_any')}</p></div>
          <div class="review-block"><header><h3>${t('co_steps')[2]}</h3><button class="link" data-gostep="2">${t('edit_step')}</button></header><p>${payL}</p></div>
          <label class="check"><input type="checkbox" id="f-agree" data-co="agree" ${c.agree ? 'checked' : ''} aria-describedby="e-agree"><span>${t('agree')}（<a href="#/legal/privacy" target="_blank">${t('legal_privacy')}</a>）</span></label>
          <p class="err" id="e-agree"></p>
        </section>`;
      }
      const tt = totals();
      return `<div class="wrap"><div class="page-head" style="padding-bottom:0"><h1>${t('co_title')}</h1></div>
        <div class="co">
          <div>
            ${stepsBar}
            <form id="coForm" novalidate>${body}
              <div class="co-nav">
                ${st > 0 ? `<button type="button" class="back" data-back>${t('back')}</button>` : S.coFrom === 'one' ? `<a class="back" href="#/one" style="text-decoration:underline">${ja() ? '戻る' : 'Back'}</a>` : `<a class="back" href="#/cart" style="text-decoration:underline">${t('cart')}${ja() ? 'に戻る' : ''}</a>`}
                <button class="btn" type="submit">${st === 3 ? `${t('place')}（${yen(tt.total)}）` : t('next')}</button>
              </div>
            </form>
          </div>
          <div class="summary-col">
            <button class="sum-toggle" type="button" data-sumtoggle aria-expanded="${sumOpen}" aria-controls="coSum"><span>${sumOpen ? t('hide_summary') : t('show_summary')}</span><strong class="num">${yen(tt.total)}</strong></button>
            <aside class="aside ${sumOpen ? '' : 'collapsed'}" id="coSum"><h2 style="text-align:left">${t('summary')}</h2>${summary()}</aside>
          </div>
        </div></div>`;
    },
  };
  function rerenderCheckout() { render.keepScroll = true; const y = window.scrollY; render(); window.scrollTo(0, Math.min(y, $('.steps') ? $('.steps').getBoundingClientRect().top + window.scrollY - 90 : 0)); }
  function placeOrder() {
    const now = new Date();
    const no = `HS-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const tt = totals(); S.lastOrder = { no, email: S.co.email, items: S.cart.map((x) => Object.assign({}, x)), tt, total: tt.total, date: S.co.date, gift: S.co.gift, pay: S.co.pay, to: S.co.gift ? `${S.co.rLast} ${S.co.rFirst}` : `${S.co.last} ${S.co.first}`, addr: `${S.co.pref}${S.co.city} ${S.co.bldg}` };
    S.cart = []; S.co.step = 0; S.co.agree = false; S.co.couponOk = false; S.co.coupon = '';
    ['cardNo', 'cardExp', 'cardCvc', 'cardName'].forEach((k) => (S.co[k] = ''));
    save(); go('#/complete');
  }

  /* ===== 完了 ===== */
  views.complete = {
    title: () => t('done_title'),
    html: () => {
      const o = S.lastOrder;
      if (!o) return `<div class="wrap"><div class="page-head"><h1>${t('done_title')}</h1></div><p><a class="link" href="#/">${t('done_home')}</a></p></div>`;
      const first = o.items[0];
      const d = o.date ? new Date(o.date + 'T00:00') : etaDate();
      return `<div class="wrap"><div class="done">
        <div class="done-mark" aria-hidden="true"><svg viewBox="0 0 30 30"><path d="M7 15.5l5 5L23 9.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div style="display:grid;gap:12px"><h1 style="font-size:clamp(26px,3.4vw,36px)">${t('done_title')}</h1><p class="lead">${t('done_lead', { no: `<b class="num" style="color:var(--ink)">${o.no}</b>`, email: esc(o.email) })}</p></div>
        <div class="done-blend">${o.items.length > 1 ? `<div class="done-cans">${o.items.map((it) => can(it)).join('')}</div>` : can(first)}<div style="display:grid;gap:8px"><p class="help" style="margin:0">${t('done_blend')}</p><p class="code">${[...new Set(o.items.map(code))].join(' / ')}</p><p class="help" style="margin:0">${t('done_blend_help')}</p></div></div>
        ${o.to ? `<div class="review-block"><h3>${o.gift ? (ja() ? '贈り物のお届け先' : 'Gift to') : (ja() ? 'お届け先' : 'Ship to')}</h3><p>${esc(o.to)}${ja() ? ' 様' : ''} ・ ${esc(o.addr)}</p>${o.items.filter((it) => it.wrap !== 'none' || it.card).map((it) => `<p>${it.wrap !== 'none' ? L(wrap(it.wrap)) : ''}${it.card ? ` ・ ${t('card')}「${esc(it.card)}」` : ''}</p>`).join('')}</div>` : ''}
        <div style="display:grid;gap:12px"><h2 style="font-size:20px">${t('summary')}</h2>
          <dl class="lines" style="border-top:1px solid var(--ink)">${o.items.map((it) => `<div><dt>${it.size}g ・ ${code(it)} ・ ${esc(it.name ? it.name.toUpperCase() : 'HASUMI')}${it.sub !== 'once' ? ' ・ ' + L(subp(it.sub)) : ''} × ${it.qty}</dt><dd class="num">${yen(lineTotal(it))}</dd></div>`).join('')}
          ${o.tt && o.tt.coupon ? `<div><dt>${t('discount')}</dt><dd class="disc num">−${yen(o.tt.coupon)}</dd></div>` : ''}
          ${o.tt ? `<div><dt>${t('ship')}</dt><dd class="num">${o.tt.ship ? yen(o.tt.ship) : t('free')}</dd></div>` : ''}
          ${o.tt && o.tt.cod ? `<div><dt>${ja() ? '代引き手数料' : 'COD fee'}</dt><dd class="num">${yen(o.tt.cod)}</dd></div>` : ''}
          <div><dt><b style="color:var(--ink)">${t('total')}</b></dt><dd class="num"><b>${yen(o.total)}</b></dd></div></dl></div>
        <div style="display:grid;gap:12px"><h2 style="font-size:20px">${t('done_next')}</h2><ol>${t('done_steps').map((s) => `<li>${s.replace('{d}', fmtDate(d))}</li>`).join('')}</ol></div>
        <div class="done-acts">${S.coFrom === 'one' ? `<a class="btn ghost" href="#/one">${t('done_home')}</a>` : `<a class="btn" href="#/blend?preset=">${t('done_again')}</a><a class="btn ghost" href="#/">${t('done_home')}</a>`}</div>
      </div></div>`;
    },
  };

  /* ===== 静的ページ ===== */
  const page = (title, inner) => `<div class="wrap"><p class="crumb"><a href="#/">${ja() ? 'トップ' : 'Home'}</a> / ${title}</p><div class="page-head"><h1>${title}</h1></div><div class="prose">${inner}</div></div>`;
  views.about = {
    title: () => t('about_title'),
    html: () => page(t('about_title'), ja() ? `
      <div class="ph"><img src="img/blending.jpg" alt="抹茶を茶こしでふるう手元"></div>
      <p>葉澄は、清澄白河の小さな茶房です。宇治と八女から届く碾茶を店の石臼で挽き、ご注文ごとに数種類を合わせて、その方だけの一缶をつくっています。</p>
      <h2>なぜ配合するのか</h2>
      <p>抹茶の味は、茶葉の産地・摘む時期・挽き方で大きく変わります。決まった銘柄から選ぶのではなく、好みを先に聞いてから合わせるほうが「おいしい」に近づける、と考えています。</p>
      <h2>茶葉について</h2>
      <table><tr><th>産地</th><td>京都府宇治市・福岡県八女市（試作用の例）</td></tr><tr><th>等級</th><td>薄茶〜濃茶用の碾茶を4種</td></tr><tr><th>挽き方</th><td>店内の石臼で、1時間に約40gずつ</td></tr><tr><th>保存</th><td>未開封で6か月。開封後は冷暗所で1か月を目安に</td></tr></table>
      <h2>点て方（薄茶 1杯）</h2>
      <ol class="steps-howto"><li>茶碗をお湯で温め、お湯を捨てる</li><li>抹茶 2g（茶杓に2杯）を茶こしでふるい入れる</li><li>80℃くらいのお湯を70ml注ぐ</li><li>茶筅を手首で前後に振り、細かい泡が立ったら「の」の字を描いて引き上げる</li></ol>
      <div class="ph" style="aspect-ratio:1"><img src="img/whisk.jpg" alt="茶筅で抹茶を点てているところ" loading="lazy"></div>
      <h2>ラテにするなら</h2><p>抹茶 3g を少量のお湯でよく溶き、温めたミルク 150ml を注ぎます。苦味「しっかり」以上、口当たり「クリーミー」以上がおすすめです。</p>
      <p><a class="btn" href="#/blend">${t('nav_blend')}</a></p>` : `
      <div class="ph"><img src="img/blending.jpg" alt="Hands sifting matcha"></div>
      <p>Hasumi is a small tea room in Kiyosumi-Shirakawa, Tokyo. We stone-mill tencha from Uji and Yame and blend several for every order.</p>
      <h2>Why blend?</h2><p>Matcha changes with region, harvest, and milling. Asking your taste first gets closer to what you actually enjoy than picking from fixed grades.</p>
      <h2>Our leaves</h2>
      <table><tr><th>Origin</th><td>Uji, Kyoto · Yame, Fukuoka (sample)</td></tr><tr><th>Grades</th><td>Four tenchas, from usucha to koicha</td></tr><tr><th>Milling</th><td>In-store stone mill, about 40g an hour</td></tr><tr><th>Storage</th><td>6 months unopened; about a month once opened</td></tr></table>
      <h2>How to whisk (one bowl)</h2>
      <ol class="steps-howto"><li>Warm the bowl with hot water, then discard it</li><li>Sift in 2g of matcha (two scoops)</li><li>Pour 70ml of water at about 80°C</li><li>Whisk briskly from the wrist until fine foam forms</li></ol>
      <div class="ph" style="aspect-ratio:1"><img src="img/whisk.jpg" alt="Whisking matcha" loading="lazy"></div>
      <p><a class="btn" href="#/blend">${t('nav_blend')}</a></p>`),
  };
  views.gift = {
    title: () => t('gift_page_title'),
    html: () => page(t('gift_page_title'), `
      <div class="ph" style="aspect-ratio:1"><img src="img/gift.jpg" alt="${ja() ? '白い箱に入った缶' : 'A tin in a white box'}"></div>
      <p>${t('gift_lead')}</p>
      <h2>${ja() ? '包装を選ぶ' : 'Wrapping'}</h2>
      <table>${HS.WRAPS.map((w) => `<tr><th>${L(w)}</th><td>${w.price ? '+' + yen(w.price) : (ja() ? '無料' : 'Free')}・${L({ ja: w.dja, en: w.den })}</td></tr>`).join('')}</table>
      <h2>${ja() ? '贈るときのコツ' : 'Tips'}</h2>
      <ul><li>${ja() ? '相手の好みが分からなければ「はじめての一缶（1-2-2-2）」が無難です。' : 'Not sure of their taste? “Your first tin” (1-2-2-2) is a safe choice.'}</li>
      <li>${ja() ? 'ラベルには相手のお名前を。ローマ字で20文字まで入ります。' : 'Put their name on the label — up to 20 letters.'}</li>
      <li>${ja() ? 'ご購入手続きで「贈り物として別の住所に送る」を選ぶと、納品書に金額を載せずにお届けします。' : 'Choose “Send as a gift” at checkout to hide prices on the packing slip.'}</li></ul>
      <p><a class="btn" href="#/blend?preset=first">${ja() ? '贈り物の一缶をつくる' : 'Make a gift tin'}</a></p>`),
  };
  views.faq = { title: () => t('faq_title'), html: () => page(t('faq_title'), faqList(HS.FAQ)) };
  const legalNote = () => `<p class="demo-note">${ja() ? '試作用の仮の内容です。公開前に実際の事業者情報に差し替えます。' : 'Placeholder content for this mockup.'}</p>`;
  views['legal/tokusho'] = {
    title: () => t('legal_tokusho'),
    html: () => page(t('legal_tokusho'), `${legalNote()}<table>
      <tr><th>販売業者</th><td>葉澄 HASUMI MATCHA（屋号・仮）</td></tr><tr><th>運営責任者</th><td>（公開前に記載）</td></tr>
      <tr><th>所在地</th><td>東京都江東区清澄（仮）</td></tr><tr><th>電話番号</th><td>請求があれば遅滞なく開示します</td></tr>
      <tr><th>メールアドレス</th><td>hello@example.com</td></tr><tr><th>販売価格</th><td>各商品ページに税込で表示</td></tr>
      <tr><th>商品代金以外の必要料金</th><td>送料 ${yen(HS.SHIP_FEE)}（${yen(HS.FREE_SHIP)}以上で無料）、代金引換手数料 ${yen(HS.COD_FEE)}</td></tr>
      <tr><th>支払方法</th><td>クレジットカード、Apple Pay、コンビニ払い、代金引換</td></tr>
      <tr><th>引渡し時期</th><td>ご注文から2営業日以内に発送</td></tr>
      <tr><th>返品・交換</th><td>オーダーメイドのため、お客様都合の返品はお受けできません。不良品は到着後7日以内にご連絡ください。</td></tr>
      <tr><th>定期便</th><td>次回発送の5日前までにマイページから停止・変更できます。回数の縛りはありません。</td></tr></table>`),
  };
  views['legal/privacy'] = {
    title: () => t('legal_privacy'),
    html: () => page(t('legal_privacy'), `${legalNote()}<p>${ja() ? 'ご注文で受け取ったお名前・住所・電話番号・メールアドレスは、商品の発送とご連絡のためだけに使います。配送業者と決済代行会社以外に渡すことはありません。' : 'We use your name, address, phone, and email only to ship your order and contact you, and share them only with the courier and payment processor.'}</p>`),
  };
  views['legal/shipping'] = {
    title: () => t('legal_ship'),
    html: () => page(t('legal_ship'), `${legalNote()}<table>
      <tr><th>${ja() ? '配送' : 'Courier'}</th><td>${t('ship_std')}</td></tr>
      <tr><th>${t('ship')}</th><td>${yen(HS.SHIP_FEE)}${ja() ? '（全国一律）・' : ' flat · free over '}${yen(HS.FREE_SHIP)}${ja() ? '以上で無料' : ''}</td></tr>
      <tr><th>${ja() ? 'お届け' : 'Delivery'}</th><td>${ja() ? '2営業日以内に発送。配送日は4日後以降から指定できます。' : 'Ships within 2 business days. Choose a date 4+ days out.'}</td></tr>
      <tr><th>${ja() ? '返品' : 'Returns'}</th><td>${ja() ? 'オーダーメイドのため、お客様都合の返品は承っていません。初回に限り30gで一度だけ作り直します。' : 'Made to order, so no returns for change of mind. First orders get one free 30g re-blend.'}</td></tr></table>`),
  };

  /* ---------- 注文用紙（一枚の紙で選ぶ → ラベルを貼った商品 → 注文） ---------- */
  const sheetItem = () => {
    const sh = S.sheet, pr = HS.PRESETS.find((x) => x.id === sh.preset) || HS.PRESETS[0];
    return { size: +sh.size, b: pr.b, a: pr.a, u: pr.u, m: pr.m, name: '', wrap: 'none', card: '', sub: 'once', qty: sh.qty, cont: sh.cont };
  };
  const sheetPreset = () => HS.PRESETS.find((x) => x.id === S.sheet.preset) || HS.PRESETS[0];
  const box = (on) => `<i class="sq${on ? ' on' : ''}" aria-hidden="true"></i>`;
  function sheetHtml(o = {}) {
    const sh = S.sheet, ja = S.lang === 'ja', it = sheetItem();
    const row = (name, val, cur, main, sub) => `<label class="sh-opt"><input type="radio" name="${name}" value="${val}" ${String(cur) === String(val) ? 'checked' : ''}>${box(String(cur) === String(val))}<span class="sh-main">${main}</span>${sub ? `<span class="sh-sub">${sub}</span>` : ''}</label>`;
    return `
      <div class="sheet-desk"><form class="sheet" id="sheetForm" aria-label="${t('nav_sheet')}">
        <div class="sh-top"><span>葉澄 HASUMI MATCHA</span><span>ORDER SHEET</span></div>
        <${o.h || 'h1'} class="sh-title">${ja ? '注文用紙' : 'Order sheet'}</${o.h || 'h1'}>
        <fieldset><legend><span class="sh-n">01</span>${ja ? '種類' : 'Type'}</legend><div class="sh-grid two">
          ${HS.PRESETS.map((p) => row('preset', p.id, sh.preset, L(p), L({ ja: p.dja, en: p.den }))).join('')}</div></fieldset>
        <fieldset><legend><span class="sh-n">02</span>${ja ? 'グラム' : 'Grams'}</legend><div class="sh-grid three">
          ${HS.SIZES.map((z) => row('size', z.id, sh.size, `${z.id}g`, yen(z.price))).join('')}</div></fieldset>
        <fieldset><legend><span class="sh-n">03</span>${ja ? '容器' : 'Container'}</legend><div class="sh-grid three">
          ${HS.CONTAINERS.map((c) => row('cont', c.id, sh.cont, L(c), c.price ? (c.price > 0 ? '+' : '−') + yen(Math.abs(c.price)) : '')).join('')}</div></fieldset>
        <fieldset><legend><span class="sh-n">04</span>${ja ? '量' : 'Quantity'}</legend>
          <div class="sh-qty"><button type="button" data-shq="-1" aria-label="${ja ? '減らす' : 'Less'}">−</button><output id="shQty">${sh.qty}</output><button type="button" data-shq="1" aria-label="${ja ? '増やす' : 'More'}">+</button></div></fieldset>
        <div class="sh-foot"><div class="sh-total"><span>${ja ? '合計' : 'Total'}</span><b class="num" id="shTotal">${yen(lineTotal(it))}</b></div>
          <button class="sh-go" type="button" data-sheetnext>${ja ? 'ラベルを貼る' : 'Label it'}　${o.h ? '↓' : '→'}</button></div>
        ${o.after || ''}
      </form></div>`;
  }
  views.sheet = {
    title: () => t('nav_sheet'),
    html: () => sheetHtml(),
    mount: () => mountSheet(() => go('#/sheet/label')),
  };
  function mountSheet(onNext, onChange) {
    const f = $('#sheetForm');
    const upd = () => { $('#shTotal').textContent = yen(lineTotal(sheetItem())); onChange && onChange(); };
    f.addEventListener('change', (e) => {
      const el = e.target; if (!el.name) return;
      S.sheet[el.name] = el.name === 'size' ? +el.value : el.value; save();
      $$(`input[name="${el.name}"]`, f).forEach((x) => x.nextElementSibling.classList.toggle('on', x.checked));
      upd();
    });
    f.addEventListener('click', (e) => {
      if (e.target.closest('[data-sheetnext]')) { onNext(); return; }
      const b = e.target.closest('[data-shq]'); if (!b) return;
      S.sheet.qty = Math.max(1, Math.min(10, S.sheet.qty + +b.dataset.shq)); save();
      $('#shQty').textContent = S.sheet.qty; upd();
    });
  }
  function labelStage() {
    const it = sheetItem(), pr = sheetPreset(), c = cont(it.cont), [l, tp, w, h] = c.box;
    const lines = ['HASUMI', pr.en.toUpperCase(), `${it.size}g`, `No. ${code(it)}`];
    return `<div class="stage"><img src="img/${c.img}.jpg" alt="${esc(L(c))}">
          <div class="plabel" style="left:${l}%;top:${tp}%;width:${w}%;height:${h}%">${lines.map((x, i) => `<span class="pl-l pl-${i}" style="--n:${x.length};--d:${0.9 + i * 0.45}s">${esc(x)}</span>`).join('')}</div></div>
        <p class="sh-sum"><span>${esc(L(pr))} ・ ${it.size}g ・ ${esc(L(c))} × ${it.qty}</span><b class="num">${yen(lineTotal(it))}</b></p>`;
  }
  function sheetToCart() {
    const it = sheetItem();
    const same = S.cart.find((x) => ['size', 'b', 'a', 'u', 'm', 'name', 'wrap', 'card', 'sub', 'cont'].every((k) => x[k] === it[k]));
    let capped = false;
    if (same) { capped = same.qty + it.qty > 10; same.qty = Math.min(10, same.qty + it.qty); }
    else S.cart.push(Object.assign(it, { id: Math.random().toString(36).slice(2, 9) }));
    save();
    return { it: same || it, updated: !!same, capped };
  }
  views['sheet/label'] = {
    title: () => (S.lang === 'ja' ? 'ラベルを貼った商品' : 'Your labeled tea'),
    html: () => {
      const ja = S.lang === 'ja';
      return `
      <div class="sheet-desk"><div class="sheet sheet-done">
        <div class="sh-top"><span>葉澄 HASUMI MATCHA</span><span>ORDER SHEET</span></div>
        ${labelStage()}
        <div class="sh-foot"><a class="sh-back" href="#/sheet">← ${ja ? '用紙に戻る' : 'Back to the sheet'}</a><button class="sh-go" type="button" data-sheetorder>${ja ? 'この内容で注文する' : 'Order this'}　→</button></div>
      </div></div>`;
    },
    mount: () => {
      $('[data-sheetorder]').addEventListener('click', () => { sheetToCart(); S.co.step = 0; save(); go('#/checkout'); });
    },
  };

  /* ---------- 1ページ版（説明 → 選ぶ → ラベル → カート まで1枚で） ---------- */
  views.one = {
    title: () => (S.lang === 'ja' ? 'オーダーメイド抹茶' : 'Made-to-order matcha'),
    html: () => {
      const ja = S.lang === 'ja';
      return `
    <section class="hero ${S.lang}">
      <div class="hero-text">
        <h1 class="hero-v ${S.lang}">${esc(t('hero_v'))}</h1>
        <div class="hero-side">
          <p class="lead">${t('hero_lead')}</p>
          <div class="hero-actions"><button class="btn" data-jump="order">${ja ? '注文する' : 'Order now'}</button></div>
          <p class="hero-note">${t('hero_note')}</p>
        </div>
      </div>
      <div class="hero-img"><img src="img/${({ kasumi: 'hero-can', yoru: 'hero-yoru', pop: 'hero-pop', gallery: 'hero-gallery', shu: 'hero-shu', lab: 'hero-lab', label: 'hero-label', machiya: 'hero-machiya', film: 'hero-film' })[S.theme]}.jpg" alt="${ja ? '抹茶の雫がかかった缶と、抹茶をすくった茶匙' : 'A tin with matcha powder, beside a scoop of matcha'}" style="object-position:${({ kasumi: '72% 50%', yoru: '70% 50%', pop: '60% 50%', gallery: '50% 50%', shu: '60% 50%', lab: '62% 50%', label: '62% 50%', machiya: '64% 50%', film: '66% 50%' })[S.theme]}"></div>
    </section>

    <section class="sec" id="o-how"><div class="wrap">
      <div class="sec-head"><h2>${t('how_title')}</h2></div>
      <ol class="how">${t('how').map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    </div></section>

    <section class="one-order" id="o-order">
      ${sheetHtml({ h: 'h2', after: '<div class="one-label" id="oneLabel" hidden></div>' })}
    </section>

    <section class="sec" id="o-shop"><div class="wrap split rev">
      <div class="ph wide"><img src="img/blending.jpg" alt="${ja ? '抹茶を茶こしでふるう手元' : 'Hands sifting matcha'}" loading="lazy"></div>
      <div class="txt"><h2>${t('shop_title')}</h2><p class="lead">${t('shop_lead')}</p></div>
    </div></section>

    <section class="sec" id="o-voice"><div class="wrap">
      <div class="sec-head"><h2>${t('reviews_title')}</h2></div>
      <div class="reviews">${HS.REVIEWS.map((r) => `<figure class="review" style="margin:0"><q>${L(r)}</q><figcaption class="who">${r.name}<b>${t('blend_no')} ${r.blend}</b></figcaption></figure>`).join('')}</div>
    </div></section>

    <section class="sec" id="o-faq"><div class="wrap">
      <div class="sec-head"><h2>${t('nav_faq')}</h2></div>
      ${faqList(HS.FAQ)}
      <p style="margin-top:36px"><button class="btn" data-jump="order">${ja ? '注文用紙に戻る' : 'Back to the order sheet'}</button></p>
    </div></section>`;
    },
    mount: () => {
      const box = $('#oneLabel'), ja = S.lang === 'ja';
      const paint = () => {
        box.innerHTML = `<div class="one-label-in">${labelStage()}
          <div class="sh-foot"><span></span><button class="sh-go" type="button" data-oneadd>${ja ? 'この内容で注文する' : 'Order this'}　→</button></div></div>`;
      };
      mountSheet(() => {
        paint(); box.hidden = false;
        $('[data-sheetnext]').hidden = true;
        const top = box.getBoundingClientRect().top + scrollY - ($('#siteHeader') ? $('#siteHeader').offsetHeight : 0) - 16;
        scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }, () => { if (!box.hidden) paint(); });
      box.addEventListener('click', (e) => {
        if (!e.target.closest('[data-oneadd]')) return;
        S.cart = []; sheetToCart(); S.co.step = 0; S.coFrom = 'one'; save(); go('#/checkout');
      });
    },
  };
  views.notfound = { html: () => `<div class="wrap"><div class="page-head"><h1>${t('notfound')}</h1></div><p><a class="link" href="#/">${t('done_home')}</a></p><div style="height:120px"></div></div>` };

  /* ---------- イベント ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, a');
    if (!el) { if (e.target.id === 'scrim' && Date.now() - openedAt > 450) closeDrawer(); return; }
    const ds = el.dataset;
    if (el.classList.contains('skip')) { e.preventDefault(); $('#app').focus(); return; }
    if ('close' in ds) { closeDrawer(); return; }
    if ('tbtoggle' in ds) { themeOpen = !themeOpen; renderThemeBar(); $('[data-tbtoggle]').focus(); return; }
    if (ds.theme) { S.theme = ds.theme; save(); render.focusSel = null; render.keepScroll = true; const y = scrollY; render(); scrollTo(0, y); $(`[data-theme="${ds.theme}"]`) && $(`[data-theme="${ds.theme}"]`).focus(); return; }
    if (ds.lang) { S.lang = ds.lang; save(); render.focusSel = `[data-lang="${ds.lang}"]`; render.keepScroll = true; const y = scrollY; render(); scrollTo(0, y); return; }
    if (ds.jump) { e.preventDefault(); if (el.closest('#drawer')) closeDrawer(true); jump(ds.jump); return; }
    if (el.id === 'menuBtn') { openMenu(); return; }
    if (el.closest('#drawer') && el.tagName === 'A') { closeDrawer(); return; }
    if ('quiz' in ds) { Q = { i: 0, ans: [] }; renderQuiz(); return; }
    if (ds.qa != null) { Q.ans[Q.i] = +ds.qa; Q.i++; renderQuiz(); return; }
    if ('qback' in ds) { Q.i--; Q.ans.length = Q.i; renderQuiz(); return; }
    if ('qretry' in ds) { Q = { i: 0, ans: [] }; renderQuiz(); return; }
    if ('qapply' in ds) {
      Object.assign(S.draft, quizResult()); save(); closeDrawer();
      if (route().path === 'blend') { syncBlendInputs(); updateBlend(); toast(S.lang === 'ja' ? `配合 ${code(S.draft)} にしました` : `Set to blend ${code(S.draft)}`); }
      else go('#/blend');
      return;
    }
    if (ds.demo) { demo[ds.demo] = +ds.v; $$(`[data-demo="${ds.demo}"]`).forEach((b) => b.setAttribute('aria-pressed', b === el)); $('#demoCan').innerHTML = can(Object.assign({ size: 30, name: '' }, demo), 'pop'); $('#demoCode').textContent = `${t('blend_no')} ${code(demo)}`; return; }
    if ('demoGo' in ds) { Object.assign(S.draft, demo); save(); go('#/blend'); return; }
    if (ds.preset) { const p = HS.PRESETS.find((x) => x.id === ds.preset); Object.assign(S.draft, { b: p.b, a: p.a, u: p.u, m: p.m }); syncBlendInputs(); updateBlend(); return; }
    if (ds.q) { S.draft.qty = Math.max(1, Math.min(10, S.draft.qty + +ds.q)); updateBlend(false); return; }
    // カート
    const item = el.closest('.item[data-id]');
    if (item && ds.cq) { const it = S.cart.find((x) => x.id === item.dataset.id); it.qty = Math.max(1, Math.min(10, it.qty + +ds.cq)); save(); render.focusSel = `.item[data-id="${it.id}"] [data-cq="${it.qty >= 10 ? -1 : it.qty <= 1 ? 1 : ds.cq}"]`; render.keepScroll = true; const y = scrollY; render(); scrollTo(0, y); return; }
    if (item && 'rm' in ds) {
      const idx = S.cart.findIndex((x) => x.id === item.dataset.id); const [rm] = S.cart.splice(idx, 1); save();
      render.focusSel = '.item [data-rm], [data-undo]'; render.keepScroll = true; const y = scrollY; render(); scrollTo(0, y);
      undoItem = { rm, idx };
      toast(`${S.lang === 'ja' ? '削除しました' : 'Removed'}　<button class="link" data-undo style="color:#cfe3b0">${S.lang === 'ja' ? '元に戻す' : 'Undo'}</button>`, 6000);
      return;
    }
    if ('undo' in ds && undoItem) { S.cart.splice(undoItem.idx, 0, undoItem.rm); undoItem = null; save(); $('#toast').classList.remove('show'); $('#toast').style.pointerEvents = 'none'; if (route().path === 'cart') { render.keepScroll = true; const y = scrollY; render(); scrollTo(0, y); } else bumpCart(); return; }
    // チェックアウト
    if ('back' in ds) { S.co.step = Math.max(0, S.co.step - 1); save(); render.focusSel = '.form-sec h2'; rerenderCheckout(); return; }
    if (ds.gostep) { S.co.step = +ds.gostep; save(); render.focusSel = '.form-sec h2'; rerenderCheckout(); return; }
    if ('sumtoggle' in ds) { sumOpen = !sumOpen; $('#coSum').classList.toggle('collapsed', !sumOpen); el.setAttribute('aria-expanded', sumOpen); $('span', el).textContent = sumOpen ? t('hide_summary') : t('show_summary'); return; }
    if ('fillcard' in ds) { Object.assign(S.co, { cardNo: '4242 4242 4242 4242', cardExp: '12/29', cardCvc: '123', cardName: 'TEST USER' }); save(); ['cardNo', 'cardExp', 'cardCvc', 'cardName'].forEach((k) => { const f = $('#f-' + k); if (f) f.value = S.co[k]; }); showErrors({}); return; }
    if ('coupon' in ds) {
      const v = S.co.coupon.trim().toUpperCase();
      S.co.couponOk = v === HS.COUPON.code; save();
      render.focusSel = '[data-coupon]'; rerenderCheckout();
      const m = $('#couponMsg'); if (m && !S.co.couponOk) { m.className = 'err'; m.textContent = t('coupon_ng'); }
      return;
    }
  });
  let undoItem = null;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab' && $('#drawer').classList.contains('open')) {
      const f = $$('#drawer button, #drawer a, #drawer input, #drawer textarea').filter((x) => !x.disabled && x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  function syncBlendInputs() {
    const d = S.draft;
    ['b', 'a', 'u', 'm'].forEach((k) => { const r = $(`#${k}-${d[k]}`); if (r) r.checked = true; });
  }
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.form && el.form.id === 'blendForm' && el.type === 'radio') {
      const k = el.name; S.draft[k] = k === 'wrap' || k === 'sub' ? el.value : +el.value;
      if (k === 'wrap') $('#cardBox').hidden = el.value === 'none';
      updateBlend(['b', 'a', 'u', 'm', 'size'].includes(k));
    }
    if (el.dataset && el.dataset.co) {
      const k = el.dataset.co;
      if (el.type === 'checkbox') S.co[k] = el.checked;
      else S.co[k] = el.value;
      save();
      if (k === 'gift') { S.co.gift = el.value === '1'; save(); render.focusSel = `input[name="gift"][value="${el.value}"]`; rerenderCheckout(); }
      if (k === 'pay') { rerenderCheckout(); const r = $(`input[name="pay"][value="${el.value}"]`); r && r.focus(); }
      if (k === 'agree' && el.checked) $('#e-agree').textContent = '';
    }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'nm') { S.draft.name = el.value; $('#nmCount').textContent = `${el.value.length}/20`; updateBlend(false); }
    if (el.id === 'cardMsg') { S.draft.card = el.value; $('#cardCount').textContent = `${el.value.length}/100`; save(); }
    if (el.dataset && el.dataset.co && el.type !== 'checkbox' && el.type !== 'radio') {
      const k = el.dataset.co;
      if (k === 'cardNo') { const v = el.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); el.value = v; }
      if (k === 'cardExp') { let v = el.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); el.value = v; }
      if (k === 'cardCvc') el.value = el.value.replace(/\D/g, '').slice(0, 4);
      S.co[k] = el.value; save();
      if (k === 'coupon' && S.co.couponOk && el.value.trim().toUpperCase() !== HS.COUPON.code) { S.co.couponOk = false; save(); const pos = el.selectionStart; render.focusSel = '#f-coupon'; rerenderCheckout(); const f = $('#f-coupon'); f && f.setSelectionRange(pos, pos); return; }
      if (el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); const er = $('#e-' + k); er && (er.textContent = ''); }
      if (k === 'zip') {
        const z = el.value.replace(/[-ー－\s]/g, '');
        const msg = $('#zipMsg');
        if (z.length === 7) {
          const hit = HS.ZIP[z];
          if (hit) { S.co.pref = hit[0]; S.co.city = hit[1]; $('#f-pref').value = hit[0]; $('#f-city').value = hit[1]; $('#e-pref').textContent = ''; $('#e-city').textContent = ''; msg.textContent = t('zip_found'); msg.style.color = 'var(--matcha)'; save(); }
          else { msg.textContent = t('zip_none'); msg.style.color = ''; }
        } else { msg.textContent = t('zip_help'); msg.style.color = ''; }
      }
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'blendForm') {
      if (!nameValid()) { $('#nm').focus(); return; }
      const it = Object.assign({}, S.draft, { name: S.draft.name.trim(), card: S.draft.wrap === 'none' ? '' : S.draft.card });
      let updated = false, capped = false;
      if (editId) { const i = S.cart.findIndex((x) => x.id === editId); if (i > -1) { S.cart[i] = Object.assign(it, { id: editId }); updated = true; } }
      if (!updated) {
        const same = S.cart.find((x) => ['size', 'b', 'a', 'u', 'm', 'name', 'wrap', 'card', 'sub', 'cont'].every((k) => x[k] === it[k]));
        if (same) { capped = same.qty + it.qty > 10; same.qty = Math.min(10, same.qty + it.qty); Object.assign(it, same); }
        else S.cart.push(Object.assign(it, { id: Math.random().toString(36).slice(2, 9) }));
      }
      S.draft.qty = 1; save(); bumpCart();
      if (updated) { editId = null; draftBeforeEdit = null; S.draft.qty = 1; save(); history.replaceState(null, '', '#/blend'); $$('[data-addbtn]').forEach((b) => (b.textContent = t('add_cart'))); }
      updateBlend(false);
      openAdded(it, updated, capped);
    }
    if (e.target.id === 'coForm') {
      const st = S.co.step;
      if (st === 0) S.co.zip = S.co.zip.replace(/[-ー－\s]/g, '');
      if (!showErrors(CHECKS[st]())) return;
      if (st === 3) {
        for (let i = 0; i < 3; i++) { const er = CHECKS[i](); if (Object.keys(er).length) { S.co.step = i; save(); rerenderCheckout(); showErrors(er); return; } }
        placeOrder(); return;
      }
      S.co.step = st + 1; save(); render.focusSel = '.form-sec h2'; rerenderCheckout();
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
