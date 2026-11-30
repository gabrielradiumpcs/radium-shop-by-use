/* Case sizes in mm, width x height x depth (concept figures). */
function RD_DIMS(cs) {
  var t = [['NR200', '185 × 292 × 376'], ['Terra', '128 × 217 × 338'], ['Fractal North', '215 × 469 × 447'], ['AP202', '205 × 461 × 350'],
    ['Antec C8', '240 × 485 × 464'], ['Flux', '220 × 492 × 457'], ['DLM 22', '220 × 430 × 400'], ['CG330', '210 × 455 × 410'],
    ['Focal', '205 × 395 × 400'], ['Athena', '220 × 440 × 410'], ['GC10M', '210 × 420 × 400'], ['Kudan', '210 × 410 × 395'], ['Talos', '215 × 480 × 440']];
  for (var i = 0; i < t.length; i++) if (String(cs).indexOf(t[i][0]) > -1) return t[i][1] + ' mm';
  return '210 × 430 × 400 mm';
}
/* PC product page (gaming and workstation): real listing photos (build video as an optional last thumbnail), buy block with
   key specs and the estimated-fps switch, upgrades with +$, theme packs, fan grills, complete your setup (gear),
   what's in the price, specs, step up or down, sticky add-to-cart, edit from cart. */
