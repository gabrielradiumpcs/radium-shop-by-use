/* Radium demo, Shop by Use: shared header (charcoal band + Gaming / Work / Gear switch), desktop rail, footer, menu, search,
   cart drawer (PCs and gear), filter sheet, sales mode, tiles and helpers.
   Cart in localStorage ("rsu-cart"), sales mode in localStorage ("rsu-sale": 1 or 0). Nothing is sent anywhere. */
(function () {
  var D = window.RD_DATA, RD = window.RD = { D: D };
  var doc = document, root = doc.documentElement, body = doc.body;

  /* ---------- helpers ---------- */
  RD.$ = function (s, el) { return (el || doc).querySelector(s); };
  RD.$$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  RD.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  RD.fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-AU'); };
  RD.S = ''; RD.SL = ''; /* owner rule 30 Nov 2026: no labels on figures */
  RD.icon = function (n, cls) { return '<svg class="' + (cls === undefined ? 'ic' : cls) + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  RD.param = function (k) { return new URLSearchParams(location.search).get(k); };
  RD.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var esc = RD.esc;

  /* ---------- catalogue ---------- */
  RD.products = D.products;
  RD.gaming = D.products.filter(function (p) { return p.type !== 'w'; });
  RD.workstations = D.products.filter(function (p) { return p.type === 'w'; });
  RD.gear = D.gear;
  RD.find = function (id) {
    var all = D.products.concat(D.gear);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  };
  RD.cat = function (k) { return D.cats.filter(function (c) { return c.k === k; })[0] || null; };
  RD.url = function (p) { return (p.cat ? 'item.html?id=' : 'pc.html?id=') + encodeURIComponent(p.id); };
  RD.specs = function (p) { return p.cat ? p.sp : p.gpu.replace(/ \d+GB$/, '') + ', ' + p.cpu + ', ' + p.ram + ' GB'; };
  RD.resIdx = { 1080: 0, 1440: 1, 2160: 2 };
  RD.resName = { 1080: '1080p', 1440: '1440p', 2160: '4K' };
  RD.src = function (f, w) { return D.cdn2 + f + '?width=' + (w || 600); };

  /* workshop still (img/), used where a PC has no clean listing photo */
  RD.img = function (st, o) {
    o = o || {};
    var style = 'object-position:' + (st.p || '50% 50%') + (st.z ? ';transform:scale(' + st.z + ');transform-origin:' + (st.o || '50% 50%') : '');
    return '<img src="img/' + st.f + '" alt="' + esc(o.alt === undefined ? st.alt : o.alt) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="' + style + '">';
  };
  /* a product's lead photo: its own listing photo, gear shot, or the stand-in still */
  RD.pic = function (p, o) {
    o = o || {};
    var f = p.cat ? p.img : (p.ph && p.ph[0]);
    if (!f) return RD.img(p.img, { alt: o.alt === undefined ? p.name : o.alt, eager: o.eager });
    return '<img src="' + RD.src(f, o.w || 500) + '" alt="' + esc(o.alt === undefined ? p.name : o.alt) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  };
  RD.box = function (p) { return p.cat ? ' w"' + (p.bg ? ' style="background:' + p.bg + '"' : '') + ' data-x="' : ''; };

  /* ---------- dispatch dates (like the live dispatch-dates snippet) ---------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
  function dstr(d, withMonth) { return DAYS[d.getDay()] + ' ' + d.getDate() + (withMonth === false ? '' : ' ' + MON[d.getMonth()]); }
  RD.ship = function (p) {
    var now = new Date(), a, b;
    if (p.ship === 'rts') { a = addBiz(now, now.getHours() < 12 && now.getDay() % 6 ? 1 : 2); return { rts: true, date: a, short: 'Usually out ' + dstr(a), range: 'Ready to ship, usually out ' + dstr(a) }; }
    var lead = p.cat ? RD.cat(p.cat).lead : p.ship === 'custom' ? [10, 15] : [5, 8];
    a = addBiz(now, lead[0]); b = addBiz(now, lead[1]);
    return { rts: false, date: b, short: 'Usually ships by ' + dstr(b), range: 'Usually ships ' + dstr(a, a.getMonth() !== b.getMonth()) + ' to ' + dstr(b) };
  };

  /* ---------- sales mode ---------- */
  RD.sale = function () { var v = RD.store.get('rsu-sale', null); return v === null ? D.campaign.on : v === 1; };
  RD.setSale = function (on) { RD.store.set('rsu-sale', on ? 1 : 0); root.classList.toggle('sale', on); doc.dispatchEvent(new CustomEvent('rd:sale', { detail: on })); RD.renderCart(); syncSaleSwitch(); };

  /* ---------- pricing ---------- */
  RD.defaults = function (p) {
    if (p.cat) return { qty: 1 };
    var sel = { mem: p.ram, sto: p.sto, sto2: 0, cool: 'stock', win: 'none', war: 3, theme: null, grill: null };
    if (p.type !== 'w' && RD.sale()) sel.grill = { d: 'logo', c: 'black', n: 3 };
    return sel;
  };
  RD.groups = function (p) {
    return [
      { k: 'mem', label: 'Memory', opts: D.memOpts(p) },
      { k: 'sto', label: 'Storage', opts: D.up.sto },
      { k: 'sto2', label: 'Second drive', opts: D.up.sto2 },
      { k: 'cool', label: 'Cooler', opts: D.up.cool },
      { k: 'win', label: 'Windows', opts: D.up.win },
      { k: 'war', label: 'Warranty', opts: D.up.war }
    ];
  };
  function optOf(g, val) { for (var i = 0; i < g.opts.length; i++) if (String(g.opts[i].v) === String(val)) return g.opts[i]; return g.opts[0]; }
  RD.grillPrice = function (g, p) {
    if (!g) return 0;
    var pk = D.grills.packs.filter(function (x) { return x.v === g.n; })[0] || D.grills.packs[0];
    if (p && p.type !== 'w' && RD.sale() && g.n === 3) return 0;
    return g.c === 'colour' ? pk.multi : pk.price;
  };
  RD.theme = function (id) { return D.themes.filter(function (t) { return t.id === id; })[0] || null; };
  RD.grillDesign = function (id) { return D.grills.designs.filter(function (d) { return d.id === id; })[0] || D.grills.designs[0]; };
  RD.price = function (p, sel) {
    if (p.cat) return { total: p.price * ((sel && sel.qty) || 1), ups: [], adds: [] };
    var total = p.price, ups = [], adds = [];
    RD.groups(p).forEach(function (g) { var o = optOf(g, sel[g.k]); total += o.add; if (o.add) ups.push({ label: g.k === 'sto2' ? o.label + ' second drive' : g.k === 'war' ? o.label + ' warranty' : g.k === 'sto' ? o.label + ' SSD' : g.k === 'mem' ? o.label + ' memory' : o.label, add: o.add }); });
    var t = sel.theme && RD.theme(sel.theme);
    if (t) { total += t.price; adds.push({ label: t.name + ' theme pack', add: t.price }); }
    if (sel.grill) {
      var gp = RD.grillPrice(sel.grill, p), gd = RD.grillDesign(sel.grill.d), col = gd.only || sel.grill.c;
      total += gp; adds.push({ label: 'Fan grills, ' + gd.name + ', ' + (col === 'colour' ? 'multicolour' : col) + ', ' + sel.grill.n + '-pack', add: gp, free: gp === 0 });
    }
    return { total: total, ups: ups, adds: adds };
  };

  /* ---------- cart ---------- */
  /* Drop cart lines whose product no longer exists, so a stale line can't break the cart. */
  function okLines(a) { return (Array.isArray(a) ? a : []).filter(function (l) { return l && (l.build || RD.find(l.pid)); }); }
  var cart = okLines(RD.store.get('rsu-cart', []));
  if (!Array.isArray(cart)) cart = [];
  cart = cart.filter(function (l) { return l && l.sel && (l.build ? l.build.parts : RD.find(l.pid)); });
  function lineTotal(l) { return l.build ? l.build.total : RD.price(RD.find(l.pid), l.sel).total; }
  function save() { RD.store.set('rsu-cart', cart); RD.renderCart(); }
  RD.cart = {
    lines: function () { return cart; },
    get: function (id) { return cart.filter(function (l) { return l.id === id; })[0] || null; },
    add: function (pid, sel) { var l = { id: 'l' + Date.now().toString(36), pid: pid, sel: sel }; cart.push(l); save(); return l; },
    addGear: function (pid) {
      var l = cart.filter(function (x) { return x.pid === pid; })[0];
      if (l) { l.sel.qty = (l.sel.qty || 1) + 1; save(); return l; }
      return RD.cart.add(pid, { qty: 1 });
    },
    update: function (id, sel) { cart.forEach(function (l) { if (l.id === id) l.sel = sel; }); save(); },
    addBuild: function (b, editId) {
      var l = editId && cart.filter(function (x) { return x.id === editId && x.build; })[0];
      if (l) { l.build = b; save(); return l; }
      l = { id: 'l' + Date.now().toString(36), pid: 'build', sel: { qty: 1 }, build: b }; cart.push(l); save(); return l;
    },
    remove: function (id) { cart = cart.filter(function (l) { return l.id !== id; }); save(); },
    count: function () { return cart.reduce(function (s, l) { return s + ((l.sel && l.sel.qty) || 1); }, 0); },
    total: function () { return cart.reduce(function (s, l) { return s + lineTotal(l); }, 0); }
  };

  /* ---------- markup ---------- */
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></symbol>' +
    '<symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></symbol>' +
    '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 12 12"><path d="M2 1.2v9.6L10.4 6Z"/></symbol>' +
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>' +
    '<symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2"/><circle cx="9" cy="16.5" r="2"/></symbol>' +
    '<symbol id="i-sort" viewBox="0 0 24 24"><path d="M4 7h16M4 12h11M4 17h6"/></symbol>' +
    '<symbol id="i-truck" viewBox="0 0 24 24"><path d="M3.5 6.5h10.5v9H3.5zM14 9.5h3.6l2.9 3.2v2.8H14"/><circle cx="7.3" cy="17.3" r="1.7"/><circle cx="16.8" cy="17.3" r="1.7"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3.6 5.2 6.2v5.3c0 4.1 2.9 7.3 6.8 8.9 3.9-1.6 6.8-4.8 6.8-8.9V6.2L12 3.6Z"/><path d="m9 12 2.2 2.2L15.3 10"/></symbol>' +
    '<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4.5 6h15v10h-8.2l-4.3 3.4V16H4.5V6Z"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 20.8s-6.3-5.7-6.3-10.6a6.3 6.3 0 0 1 12.6 0c0 4.9-6.3 10.6-6.3 10.6Z"/><circle cx="12" cy="10.2" r="2.2"/></symbol>' +
    '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/></symbol>' +
    '<symbol id="i-card" viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h3"/></symbol>' +
    '<symbol id="i-return" viewBox="0 0 24 24"><path d="M4 9h12a4 4 0 0 1 0 8H9"/><path d="m7.5 5.5-3.5 3.5 3.5 3.5"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="m4 7 8 6 8-6"/></symbol>' +
    '</svg>';
  var nav = body.getAttribute('data-nav') || '', use = body.getAttribute('data-use') || '';
  var USES = [['gaming', 'gaming-pcs.html', 'Gaming'], ['work', 'workstations.html', 'Work'], ['gear', 'gear.html', 'Gear']];
  function segHTML(cls) {
    return '<nav class="useg ' + cls + '" aria-label="Shop by use">' + USES.map(function (u) {
      return '<a href="' + u[1] + '" data-use="' + u[0] + '"' + (u[0] === use ? ' aria-current="page"' : '') + '>' + u[2] + '</a>';
    }).join('') + '</nav>';
  }
  RD.setUse = function (k) { RD.$$('.useg a').forEach(function (a) { if (a.getAttribute('data-use') === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); };
  var CN = [['gaming', 'gaming-pcs.html', 'Gaming PCs'], ['ws', 'workstations.html', 'Workstations']]
    .concat(D.cats.map(function (c) { return [c.k, 'gear.html?cat=' + c.k, c.name]; }))
    .concat([['build', 'builder.html', 'Build your own'], ['deals', 'deals.html', 'Deals']]);
  var curKey = nav === 'gear' ? (RD.param('cat') || '') : nav;
  RD.markNav = function (k) { RD.$$('.cn [data-k], .menu [data-k]').forEach(function (a) { if (a.getAttribute('data-k') === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); };
  var MARK_L = '<a class="mark" href="index.html" aria-label="Radium, home"><img src="logo/radium-lockup-light-ink.png" alt="" width="73" height="28"></a>';
  var MARK_D = '<a class="mark" href="index.html" aria-label="Radium, home"><img src="logo/radium-lockup-dark-ink.png" alt="" width="73" height="28"></a>';
  var HEADER = '<a class="skip" href="#main">Skip to content</a>' +
    '<div class="util"><div class="in"><span>' + RD.icon('truck') + 'Free shipping on PCs over $1,000</span><span>' + RD.icon('shield') + '3-year warranty, parts and labour</span>' +
    '<span>' + RD.icon('chat') + 'Lifetime tech support</span><span>' + RD.icon('pin') + 'Built in Yarraville, Melbourne</span>' +
    '<a href="deals.html" data-sale>' + esc(D.campaign.text) + '</a><a href="contact.html" data-nosale>Visit the workshop</a></div></div>' +
    '<header class="hdr cb" id="top"><div class="in">' +
    '<button class="ib menu-btn" type="button" data-open="menu" aria-label="Menu">' + RD.icon('menu') + '</button>' + MARK_L + segHTML('d') +
    '<button class="sf" type="button" data-open="search">' + RD.icon('search') + '<span>Search PCs, monitors and keyboards</span></button>' +
    '<div class="icons"><button class="ib sbtn" type="button" data-open="search" aria-label="Search">' + RD.icon('search') + '</button>' +
    '<a class="hl" href="track-order.html">' + RD.icon('truck') + 'Track order</a>' +
    '<button class="cartb" type="button" data-open="cart" aria-label="Cart"><span class="bi">' + RD.icon('bag') + '<span class="cnt" hidden>0</span></span><span class="dl">Cart</span></button></div>' +
    '</div></header>' +
    (body.hasAttribute('data-seg') ? '<div class="segb cb">' + segHTML('m') + '</div>' : '') +
    '<nav class="cn" aria-label="Categories"><div class="in">' + CN.map(function (c) {
      return '<a href="' + c[1] + '" data-k="' + c[0] + '"' + (c[0] === 'deals' ? ' class="sale"' : '') + (c[0] === curKey ? ' aria-current="page"' : '') + '>' + c[2] + '</a>';
    }).join('') + '<a class="sp" href="help.html"' + (nav === 'help' ? ' aria-current="page"' : '') + '>Help and support</a></div></nav>';
  var FOOTER = '<footer class="ftr"><div class="wrap"><div class="cols">' +
    '<div>' + MARK_D + '<p class="addr">207 Hyde St, Yarraville VIC 3013<br>Pick-up Mon to Fri, 9:30 am to 5:30 pm</p>' +
    '<form class="nl" novalidate><label for="nl-e">New builds and deals by email</label><div class="nlr"><input class="inp" id="nl-e" type="email" autocomplete="email" placeholder="Email address">' +
    '<button class="btn" type="submit">Sign up</button></div><p class="err" hidden></p><p class="nlok" role="status" hidden>Thanks. This is a demo, so nothing was sent.</p></form></div>' +
    '<nav aria-label="Shop"><a href="gaming-pcs.html">Gaming PCs</a><a href="workstations.html">Workstations</a><a href="gear.html">Gear</a><a href="builder.html">Build your own</a><a href="deals.html">Deals</a></nav>' +
    '<nav aria-label="Support"><a href="help.html">Help</a><a href="warranty.html">Warranty</a><a href="warranty.html#returns">Returns</a><a href="help.html#shipping">Shipping</a><a href="about.html">About</a><a href="track-order.html">Track order</a><a href="contact.html">Contact</a><a href="account.html">Account</a></nav>' +
    '</div><ul class="pay" aria-label="Ways to pay">' + ['Visa', 'Mastercard', 'Amex', 'PayPal', 'Apple Pay', 'Google Pay', 'Afterpay'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
    '<p class="demo">Concept demo. Not a live store.</p></div></footer>';
  var gfirst = function (k) { return D.gear.filter(function (g) { return g.cat === k; }); };
  var MENU = [
    ['gaming', 'gaming-pcs.html', 'Gaming PCs', RD.src('talos1.png', 160), '', RD.gaming.length],
    ['ws', 'workstations.html', 'Workstations', RD.src('Fractal_North_0502ccb2-bdc2-42d3-9944-07c1137b6505.png', 160), '', RD.workstations.length]
  ].concat(D.cats.map(function (c) { var g = gfirst(c.k); return [c.k, 'gear.html?cat=' + c.k, c.name, RD.src(g[c.k === 'monitors' ? 1 : 0].img, 160), ' w', g.length]; }))
   .concat([['build', 'builder.html', 'Build your own', 'img/gpu-hands.webp', '', 0], ['deals', 'deals.html', 'Deals', D.cdn + '6_Radium_Logo_black.png?width=160', ' w', 0], ['help', 'help.html', 'Help', 'img/gpu-stand.webp', '', 0]]);
  var SHEETS = '<div class="scrim" data-close></div>' +
    '<div class="sheet menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu"><div class="sheet-h cb">' + MARK_L + '<button class="ib" type="button" data-close aria-label="Close menu">' + RD.icon('close') + '</button></div>' +
    '<div class="mb"><nav aria-label="Menu">' + MENU.map(function (m) {
      return '<a href="' + m[1] + '" data-k="' + m[0] + '"' + (m[0] === curKey ? ' aria-current="page"' : '') + '><span class="mi' + m[4] + '"><img data-src="' + m[3] + '" alt=""></span><span class="ml">' + m[2] + '</span>' + (m[5] ? '<span class="mn">' + m[5] + '</span>' : '') + RD.icon('chev') + '</a>';
    }).join('') +
    '</nav><div class="sub"><a href="quiz.html">Help me choose</a><a href="about.html">About the workshop</a><a href="account.html">Account</a><a href="track-order.html">Track order</a><a href="contact.html">Contact</a><a href="blog.html">Blog</a><p>207 Hyde St, Yarraville</p></div></div></div>' +
    '<div class="sheet search" id="search" role="dialog" aria-modal="true" aria-label="Search">' +
    '<form role="search" action="gaming-pcs.html"><label class="sr" for="q">Search</label><input class="inp" id="q" name="q" type="search" placeholder="Search PCs, monitors, keyboards" autocomplete="off" enterkeyhint="search">' +
    '<button class="ib" type="button" data-close aria-label="Close search">' + RD.icon('close') + '</button></form><div class="sres" aria-live="polite"></div></div>' +
    '<aside class="sheet drawer" id="cart" role="dialog" aria-modal="true" aria-label="Cart"><div class="sheet-h"><h2>Cart</h2><button class="ib" type="button" data-close aria-label="Close cart">' + RD.icon('close') + '</button></div>' +
    '<div class="dlines"></div><div class="dfoot"></div></aside><div class="toast" role="status" aria-live="polite"></div>';

  function mount(id, html) { var el = doc.getElementById(id); if (el) el.outerHTML = html; }
  body.insertAdjacentHTML('afterbegin', SPRITE);
  mount('hdr', HEADER);
  mount('ftr', FOOTER);
  body.insertAdjacentHTML('beforeend', SHEETS);

  /* ---------- desktop rail: shop by use, then the page's own filter group ---------- */
  function ri(k, href, label) { return '<a class="ri" href="' + href + '" data-rk="' + k + '">' + esc(label) + '</a>'; }
  /* only = the one group to open (collection pages keep the rail short so the filter group stays in view) */
  RD.railHTML = function (only) {
    function open(k, items) { return !only || only === k ? items : ''; }
    return '<div class="rg"><a class="rh" href="gaming-pcs.html" data-rk="gaming">Gaming</a>' + open('gaming', ri('g0', 'gaming-pcs.html', 'All gaming PCs') +
      [1080, 1440, 2160].map(function (r) { return ri('g' + r, 'gaming-pcs.html?screen=' + r, RD.resName[r]); }).join('')) + '</div>' +
      '<div class="rg"><a class="rh" href="workstations.html" data-rk="work">Work</a>' + open('work', ['cad', 'ai', 'video', 'home'].map(function (k) { return ri('w-' + k, 'workstations.html#' + k, D.uses[k].name); }).join('')) + '</div>' +
      '<div class="rg"><a class="rh" href="gear.html" data-rk="gear">Gear</a>' + open('gear', D.cats.map(function (c) { return ri('gear-' + c.k, 'gear.html?cat=' + c.k, c.name); }).join('')) + '</div>' +
      '<div class="rg"><a class="rh" href="builder.html" data-rk="build">Build your own</a><a class="rh" href="deals.html" data-rk="deals">Deals</a></div>' +
      '<div class="rg rf" id="rf" hidden></div>';
  };
  var rail = doc.getElementById('rail');
  if (rail) { rail.className = 'rail'; rail.setAttribute('aria-label', 'Shop by use'); rail.innerHTML = RD.railHTML(rail.getAttribute('data-group')); }
  RD.markRail = function (keys) {
    keys = [].concat(keys || []);
    RD.$$('[data-rk]').forEach(function (a) { if (keys.indexOf(a.getAttribute('data-rk')) > -1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  };

  /* ---------- sheets ---------- */
  var scrim = RD.$('.scrim'), openSheet = null, lastFocus = null;
  RD.open = function (id) {
    if (openSheet) RD.close(true);
    var el = doc.getElementById(id); if (!el) return;
    lastFocus = doc.activeElement; openSheet = el;
    RD.$$('img[data-src]', el).forEach(function (im) { im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
    el.classList.add('on'); scrim.classList.add('on'); body.style.overflow = 'hidden';
    if (id === 'search') { searchRender(); setTimeout(function () { RD.$('#q').focus(); }, 60); }
    else setTimeout(function () { var f = el.querySelector('button,a,input'); if (f) f.focus(); }, 60);
  };
  RD.close = function (quiet) {
    if (!openSheet) return;
    openSheet.classList.remove('on'); scrim.classList.remove('on'); body.style.overflow = '';
    openSheet = null; if (!quiet && lastFocus) lastFocus.focus();
  };
  RD.openCart = function () { RD.renderCart(); RD.open('cart'); };
  doc.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); if (o.getAttribute('data-open') === 'cart') RD.openCart(); else RD.open(o.getAttribute('data-open')); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); RD.close(); return; }
    if (e.target.closest('[data-sale-switch]')) { RD.setSale(!RD.sale()); RD.toast(RD.sale() ? 'Sales mode on' : 'Sales mode off'); }
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') RD.close();
    if (e.key === 'Tab' && openSheet) { /* keep focus inside the open sheet */
      var f = RD.$$('a[href],button:not([disabled]),input,select,textarea', openSheet).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  var toastT;
  RD.toast = function (msg, undo) {
    var t = RD.$('.toast'); t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" class="undo">Undo</button>' : '');
    t.classList.toggle('top', !!openSheet); t.classList.add('on'); clearTimeout(toastT);
    if (undo) t.querySelector('.undo').onclick = function () { undo(); t.classList.remove('on'); };
    toastT = setTimeout(function () { t.classList.remove('on'); }, undo ? 5000 : 2600);
  };

  function syncSaleSwitch() {
    var on = RD.sale(); root.classList.toggle('sale', on);
    RD.$$('[data-sale-switch]').forEach(function (b) { b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }
  syncSaleSwitch();

  /* ---------- search: PCs, gear and pages ---------- */
  var PAGES = [
    { t: 'Deals', u: 'deals.html', k: 'deals sale offer fan grill theme pack ready to ship' },
    { t: 'Build your own', u: 'builder.html', k: 'build your own custom pc builder configure' },
    { t: 'Help me choose', u: 'quiz.html', k: 'quiz help me choose find my pc' },
    { t: 'Workstations', u: 'workstations.html', k: 'workstation cad ai data video 3d office quote business' },
    { t: 'Gear', u: 'gear.html', k: 'gear peripherals monitor keyboard mouse mice headset' },
    { t: 'How much fps do you need for 144 Hz?', u: 'help-fps-144hz.html', k: 'fps 144hz hz monitor refresh help guide' },
    { t: 'Help', u: 'help.html', k: 'help warranty shipping support faq' },
    { t: 'Track order', u: 'track-order.html', k: 'track order status delivery' },
    { t: 'About the workshop', u: 'about.html', k: 'about workshop yarraville visit directions reviews' },
    { t: 'Warranty and returns', u: 'warranty.html', k: 'warranty returns repair consumer law' },
    { t: 'Account', u: 'account.html', k: 'account sign in orders login' },
    { t: 'Contact', u: 'contact.html', k: 'contact phone email address yarraville pickup' },
    { t: 'Blog', u: 'blog.html', k: 'blog build story theme packs' }
  ];
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  RD.search = function (q) {
    var toks = String(q).toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    if (!toks.length) return { products: [], gear: [], pages: [] };
    var hit = function (h) { h = norm(h); return toks.every(function (t) { var t2 = t.replace(/^(rtx|rx|ryzen|core)/, ''); return h.indexOf(t) > -1 || (t2.length > 1 && h.indexOf(t2) > -1); }); };
    return {
      products: D.products.filter(function (p) { return hit(p.name + ' ' + p.gpu + ' ' + p.cpu + ' ' + p.ram + 'gb ' + (p.type === 'w' ? 'workstation ' + D.uses[p.use].name : 'gaming pc')); }),
      gear: D.gear.filter(function (g) { return hit(g.name + ' ' + g.brand + ' ' + g.cat + ' ' + g.sp + ' gear'); }),
      pages: PAGES.filter(function (g) { return hit(g.t + ' ' + g.k); })
    };
  };
  function sresRow(p) {
    return '<a href="' + RD.url(p) + '"><span class="still' + RD.box(p) + '">' + RD.pic(p, { w: 160, alt: '' }) + '</span><span><b>' + esc(p.name) + '</b><span>' + esc(RD.specs(p)) + '</span></span><em>' + RD.fmt(p.price) + '</em></a>';
  }
  function searchRender() {
    var q = RD.$('#q').value.trim(), box = RD.$('.sres');
    if (!q) {
      box.innerHTML = '<div class="quick"><a class="chip" href="gaming-pcs.html?budget=lt2">Under $2,000</a><a class="chip" href="gaming-pcs.html?ship=rts">Ready to ship</a><a class="chip" href="gear.html?cat=monitors">Monitors</a><a class="chip" href="gear.html?cat=keyboards">Keyboards</a><a class="chip" href="workstations.html">Workstations</a></div>';
      return;
    }
    var r = RD.search(q), h = '';
    r.products.slice(0, 6).forEach(function (p) { h += sresRow(p); });
    r.gear.slice(0, 5).forEach(function (p) { h += sresRow(p); });
    r.pages.slice(0, 3).forEach(function (g) { h += '<a href="' + g.u + '" style="grid-template-columns:1fr"><b>' + esc(g.t) + '</b></a>'; });
    box.innerHTML = h || '<p class="none">No match for "' + esc(q) + '"</p>';
  }
  RD.$('#q').addEventListener('input', searchRender);
  RD.$('#search form').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = RD.$('#q').value.trim(); if (!q) return;
    var r = RD.search(q), qs = '?q=' + encodeURIComponent(q);
    var to = r.products.some(function (p) { return p.type !== 'w'; }) ? 'gaming-pcs.html' + qs
      : r.gear.length ? 'gear.html' + qs
      : r.products.length ? RD.url(r.products[0])
      : r.pages.length ? r.pages[0].u : 'gaming-pcs.html' + qs;
    location.href = to;
  });

  /* ---------- cart drawer ---------- */
  RD.renderCart = function () {
    var n = RD.cart.count();
    RD.$$('.cnt').forEach(function (c) { c.textContent = n; c.hidden = !n; });
    RD.$$('[data-open="cart"]').forEach(function (b) { b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items')); });
    var lines = RD.$('.dlines'), foot = RD.$('.dfoot');
    if (!lines) return;
    if (!cart.length) {
      lines.innerHTML = '<div class="empty"><p class="h3">Your cart is empty</p><a class="btn" href="gaming-pcs.html">Shop gaming PCs</a><a class="btn ghost" href="gear.html">Shop gear</a></div>';
      foot.innerHTML = ''; foot.style.display = 'none'; return;
    }
    foot.style.display = '';
    var latest = null, pcs = cart.filter(function (l) { return l.build || !RD.find(l.pid).cat; });
    lines.innerHTML = cart.map(function (l) {
      if (l.build) {
        var b = l.build, bs = RD.ship({ ship: 'custom' });
        if (!latest || bs.date > latest.date) latest = bs;
        return '<div class="line"><div class="top"><a class="still" href="' + esc(b.url) + '" tabindex="-1"><img src="' + esc(b.img) + '" alt="" loading="lazy"></a>' +
          '<div><h3><a href="' + esc(b.url) + '">' + esc(b.name) + ' custom build</a></h3><p>' + esc(b.gpu + ', ' + b.cpu) + '</p><b class="lp">' + RD.fmt(b.total) + '</b></div></div>' +
          '<dl class="bparts">' + b.parts.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' +
          '<div class="acts"><a class="tlink" href="' + esc(b.url) + '&edit=' + l.id + '" style="display:inline-flex;align-items:center">Edit build</a><button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button></div></div>';
      }
      var p = RD.find(l.pid), pr = RD.price(p, l.sel), sh = RD.ship(p);
      if (!latest || sh.date > latest.date) latest = sh;
      var specs, adds = '', acts;
      if (p.cat) {
        specs = p.sp + ((l.sel.qty || 1) > 1 ? ', qty ' + l.sel.qty : '');
        acts = '<button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button>';
      } else {
        var ups = pr.ups.filter(function (u) { return !/ (memory|SSD)$/.test(u.label); }).map(function (u) { return u.label; });
        specs = p.gpu.replace(/ \d+GB$/, '') + ', ' + p.cpu + ', ' + l.sel.mem + ' GB, ' + l.sel.sto + ' TB' + (ups.length ? ', ' + ups.join(', ') : '');
        adds = pr.adds.map(function (a) { return '<li><span>' + esc(a.label) + '</span><span>' + (a.free ? 'Free' : '+' + RD.fmt(a.add)) + '</span></li>'; }).join('');
        acts = '<a class="tlink" href="' + RD.url(p) + '&edit=' + l.id + '" style="display:inline-flex;align-items:center">Edit build</a><button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button>';
      }
      return '<div class="line"><div class="top"><a class="still' + RD.box(p) + '" href="' + RD.url(p) + '" tabindex="-1">' + RD.pic(p, { w: 200, alt: '' }) + '</a>' +
        '<div><h3><a href="' + RD.url(p) + '">' + esc(p.name) + '</a></h3><p>' + esc(specs) + '</p>' +
        '<b class="lp">' + RD.fmt(pr.total) + '</b></div></div>' +
        (adds ? '<ul class="adds">' + adds + '</ul>' : '') + '<div class="acts">' + acts + '</div></div>';
    }).join('');
    var tot = RD.cart.total();
    lines.insertAdjacentHTML('beforeend', '<div class="cextra">' + RD.ratingLine() + RD.talkHTML() + '</div>');
    var pick = RD.store.get('rsu-pick', 0) === 1;
    foot.innerHTML = '<div class="seg dch" role="group" aria-label="Delivery"><button type="button" data-dch="0" aria-pressed="' + !pick + '">Delivery</button><button type="button" data-dch="1" aria-pressed="' + pick + '">Pick up in Yarraville</button></div>' +
      '<ul class="ticks">' +
      '<li>' + RD.icon('check', '') + (pick ? 'Free pick-up, 207 Hyde St, Mon to Fri' : pcs.length ? 'Free standard shipping on your PC' : 'Shipping cost shown at checkout') + '</li>' +
      '<li>' + RD.icon('check', '') + esc(latest.short) + '</li>' +
      (pcs.length ? '<li>' + RD.icon('check', '') + Math.max.apply(null, pcs.map(function (l) { return +l.sel.war || 3; })) + '-year warranty, parts and labour</li>' : '') + '</ul>' +
      '<div class="tot"><span>Total</span><b>' + RD.fmt(tot) + '</b></div>' +
      '<p class="gst">GST included (' + RD.fmt(tot / 11) + ')</p>' +
      '<button class="btn" type="button" data-checkout style="width:100%">Checkout</button><p class="note" hidden>Concept demo: checkout is switched off.</p>';
  };
  RD.$('#cart').addEventListener('click', function (e) {
    var r = e.target.closest('[data-remove]');
    if (r) {
      var id = r.getAttribute('data-remove'), idx = cart.map(function (x) { return x.id; }).indexOf(id), l = cart[idx];
      RD.cart.remove(id);
      RD.toast((l ? (l.build ? l.build.name + ' build' : RD.find(l.pid).name.split(' ').slice(0, 3).join(' ')) : 'Item') + ' removed', l ? function () { cart.splice(idx, 0, l); save(); } : null);
      var f = RD.$('#cart [data-remove], #cart .btn'); if (f) f.focus();
    }
    if (e.target.closest('[data-checkout]')) { RD.$('#cart .note').hidden = false; }
    var dc = e.target.closest('[data-dch]');
    if (dc) { RD.store.set('rsu-pick', +dc.getAttribute('data-dch')); RD.renderCart(); var b = RD.$('#cart [data-dch="' + dc.getAttribute('data-dch') + '"]'); if (b) b.focus(); }
  });
  /* Draw the cart once the whole script has run, so every helper it calls exists. */
  Promise.resolve().then(function () { RD.renderCart(); });
  window.addEventListener('storage', function (e) { if (e.key === 'rsu-cart') { cart = okLines(RD.store.get('rsu-cart', [])); RD.renderCart(); } });

  /* ---------- filters: one Filter button (bottom sheet) on phones, a compact group in the rail on desktop ---------- */
  RD.filters = function (cfg) {
    body.classList.add('has-cdock');
    body.insertAdjacentHTML('beforeend',
      '<div class="cdock"><button class="dbtn" type="button" data-open="filters">' + RD.icon('filter') + '<span>Filter</span><span class="bd" id="fbd" hidden></span></button>' +
      '<div class="dbtn">' + RD.icon('sort') + '<span class="sl" id="sortlab"></span><select id="sortm" aria-label="Sort"></select></div></div>' +
      '<div class="sheet fsheet" id="filters" role="dialog" aria-modal="true" aria-label="Filter"><div class="sheet-h"><h2>Filter</h2><button class="ib" type="button" data-close aria-label="Close filters">' + RD.icon('close') + '</button></div>' +
      '<div class="fbody"></div><div class="ffoot"><button class="tlink" type="button" data-fclear>Clear all</button><button class="btn" type="button" data-close id="fshow"></button></div></div>');
    var rf = RD.$('#rf'), fb = RD.$('#filters .fbody'), sorts = [RD.$('#sortm'), RD.$('#sortd')].filter(Boolean);
    function groupHTML(gs) {
      return gs.map(function (g) {
        return '<div class="fg" role="group" aria-label="' + esc(g.label) + '"><p class="fl">' + esc(g.label) + '</p><div class="fos">' + g.opts.map(function (o) {
          return '<button class="fo" type="button" data-f="' + g.k + '" data-v="' + o[0] + '" aria-pressed="' + (String(cfg.val(g.k)) === String(o[0])) + '">' + esc(o[1]) + '</button>';
        }).join('') + '</div></div>';
      }).join('');
    }
    function render(n) {
      var gs = cfg.groups(), on = cfg.active();
      fb.innerHTML = groupHTML(gs);
      if (rf) { rf.hidden = false; rf.innerHTML = '<p class="rh" style="pointer-events:none">Filter</p>' + groupHTML(gs.filter(function (g) { return g.rail !== false; })) + (on ? '<button class="tlink" type="button" data-fclear>Clear filters</button>' : ''); }
      var bd = RD.$('#fbd'); bd.textContent = on; bd.hidden = !on;
      RD.$('#fshow').textContent = n ? 'Show ' + cfg.noun(n) : 'No matches';
      sorts.forEach(function (s) { s.innerHTML = cfg.sorts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cfg.sort() ? ' selected' : '') + '>' + (s.id === 'sortd' ? 'Sort: ' : '') + o[1] + '</option>'; }).join(''); });
      var cur = cfg.sorts.filter(function (o) { return o[0] === cfg.sort(); })[0];
      RD.$('#sortlab').textContent = cur ? cur[1] : 'Sort';
    }
    doc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (b && (b.closest('#rf') || b.closest('#filters'))) { cfg.toggle(b.getAttribute('data-f'), b.getAttribute('data-v')); cfg.onChange(); var again = RD.$((b.closest('#rf') ? '#rf' : '#filters') + ' [data-f="' + b.getAttribute('data-f') + '"][data-v="' + b.getAttribute('data-v') + '"]'); if (again) again.focus(); return; }
      if (e.target.closest('[data-fclear]')) { cfg.clear(); cfg.onChange(); }
    });
    sorts.forEach(function (s) { s.addEventListener('change', function () { cfg.setSort(s.value); cfg.onChange(); }); });
    return { render: render };
  };

  /* ---------- reviews (Google only, real quotes), trust strip, talk to a builder ---------- */
  var R = D.reviews;
  RD.stars = function (n) {
    var five = '<svg aria-hidden="true"><use href="#i-star"/></svg>'; five = five + five + five + five + five;
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars"><span class="s0">' + five + '</span><span class="s1" style="width:' + Math.round(n / 5 * 100) + '%">' + five + '</span></span>';
  };
  RD.ratingLine = function () {
    return '<a class="rate" href="' + R.url + '" target="_blank" rel="noopener">' + RD.stars(R.rating) + '<span><b>' + R.rating + ' on Google</b>, ' + R.count + ' reviews</span></a>';
  };
  RD.reviewsHTML = function (note) {
    return '<section class="revs" aria-labelledby="rv-h"><div class="rv-top"><h2 class="h2" id="rv-h">Reviews</h2>' + RD.ratingLine() + '</div>' +
      (note ? '<p class="rv-note">' + note + '</p>' : '') +
      '<ul class="rv-list">' + R.list.map(function (r) {
        return '<li class="rv">' + RD.stars(r.stars) + '<blockquote>' + esc(r.text) + '</blockquote><p class="rv-by"><b>' + esc(r.name) + '</b><span>' + r.month + ', Google</span></p></li>';
      }).join('') + '</ul><a class="link" href="' + R.url + '" target="_blank" rel="noopener">Read all reviews on Google</a></section>';
  };
  RD.trustHTML = function () {
    return '<ul class="tstrip">' + [['shield', '3-year warranty, parts and labour', 'Extendable to 4 or 5 years'], ['return', 'We pay shipping both ways on warranty repairs'],
      ['chat', 'Lifetime tech support'], ['pin', 'Built and tested at 207 Hyde St, Yarraville'], ['truck', 'Free shipping on PCs over $1,000'], ['card', 'Afterpay and PayPal']].map(function (t) {
      return '<li>' + RD.icon(t[0]) + '<span>' + t[1] + (t[2] ? '<span class="tsub">' + t[2] + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  };
  RD.talkHTML = function () {
    return '<div class="talk"><p class="tk">Talk to a builder</p><div class="tka"><a href="tel:1300935884">' + RD.icon('phone') + '1300 935 884</a>' +
      '<a href="mailto:sales@radiumpcs.com.au">' + RD.icon('mail') + 'Email</a><a href="contact.html">' + RD.icon('chat') + 'Chat</a></div></div>';
  };
  /* recently viewed (this browser only) */
  RD.seen = {
    list: function () { var l = RD.store.get('rsu-seen', []); return Array.isArray(l) ? l.filter(RD.find) : []; },
    add: function (id) { var l = RD.seen.list().filter(function (x) { return x !== id; }); l.unshift(id); RD.store.set('rsu-seen', l.slice(0, 8)); }
  };
  /* newsletter: shows success only */
  doc.addEventListener('submit', function (e) {
    var f = e.target.closest('.nl'); if (!f) return;
    e.preventDefault();
    var v = RD.$('#nl-e').value.trim(), er = RD.$('.nl .err'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    er.hidden = ok; er.textContent = ok ? '' : 'Enter an email like name@example.com';
    if (ok) { RD.$('.nl .nlr').hidden = true; RD.$('.nl .nlok').hidden = false; } else RD.$('#nl-e').focus();
  });

  /* ---------- shared tile ---------- */
  RD.tile = function (p, o) {
    o = o || {};
    var sh = RD.ship(p), fps = '';
    if (o.fps && p.fps) {
      var res = o.res || p.tier || 1080, game = o.game || 'fn', gname = D.games.filter(function (g) { return g.k === game; })[0].name;
      fps = '<p class="tfp">' + p.fps[game][RD.resIdx[res]] + ' fps in ' + gname + ' at ' + RD.resName[res] + ', estimated</p>';
    }
    var pills = (p.ship === 'rts' ? '<span class="pill">Ready to ship</span>' : '') + (p.vid ? '<span class="pill vid">' + RD.icon('play', '') + 'Build video</span>' : '');
    return '<a class="tile' + (p.cat ? ' gt' : '') + '" href="' + RD.url(p) + '"><span class="im' + RD.box(p) + '">' + RD.pic(p, { eager: o.eager }) + pills + '</span>' +
      '<h3 class="tn">' + esc(p.name) + '</h3>' +
      '<p class="tsp">' + (p.cat ? esc(p.sp) : esc(p.gpu) + '<br>' + esc(p.cpu)) + '</p>' + fps +
      '<p class="tp">' + RD.fmt(p.price) + '</p>' + (o.noship ? '' : '<p class="tship">' + esc(sh.short) + '</p>') + '</a>';
  };
})();
