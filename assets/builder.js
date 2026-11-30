/* Custom PC builder (build.html?base=<id>): use and screen first, the graphics card step opens on that screen.
   One step open at a time. Every option shows +$ / −$ against the current choice, in whole dollars.
   A processor swap fills in the cheapest compatible motherboard and memory, shows the net cost first, and offers Undo.
   Incompatible parts are hidden. The build lives in the URL. Add to cart puts the whole build in the cart as one line. */
document.addEventListener('DOMContentLoaded', function () {
  var B = window.RB, D = RD.D, P = B.parts, esc = RD.esc, $ = RD.$, $$ = RD.$$;
  var STEPS = [
    { k: 'gpu', l: 'Graphics card', g: 'Core' }, { k: 'cpu', l: 'Processor', g: 'Core' }, { k: 'mb', l: 'Motherboard', g: 'Core' },
    { k: 'ram', l: 'Memory', g: 'Core' }, { k: 'ssd', l: 'Storage', g: 'Core' }, { k: 'ssd2', l: 'Second drive', g: 'Core' },
    { k: 'psu', l: 'Power supply', g: 'Power and cooling' }, { k: 'cool', l: 'Cooler', g: 'Power and cooling' }, { k: 'fans', l: 'Fans', g: 'Power and cooling' },
    { k: 'cab', l: 'Cable sleeves', g: 'Style' }, { k: 'grill', l: 'Fan grills', g: 'Style' },
    { k: 'os', l: 'Windows', g: 'Finish', req: true }, { k: 'acc', l: 'Extras', g: 'Finish', multi: true }
  ];
  var POP = {
    cpu: ['Ryzen 5 7500F', 'Ryzen 7 7800X3D', 'Ryzen 7 9800X3D'], ssd: ['1TB Lexar NQ780', '2TB Lexar NQ780', '1TB Lexar NM990'],
    ssd2: ['None', '1TB Lexar NQ780', '2TB Lexar NQ780'], psu: ['650W FSP VIC BD', '750W FSP VIC GD', '850W FSP VITA GD'],
    cool: ['Thermalright Assassin RGB', 'Radium 240mm Liquid', 'Thermalright 360mm Aqua Elite'],
    grill: ['None', '3 × Radium Logo', '3 × Sakura', '6 × Radium Logo'], acc: ['MCHOSE A5 V3', 'MCHOSE V9 Pro', 'Keychron G4', 'NuPhy Node75 High']
  };
  /* estimated fps per graphics card [1080p, 1440p, 4K] at a Ryzen 5 7500F class processor, from Radium's own estimates in data.js */
  var GF = {
    '3050': { fn: [55, 40, 22], cs2: [150, 100, 50], mr: [60, 42, 22], bf6: [55, 38, 18] },
    '7600': { fn: [70, 50, 28], cs2: [140, 92, 46], mr: [80, 56, 28], bf6: [75, 52, 26] },
    '9060': { fn: [80, 60, 30], cs2: [150, 95, 45], mr: [95, 65, 35], bf6: [85, 60, 30] },
    '5060': { fn: [80, 60, 35], cs2: [215, 145, 75], mr: [105, 75, 40], bf6: [90, 55, 20] },
    '5060ti8': { fn: [90, 70, 40], cs2: [245, 170, 90], mr: [110, 90, 50], bf6: [115, 80, 30] },
    '5060ti16': { fn: [100, 75, 40], cs2: [240, 165, 85], mr: [130, 90, 45], bf6: [130, 90, 45] },
    '9060xt': { fn: [90, 72, 42], cs2: [200, 140, 70], mr: [105, 80, 45], bf6: [105, 80, 45] },
    '9070gre': { fn: [95, 85, 45], cs2: [235, 155, 75], mr: [115, 95, 50], bf6: [115, 100, 60] },
    '5070': { fn: [105, 90, 55], cs2: [305, 235, 125], mr: [155, 115, 65], bf6: [135, 115, 60] },
    '9070xt': { fn: [100, 95, 65], cs2: [285, 215, 105], mr: [120, 115, 75], bf6: [120, 120, 80] },
    '5070ti': { fn: [100, 95, 70], cs2: [300, 270, 160], mr: [120, 115, 85], bf6: [120, 120, 85] },
    '5080': { fn: [125, 110, 75], cs2: [390, 315, 180], mr: [185, 155, 95], bf6: [155, 145, 90] }
  };
  var CF = { '5500': [.85, .93, 1], '5600': [.9, .96, 1], '7500F': [1, 1, 1], '8400F': [.96, .98, 1], '9500F': [1.05, 1.02, 1], '7700': [1.05, 1.02, 1],
    '9600X': [1.07, 1.03, 1], '7800X3D': [1.25, 1.1, 1], '9800X3D': [1.3, 1.12, 1], '9950X': [1.08, 1.03, 1], '9950X3D': [1.3, 1.12, 1] };

  var base = B.builds.filter(function (b) { return b.id === RD.param('base'); })[0];
  var box = $('#bld');
  if (!base) { box.innerHTML = '<div class="miss"><h1 class="h2">We couldn’t find that build</h1><a class="btn" href="builder.html">See starting builds</a></div>'; $('#bbar').hidden = true; return; }
  document.title = base.name + ' custom build | Radium concept demo';
  var ov = base.ov || {}, def = base.def;
  function rb(i) { return ov[i] !== undefined ? ov[i] : P[i].r; }
  function avail(k) { return (base.only && base.only[k]) || B.lists[k]; }
  function cheapest(ids) { return ids.slice().sort(function (a, b) { return rb(a) - rb(b); })[0]; }
  function clone(s) { var n = {}; for (var k in s) n[k] = s[k]; n.acc = s.acc.slice(); return n; }
  function compat(s, k, i) { return k === 'mb' ? P[i].k === P[s.cpu].k : k === 'ram' ? P[i].m === P[s.mb].m : true; }
  function fix(n, prev) {
    if (!compat(n, 'mb', n.mb)) n.mb = cheapest(avail('mb').filter(function (j) { return compat(n, 'mb', j); }));
    if (!compat(n, 'ram', n.ram)) {
      var c = avail('ram').filter(function (j) { return compat(n, 'ram', j); }), same = c.filter(function (j) { return P[j].cap === P[prev.ram].cap; });
      n.ram = cheapest(same.length ? same : c);
    }
    return n;
  }
  function pick(s, k, i) {
    var n = clone(s);
    if (k === 'acc') { var at = n.acc.indexOf(i); if (at > -1) n.acc.splice(at, 1); else n.acc.push(i); return n; }
    n[k] = i;
    return k === 'cpu' || k === 'mb' ? fix(n, s) : n;
  }
  function total(s) {
    var t = base.price;
    STEPS.forEach(function (st) { if (st.multi) return; var a = s[st.k], d = def[st.k]; t += (a == null ? 0 : rb(a)) - (d == null ? 0 : rb(d)); });
    s.acc.forEach(function (i) { t += P[i].r; });
    return Math.round(t);
  }

  /* ---------- state: defaults, then whatever the URL carries ---------- */
  var sel = { acc: [] };
  STEPS.forEach(function (st) { if (!st.multi) sel[st.k] = def[st.k] == null ? null : def[st.k]; });
  var use = RD.param('use') === 'work' ? 'work' : 'gaming';
  var res = +RD.param('res');
  if (!RD.resName[res]) res = P[def.gpu].t || 1080;
  (function decode(p) {
    if (!p) return;
    var parts = p.split('_'), ids = parts[0].split('.'), s = clone(sel);
    STEPS.filter(function (st) { return !st.multi; }).forEach(function (st, n) {
      var v = ids[n] === undefined || ids[n] === '' ? null : parseInt(ids[n], 36);
      if (v === null ? st.k === 'os' : avail(st.k).indexOf(v) > -1) s[st.k] = v;
    });
    if (parts[1]) s.acc = parts[1].split('.').map(function (x) { return parseInt(x, 36); }).filter(function (i, n, a) { return B.lists.acc.indexOf(i) > -1 && a.indexOf(i) === n; });
    if (compat(s, 'mb', s.mb) && compat(s, 'ram', s.ram)) sel = s;
  })(RD.param('p'));
  var gpuTab = res, open = 'gpu', all = {};
  var editId = RD.param('edit'), editLine = editId && RD.cart.get(editId);
  if (!editLine || !editLine.build) editId = null;

  function enc() {
    return STEPS.filter(function (st) { return !st.multi; }).map(function (st) { return sel[st.k] == null ? '' : sel[st.k].toString(36); }).join('.') +
      (sel.acc.length ? '_' + sel.acc.map(function (i) { return i.toString(36); }).join('.') : '');
  }
  function url() { return 'build.html?base=' + base.id + '&use=' + use + '&res=' + res + '&p=' + enc(); }

  /* ---------- helpers ---------- */
  function fps(g, c, game, r) {
    var gp = P[g], cp = P[c];
    if (!gp.f || !GF[gp.f]) return 0;
    var i = RD.resIdx[r], v = GF[gp.f][game][i] * ((CF[cp.c] || [1, 1, 1])[i]);
    return Math.round(v / 5) * 5;
  }
  function valueOf(k) {
    if (k === 'acc') return sel.acc.length ? sel.acc.map(function (i) { return P[i].n; }).join(', ') : 'None';
    return sel[k] == null ? '' : P[sel[k]].n + (P[sel[k]].w ? ', white' : '');
  }
  function money(d) { return d > 0 ? '+' + RD.fmt(d) : d < 0 ? '−' + RD.fmt(-d) : ''; }
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function shipShort() {
    var now = new Date(), a = new Date(now), b, n = 10;
    while (n > 0) { a.setDate(a.getDate() + 1); if (a.getDay() % 6) n--; }
    b = new Date(a); n = 5; while (n > 0) { b.setDate(b.getDate() + 1); if (b.getDay() % 6) n--; }
    return 'Usually ships ' + a.getDate() + (a.getMonth() !== b.getMonth() ? ' ' + MON[a.getMonth()] : '') + '–' + b.getDate() + ' ' + MON[b.getMonth()];
  }
  function missing() { return STEPS.filter(function (st) { return st.req && sel[st.k] == null; }); }

  /* ---------- markup ---------- */
  function opt(k, i) {
    var p = P[i], on = k === 'acc' ? sel.acc.indexOf(i) > -1 : sel[k] === i, n = pick(sel, k, i), d = total(n) - total(sel);
    var dl = on ? (k === 'acc' ? 'Added' : 'Selected') : money(d) || (sel[k] == null || k === 'acc' ? 'No extra cost' : 'Same price');
    var note = p.d || '';
    if (k === 'cpu' && !on && (n.mb !== sel.mb || n.ram !== sel.ram)) {
      var both = n.ram !== sel.ram;
      note = 'Needs a new motherboard' + (both ? ' and memory' : '') + '. We’ll switch ' + (both ? 'them' : 'it') + ' for you.';
    }
    if (k === 'gpu' && use === 'gaming' && p.t) note = (note ? note + '. ' : '') + fps(i, sel.cpu, 'fn', res) + ' fps in Fortnite at ' + RD.resName[res] + ', estimated';
    return '<button class="op" type="button" data-k="' + k + '" data-i="' + i + '" aria-pressed="' + on + '"><span class="on">' + esc(p.n) + '</span>' +
      (note ? '<span class="os">' + esc(note) + '</span>' : '') + '<span class="od">' + dl + '</span></button>';
  }
  function body(k) {
    var ids = avail(k).filter(function (i) { return compat(sel, k, i); }), byPrice = function (a, b) { return rb(a) - rb(b); };
    if (k === 'gpu') {
      var tab = ids.filter(function (i) { return P[i].t === gpuTab; }).sort(byPrice), none = ids.filter(function (i) { return !P[i].t; });
      return '<div class="seg gt" role="group" aria-label="Graphics cards for">' + [1080, 1440, 2160].map(function (r) {
        return '<button type="button" data-gtab="' + r + '" aria-pressed="' + (gpuTab === r) + '">' + RD.resName[r] + '</button>'; }).join('') + '</div>' +
        '<div class="ol">' + tab.map(function (i) { return opt(k, i); }).join('') + '</div>' +
        (none.length ? '<div class="ol">' + none.map(function (i) { return opt(k, i); }).join('') + '</div>' : '');
    }
    var show = ids;
    if (!all[k] && ids.length > 5) {
      var keep = ids.filter(function (i) {
        if (sel[k] === i || def[k] === i || sel.acc.indexOf(i) > -1) return true;
        if (k === 'mb' || k === 'ram') return ids.slice().sort(byPrice).indexOf(i) < 3;
        return (POP[k] || []).some(function (n) { return P[i].n.indexOf(n) > -1; });
      });
      show = keep.slice(0, 5);
    }
    if (k !== 'acc' && k !== 'os' && k !== 'grill') show = show.slice().sort(byPrice);
    return '<div class="ol">' + show.map(function (i) { return opt(k, i); }).join('') + '</div>' +
      (show.length < ids.length ? '<button class="tlink more" type="button" data-all="' + k + '">Show all (' + ids.length + ')</button>' : '');
  }
  function steps() {
    var g = '', h = '';
    STEPS.forEach(function (st) {
      if (st.g !== g) { g = st.g; h += '<h2 class="sg">' + g + '</h2>'; }
      var isOpen = open === st.k, v = valueOf(st.k);
      h += '<section class="st" id="st-' + st.k + '"><h3><button class="sh" type="button" data-step="' + st.k + '" aria-expanded="' + isOpen + '" aria-controls="sb-' + st.k + '">' +
        '<span class="sl">' + st.l + '</span><span class="sv">' + (v ? esc(v) : '<span class="need">Choose one</span>') + '</span>' + RD.icon('chev') + '</button></h3>' +
        '<div class="sb" id="sb-' + st.k + '"' + (isOpen ? '' : ' hidden') + '>' + (isOpen ? body(st.k) : '') + '</div></section>';
    });
    return h;
  }
  function fpsPanel() {
    if (use !== 'gaming') return '';
    if (!P[sel.gpu].t) return '<div class="fpp"><p class="fh">Estimated fps</p><p class="fn0">Add a graphics card to play at ' + RD.resName[res] + '.</p></div>';
    return '<div class="fpp"><p class="fh">Estimated fps at ' + RD.resName[res] + '</p><div class="fg4">' + D.games.map(function (gm) {
      return '<div><b>' + fps(sel.gpu, sel.cpu, gm.k, res) + '</b><span>' + gm.name + '</span></div>'; }).join('') + '</div></div>';
  }
  function summary() {
    return '<dl class="bsum">' + STEPS.map(function (st) { var v = valueOf(st.k); return '<dt>' + st.l + '</dt><dd>' + (v ? esc(v) : '<span class="need">Choose one</span>') + '</dd>'; }).join('') + '</dl>';
  }

  var goal = '<div class="goal"><div class="seg" role="group" aria-label="Use">' + [['gaming', 'Gaming'], ['work', 'Work']].map(function (u) {
      return '<button type="button" data-use="' + u[0] + '" aria-pressed="false">' + u[1] + '</button>'; }).join('') + '</div>' +
    '<div class="seg" role="group" aria-label="Screen">' + [1080, 1440, 2160].map(function (r) {
      return '<button type="button" data-res="' + r + '" aria-pressed="false">' + RD.resName[r] + '</button>'; }).join('') + '</div></div>';
  box.innerHTML =
    '<div class="bmain">' +
      '<div class="bhead"><span class="still"><img src="' + esc(base.img) + '" alt="' + esc(base.name) + ' case" fetchpriority="high"></span>' +
      '<div><h1 class="h1">' + esc(base.name) + '</h1><a class="link" href="builder.html">Change starting build</a></div></div>' +
      goal + '<div class="fpm" data-fps></div><div class="steps" id="steps"></div><div class="bfoot">' + RD.talkHTML() + '</div>' +
    '</div>' +
    '<aside class="bside" aria-label="Your build"><div data-fps></div>' +
      '<p class="stot"><span>Total</span><b data-total></b></p><p class="muted" data-ship></p><p class="muted">3-year warranty, parts and labour</p>' +
      '<p class="muted" data-pay></p><button class="btn" type="button" data-add></button><p class="why" data-why></p>' + RD.ratingLine() +
      '<h2 class="h3">Your build</h2><div data-sum></div>' +
      '<button class="tlink" type="button" data-share>Save and share this build</button><a class="link" href="quiz.html">Help me choose</a>' + RD.talkHTML() + '</aside>';
  document.body.insertAdjacentHTML('beforeend', '<div class="sheet fsheet" id="bsheet" role="dialog" aria-modal="true" aria-label="Your build"><div class="sheet-h"><h2>Your build</h2>' +
    '<button class="ib" type="button" data-close aria-label="Close">' + RD.icon('close') + '</button></div><div class="fbody"><div data-sum></div>' +
    '<p class="stot"><span>Total</span><b data-total></b></p>' + RD.ratingLine() + '<button class="tlink" type="button" data-share>Save and share this build</button></div></div>');

  function render(focusSel) {
    $$('[data-use]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-use') === use); });
    $$('[data-res]', box).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-res') === res); });
    $('#steps').innerHTML = steps();
    $$('[data-fps]').forEach(function (e) { e.innerHTML = fpsPanel(); });
    $$('[data-sum]').forEach(function (e) { e.innerHTML = summary(); });
    var t = RD.fmt(total(sel)), miss = missing(), why = miss.length ? 'Choose ' + miss[0].l + ' to finish' : '';
    $$('[data-total]').forEach(function (e) { e.textContent = t; });
    $$('[data-ship]').forEach(function (e) { e.textContent = shipShort(); });
    var q = total(sel) / 4;
    $$('[data-pay]').forEach(function (e) { e.textContent = 'or 4 × $' + q.toLocaleString('en-AU', { minimumFractionDigits: q % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' with Afterpay'; });
    $$('[data-add]').forEach(function (b) { b.textContent = editId ? 'Update cart' : 'Add to cart'; b.setAttribute('aria-disabled', miss.length ? 'true' : 'false'); });
    $$('[data-why]').forEach(function (e) { e.textContent = why; });
    $('#bline').textContent = why || shipShort() + ' · 3-year warranty';
    $('#bline').classList.toggle('need', !!why);
    history.replaceState(null, '', url() + (editId ? '&edit=' + editId : ''));
    if (focusSel) { var f = $(focusSel); if (f) f.focus({ preventScroll: true }); }
  }

  /* ---------- events ---------- */
  function openStep(k, scroll) {
    open = open === k && !scroll ? null : k;
    render('[data-step="' + k + '"]');
    if (open && scroll) { var el = $('#st-' + k); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function add() {
    var miss = missing();
    if (miss.length) { RD.toast('Choose ' + miss[0].l + ' first'); openStep(miss[0].k, true); return; }
    var parts = STEPS.map(function (st) { return [st.l, valueOf(st.k)]; });
    var l = RD.cart.addBuild({ base: base.id, name: base.name, img: base.img, total: total(sel), gpu: P[sel.gpu].t ? P[sel.gpu].sh : 'No graphics card', cpu: P[sel.cpu].sh, parts: parts, url: url() }, editId);
    editId = l.id; render(); RD.close(true); RD.openCart();
  }
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-use]')) && box.contains(b)) { use = b.getAttribute('data-use'); render('[data-use="' + use + '"]'); return; }
    if ((b = e.target.closest('[data-res]')) && box.contains(b)) { res = +b.getAttribute('data-res'); gpuTab = res; open = 'gpu'; render('[data-res="' + res + '"]'); return; }
    if ((b = e.target.closest('[data-gtab]'))) { gpuTab = +b.getAttribute('data-gtab'); render('[data-gtab="' + gpuTab + '"]'); return; }
    if ((b = e.target.closest('[data-step]'))) { openStep(b.getAttribute('data-step')); return; }
    if ((b = e.target.closest('[data-all]'))) { all[b.getAttribute('data-all')] = true; render('#sb-' + b.getAttribute('data-all') + ' .op'); return; }
    if ((b = e.target.closest('.op[data-k]'))) {
      var k = b.getAttribute('data-k'), i = +b.getAttribute('data-i'), prev = clone(sel);
      if (k !== 'acc' && sel[k] === i) return;
      sel = pick(sel, k, i);
      render('.op[data-k="' + k + '"][data-i="' + i + '"]');
      var sw = [];
      if (sel.mb !== prev.mb && k !== 'mb') sw.push('motherboard');
      if (sel.ram !== prev.ram && k !== 'ram') sw.push('memory');
      if (sw.length) RD.toast('Switched your ' + sw.join(' and ') + ' to fit', function () { sel = prev; render(); });
      return;
    }
    if (e.target.closest('[data-add]') || e.target.closest('#badd')) { add(); return; }
    if (e.target.closest('[data-share]')) {
      var full = location.href.replace(/&edit=[^&]*/, '');
      var fallback = function () {
        var ta = document.createElement('textarea'); ta.value = full; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (err) {} ta.remove();
        RD.toast(ok ? 'Link copied' : 'Copy the link from the address bar');
      };
      try { navigator.clipboard.writeText(full).then(function () { RD.toast('Link copied'); }, fallback); } catch (err) { fallback(); }
    }
  });
  render();
});