document.addEventListener('DOMContentLoaded', function () {
  var D = RD.D, $ = RD.$, $$ = RD.$$, esc = RD.esc;
  var box = $('#pdp');
  var p = RD.find(RD.param('id') || 'talos-prime');
  if (p && p.cat) { location.replace(RD.url(p)); return; }
  if (!p) {
    box.innerHTML = '<div class="miss"><h1 class="h2">We couldn’t find that PC</h1><a class="btn" href="gaming-pcs.html">Shop gaming PCs</a></div>';
    return;
  }
  var ws = p.type === 'w';
  document.title = p.name + ' | Radium concept demo';
  if (ws) { RD.setUse('work'); RD.markNav('ws'); }

  var editId = RD.param('edit'), editLine = editId && RD.cart.get(editId);
  var sel = editLine && editLine.pid === p.id ? JSON.parse(JSON.stringify(editLine.sel)) : RD.defaults(p);
  if (!editLine) editId = null;
  var res = p.tier || 1440;

  /* gallery: the PC's own listing photos; a build video, where there is one, comes last */
  var photos = p.ph && p.ph.length ? p.ph : null;
  var gal = photos ? photos.map(function (f, i) { return { src: f, alt: p.name + ', photo ' + (i + 1) + ' of ' + photos.length }; }) : [{ still: p.img }];
  if (p.vid) gal.push({ video: true, still: D.stills.gpuh });
  function slide(g, i) {
    if (g.video) return '<div class="sl vid">' + RD.img(g.still, { alt: 'Build video for ' + p.name }) + '<button class="play" type="button" id="play"><i>' + RD.icon('play', '') + '</i>Play build video</button></div>';
    if (g.still) return '<div class="sl">' + RD.img(g.still, { eager: i === 0, alt: p.name }) + '</div>';
    return '<div class="sl"><img src="' + RD.src(g.src, 1000) + '" alt="' + esc(g.alt) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></div>';
  }
  function thumb(g, i) {
    var im = g.still ? RD.img(g.still, { alt: '' }) : '<img src="' + RD.src(g.src, 160) + '" alt="" loading="lazy">';
    return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + (g.video ? 'Build video' : 'Photo ' + (i + 1)) + '"' + (g.video ? ' class="tv"' : '') + '>' + im + (g.video ? '<span>' + RD.icon('play', '') + 'Video</span>' : '') + '</button>';
  }

  var groups = RD.groups(p);
  var cols = { mem: 'opts', sto: 'opts three', sto2: 'opts three', cool: 'opts one', win: 'opts one', war: 'opts three' };
  RD.seen.add(p.id);
  function addTxt(a) { return a ? '+' + RD.fmt(a) : 'Included'; }

  var h = '';
  h += '<nav class="crumb wrap-d" aria-label="Breadcrumb"><a class="link" href="' + (ws ? 'workstations.html' : 'gaming-pcs.html') + '">' + (ws ? 'Workstations' : 'Gaming PCs') + '</a></nav>';
  h += '<div class="pd wrap-d">';
  h += '<div class="gal"><div class="track" id="track">' + gal.map(slide).join('') + '</div>' +
    (gal.length > 1 ? '<div class="thumbs" role="group" aria-label="Photos">' + gal.map(thumb).join('') + '</div>' : '') + '</div>';
  /* buy block */
  h += '<div class="buy" id="buy"><h1 class="h1">' + esc(p.name) + '</h1>' +
    '<div class="pr"><b data-total></b><span data-paylater></span></div><div class="rl">' + RD.ratingLine() + '</div>' +
    '<div class="ks"><div><b>' + esc(p.gpu) + '</b><span>Graphics</span></div><div><b>' + esc(p.cpu) + '</b><span>Processor</span></div><div><b data-mem></b><span>Memory</span></div></div>' +
    (ws ? '<p class="made"><span>Made for</span> ' + esc(D.uses[p.use].apps) + '</p>'
        : '<div class="fpsb" id="fps"><div class="fh"><p>Estimated fps</p><div class="seg mini" role="group" aria-label="Screen">' + [1080, 1440, 2160].map(function (r) {
            return '<button type="button" data-res="' + r + '" aria-pressed="false">' + RD.resName[r] + '</button>'; }).join('') + '</div></div><div class="fpsg" data-fps></div></div>') +
    '<p class="ship">' + RD.icon('truck') + '<span data-ship></span></p>' +
    (ws ? '' : '<p class="gift" data-sale>' + RD.icon('check') + esc(D.campaign.short) + ' with this PC</p>') +
    '<div class="acts"><button class="btn pb" type="button" id="add"><span>' + (editId ? 'Update cart' : 'Add to cart') + '</span><span data-total></span></button>' +
    (ws ? '<a class="btn ghost" href="workstations.html?build=' + p.id + '&qty=3#quote">Quote 3 or more</a>' : '') + '</div>' +
    '<div class="tl">' + RD.trustHTML() + '</div>' + RD.talkHTML();
  /* upgrades */
  h += '<section class="blk" id="ups" aria-labelledby="ups-h"><h2 id="ups-h">Upgrades</h2>' + groups.map(function (g) {
    return '<details class="acc"><summary><span class="al">' + g.label + '</span><span class="av" data-sum="' + g.k + '"></span>' + RD.icon('chev') + '</summary><div class="' + cols[g.k] + '" role="group" aria-label="' + g.label + '">' + g.opts.map(function (o) {
      return '<button class="o" type="button" data-k="' + g.k + '" data-v="' + o.v + '" aria-pressed="false">' + esc(o.label) + '<span>' + addTxt(o.add) + '</span></button>';
    }).join('') + '</div></details>';
  }).join('') + '</section>';
  if (!ws) {
    h += '<section class="blk" id="addons" aria-labelledby="tp-h"><h2 id="tp-h">Theme packs</h2><div class="packs" role="group" aria-label="Theme pack">' +
      '<button class="pk" type="button" data-theme="" aria-pressed="false"><span class="im none">None</span><b>None</b><span class="p">&nbsp;</span></button>' +
      D.themes.map(function (t) {
        return '<button class="pk" type="button" data-theme="' + t.id + '" aria-pressed="false"><span class="im"><img src="' + D.cdn + t.img + '?width=400" alt="' + esc(t.alt) + '" loading="lazy"></span><b>' + t.name + '</b><span class="p">+' + RD.fmt(t.price) + '</span></button>';
      }).join('') + '</div></section>';
    h += '<section class="blk" id="grills" aria-labelledby="fg-h"><h2 id="fg-h">Fan grills</h2>' +
      '<div class="grp"><p>Design: <b data-gname></b></p><div class="gd" role="group" aria-label="Grill design">' + D.grills.designs.map(function (d) {
        return '<button type="button" data-gd="' + d.id + '" aria-label="' + esc(d.name) + '" aria-pressed="false"><img data-gimg="' + d.id + '" alt="" loading="lazy"></button>';
      }).join('') + '</div></div>' +
      '<div class="grp"><p>Colour</p><div class="seg" role="group" aria-label="Grill colour">' + D.grills.colours.map(function (c) {
        return '<button type="button" data-gc="' + c.v + '" aria-pressed="false">' + c.label + '</button>';
      }).join('') + '</div></div>' +
      '<div class="grp"><p>Pack</p><div class="opts" role="group" aria-label="Grill pack" data-packs></div></div></section>';
  }
  h += '</div></div>';
  /* below the fold */
  var setup = [p.tier === 1080 || ws ? 'msi-mag-255f-x24' : 'msi-mag-275qf-e20', 'nuphy-field75-he-v2', 'mchose-l7-ultra', 'mchose-v9-pro'].map(RD.find);
  if (ws) setup[1] = RD.find('keychron-k10-ultra');
  h += '<div class="more wrap-d">';
  h += '<section class="blk wide" aria-labelledby="cs-h"><div class="sec-h"><h2 id="cs-h">Complete your setup</h2><a class="link" href="gear.html">All gear</a></div>' +
    '<div class="set"><div><p class="setn">Make it a set</p><p class="setl">' + esc(p.name) + ' with the ' + setup.slice(0, 3).map(function (g) { return esc(g.name.split(' ').slice(0, 3).join(' ')); }).join(', ') + '</p></div>' +
    '<div class="setb"><b data-set></b><button class="btn ghost" type="button" data-addset>Add the set</button></div></div><div class="setup">' + setup.map(function (g) {
    return '<div class="su"><a href="' + RD.url(g) + '"><span class="still' + RD.box(g) + '">' + RD.pic(g, { w: 300, alt: '' }) + '</span><span class="sn">' + esc(g.name) + '</span></a><div class="sb"><b>' + RD.fmt(g.price) + '</b><button class="btn ghost" type="button" data-addgear="' + g.id + '" aria-label="Add ' + esc(g.name) + ' to cart">' + RD.icon('plus') + 'Add</button></div></div>';
  }).join('') + '</div></section>';
  h += '<section class="blk" aria-labelledby="ip-h"><h2 id="ip-h">In the price</h2><ul class="list ticks">' +
    ['3-year warranty, parts and labour', 'Lifetime tech support', 'Free standard shipping', 'GST included', 'Pick-up from Yarraville at checkout', 'Afterpay and PayPal at checkout'].map(function (t) { return '<li>' + RD.icon('check', '') + t + '</li>'; }).join('') + '</ul></section>';
  h += '<section class="blk" aria-labelledby="sp-h"><h2 id="sp-h">Specs</h2><dl class="spec" data-specs></dl></section>';
  var fam = (ws ? RD.workstations : RD.gaming).slice().sort(function (a, b) { return a.price - b.price || (a.id < b.id ? -1 : 1); });
  var at = fam.indexOf(p), trio = [fam[at - 1], p, fam[at + 1]].filter(Boolean);
  h += '<section class="blk wide" aria-labelledby="cmp-h"><div class="sec-h"><h2 id="cmp-h">Step up or down</h2><a class="link" href="compare.html?ids=' + trio.map(function (q) { return q.id; }).join(',') + '">Compare</a></div><div class="cmp" style="grid-template-columns:repeat(' + trio.length + ',minmax(0,1fr))">' + trio.map(function (q) {
    return '<a href="' + RD.url(q) + '"' + (q === p ? ' aria-current="page" class="me"' : '') + '><span class="still">' + RD.pic(q, { w: 400, alt: '' }) + '</span><b>' + esc(q.name) + '</b><span>' + esc(q.gpu.replace(/ \d+GB$/, '')) + '</span><span class="cp">' + RD.fmt(q.price) + '</span>' + (q.fps ? '<span data-cmpfps="' + q.id + '"></span>' : '') + '</a>';
  }).join('') + '</div></section>';
  h += '<section class="blk wide" aria-label="Delivery and warranty">' +
    '<details class="acc big"><summary><span class="al">Delivery and pick-up</span>' + RD.icon('chev') + '</summary><p>' + (p.ship === 'rts' ? 'Ready to ship: usually out the next business day (12 pm Melbourne cut-off).' : 'Usually ships in 5 to 8 business days.') + ' Free standard shipping on PCs over $1,000. Or pick it up from 207 Hyde St, Yarraville, Mon to Fri, 9:30 am to 5:30 pm.</p></details>' +
    '<details class="acc big"><summary><span class="al">Warranty and support</span>' + RD.icon('chev') + '</summary><p>3 years, parts and labour, return-to-base, and Radium pays shipping both ways. Extend to 4 years for $149 or 5 years for $249 above. Lifetime tech support. <a class="link" href="warranty.html">Warranty and returns</a></p></details>' +
    '<details class="acc big"><summary><span class="al">What if it arrives damaged?</span>' + RD.icon('chev') + '</summary><p>Contact us and we’ll sort it. Call 1300 935 884 or email sales@radiumpcs.com.au.</p></details>' +
    '</section>';
  h += '<section class="blk wide">' + RD.reviewsHTML('Reviews for this PC are coming.') + '</section>';
  var seen = RD.seen.list().filter(function (id) { return id !== p.id; }).slice(0, 4).map(RD.find);
  if (seen.length) h += '<section class="blk wide" aria-labelledby="rv2-h"><h2 id="rv2-h">Recently viewed</h2><div class="grid four">' + seen.map(function (q) { return RD.tile(q); }).join('') + '</div></section>';
  h += '</div>';
  box.innerHTML = h;

  /* dock */
  var dock = $('#dock');
  dock.innerHTML = '<span class="nm">' + esc(p.name) + '</span><div><b data-total></b><span class="l" data-shipshort></span></div><button class="btn" type="button" data-add>' + (editId ? 'Update cart' : 'Add to cart') + '</button>';

  /* ---------- render state ---------- */
  function optLabel(k) { var g = groups.filter(function (x) { return x.k === k; })[0]; var o = g.opts.filter(function (x) { return String(x.v) === String(sel[k]); })[0] || g.opts[0]; return o.label; }
  function render() {
    var pr = RD.price(p, sel), sh = RD.ship(p);
    $$('[data-total]').forEach(function (e) { e.textContent = RD.fmt(pr.total); });
    var q4 = pr.total / 4;
    $('[data-paylater]').textContent = 'or 4 × $' + q4.toLocaleString('en-AU', { minimumFractionDigits: q4 % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' with Afterpay';
    $('[data-mem]').textContent = optLabel('mem');
    var st = pr.total + setup.slice(0, 3).reduce(function (s, g) { return s + g.price; }, 0);
    $('[data-set]').textContent = RD.fmt(st);
    groups.forEach(function (g) { var o = g.opts.filter(function (x) { return String(x.v) === String(sel[g.k]); })[0] || g.opts[0]; $('[data-sum="' + g.k + '"]').innerHTML = esc(o.label) + (o.add ? ' <i>+' + RD.fmt(o.add) + '</i>' : ''); });
    $$('[data-cmpfps]').forEach(function (e) { var q = RD.find(e.getAttribute('data-cmpfps')); e.textContent = q.fps.fn[RD.resIdx[res]] + ' fps in Fortnite at ' + RD.resName[res]; });
    $('[data-ship]').textContent = sh.range;
    $('[data-shipshort]').textContent = sh.short;
    $$('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(sel[b.getAttribute('data-k')]) === b.getAttribute('data-v')); });
    if (!ws) {
      $$('[data-theme]').forEach(function (b) { b.setAttribute('aria-pressed', (sel.theme || '') === b.getAttribute('data-theme')); });
      var g = sel.grill, gd = RD.grillDesign(g ? g.d : 'logo'), col = g ? g.c : 'black';
      $('[data-gname]').textContent = g ? gd.name : 'none yet';
      $$('[data-gd]').forEach(function (b) {
        var d = RD.grillDesign(b.getAttribute('data-gd'));
        b.setAttribute('aria-pressed', !!g && g.d === d.id);
        var im = b.querySelector('img'), src = D.grillImg(d, d.only || col, 200);
        if (im.getAttribute('src') !== src) im.setAttribute('src', src);
      });
      $$('[data-gc]').forEach(function (b) {
        b.disabled = !!gd.only && gd.only !== b.getAttribute('data-gc');
        b.setAttribute('aria-pressed', (gd.only || col) === b.getAttribute('data-gc'));
      });
      var packs = [{ v: 0, label: 'None' }].concat(D.grills.packs.map(function (k) { return { v: k.v, label: k.v + '-pack' }; }));
      $('[data-packs]').innerHTML = packs.map(function (k) {
        var on = k.v === 0 ? !g : !!g && g.n === k.v, price;
        if (k.v) { var gp = RD.grillPrice({ d: gd.id, c: gd.only || col, n: k.v }, p); price = gp === 0 ? 'Free' : '+' + RD.fmt(gp); }
        return '<button class="o" type="button" data-pack="' + k.v + '" aria-pressed="' + on + '">' + k.label + (k.v ? '<span>' + price + '</span>' : '<span>No grills</span>') + '</button>';
      }).join('');
      $$('[data-res]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-res') === res); });
      $('[data-fps]').innerHTML = D.games.map(function (gm) { return '<div><b>' + p.fps[gm.k][RD.resIdx[res]] + '</b><span>' + gm.name + '</span></div>'; }).join('');
    }
    var rows = [['Graphics', p.gpu], ['Processor', p.cpu], ['Memory', optLabel('mem') + ' ' + p.ramType], ['Storage', optLabel('sto') + ' NVMe SSD'], ['Cooler', sel.cool === 'stock' ? 'Included cooler' : optLabel('cool')], ['Case', p.cs], ['Size (W × H × D)', RD_DIMS(p.cs)]];
    if (p.fans) rows.push(['Fans', p.fans + ' × 120 mm']);
    if (sel.sto2) rows.splice(4, 0, ['Second drive', optLabel('sto2') + ' NVMe SSD']);
    rows.push(['Windows', sel.win === 'none' ? 'Not included' : optLabel('win')], ['Warranty', optLabel('war') + ', parts and labour']);
    if (!ws && sel.theme) rows.push(['Theme pack', RD.theme(sel.theme).name]);
    $('[data-specs]').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
  }
  render();

  /* ---------- gallery: swipe on phones, thumbnails everywhere ---------- */
  var track = $('#track');
  function setThumb(i) { $$('[data-g]').forEach(function (t) { t.setAttribute('aria-pressed', +t.getAttribute('data-g') === i); }); }
  var st;
  track.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { setThumb(Math.round(track.scrollLeft / track.clientWidth)); }, 60); }, { passive: true });

  /* ---------- events ---------- */
  box.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-k]'))) { var v = b.getAttribute('data-v'); sel[b.getAttribute('data-k')] = isNaN(+v) ? v : +v; render(); return; }
    if ((b = e.target.closest('[data-theme]'))) { sel.theme = b.getAttribute('data-theme') || null; render(); return; }
    if ((b = e.target.closest('[data-gd]'))) { var d = RD.grillDesign(b.getAttribute('data-gd')); sel.grill = { d: d.id, c: d.only || (sel.grill ? sel.grill.c : 'black'), n: sel.grill ? sel.grill.n : 3 }; render(); return; }
    if ((b = e.target.closest('[data-gc]'))) { if (b.disabled) return; if (!sel.grill) sel.grill = { d: 'logo', c: 'black', n: 3 }; sel.grill.c = b.getAttribute('data-gc'); render(); return; }
    if ((b = e.target.closest('[data-pack]'))) { var n = +b.getAttribute('data-pack'); if (!n) sel.grill = null; else { var gd = RD.grillDesign(sel.grill ? sel.grill.d : 'logo'); sel.grill = { d: gd.id, c: gd.only || (sel.grill ? sel.grill.c : 'black'), n: n }; } render(); return; }
    if ((b = e.target.closest('[data-res]'))) { res = +b.getAttribute('data-res'); render(); return; }
    if ((b = e.target.closest('[data-g]'))) { var i = +b.getAttribute('data-g'); track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); setThumb(i); return; }
    if ((b = e.target.closest('[data-addgear]'))) { var g = RD.find(b.getAttribute('data-addgear')); RD.cart.addGear(g.id); RD.toast(g.name.split(' ').slice(0, 3).join(' ') + ' added to cart'); return; }
    if (e.target.closest('#play')) { RD.toast('Build videos play here on the live site'); return; }
    if (e.target.closest('[data-addset]')) { RD.cart.add(p.id, JSON.parse(JSON.stringify(sel))); setup.slice(0, 3).forEach(function (g) { RD.cart.addGear(g.id); }); RD.openCart(); return; }
    if (e.target.closest('#add')) addToCart();
  });
  dock.addEventListener('click', function (e) { if (e.target.closest('[data-add]')) addToCart(); });
  function addToCart() {
    var s = JSON.parse(JSON.stringify(sel));
    if (editId && RD.cart.get(editId)) RD.cart.update(editId, s);
    else RD.cart.add(p.id, s);
    RD.openCart();
  }
  document.addEventListener('rd:sale', function () { render(); });

  /* sticky bar once the buy button scrolls away */
  var addBtn = $('#add');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var on = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      dock.classList.toggle('on', on); dock.setAttribute('aria-hidden', !on);
      document.body.style.paddingBottom = on ? '80px' : '';
    }).observe(addBtn);
  }
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
});
