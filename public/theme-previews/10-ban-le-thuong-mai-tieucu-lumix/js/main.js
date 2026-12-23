/* TIÊU CỰ — prototype interactions. Cart/compare live in localStorage; nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vnd = function (n) { return Math.round(n).toLocaleString('vi-VN') + ' ₫'; };
  var monthly = function (n, m) { return Math.ceil(n / (m || 12) / 1000) * 1000; };
  var DATA = window.TC_DATA || { products: [] };
  var BY = {}; DATA.products.forEach(function (p) { BY[p.sku] = p; });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var store = function (key, fallback) {
    return {
      get: function () { try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
      set: function (v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
    };
  };

  /* ---------- Header: menu + search panels (one open at a time, Esc closes) ---------- */
  $$('[data-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      $$('[data-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).classList.remove('is-open'); });
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
      if (open) { var f = $('input, a', panel); if (f) f.focus(); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var b = $('[data-toggle][aria-expanded="true"]');
    if (b) { b.click(); b.focus(); }
  });

  /* ---------- Cart ---------- */
  var cart = store('tieucu-cart', null);
  var lines = function () { return cart.get() || []; };
  function paintCount() {
    var n = lines().reduce(function (s, l) { return s + l.qty; }, 0);
    $$('[data-cart-count]').forEach(function (c) { c.textContent = n; c.dataset.zero = String(n === 0); });
  }
  function addToCart(sku, variant, qty) {
    var list = lines(), key = sku + ':' + (variant || 'base'), hit = null;
    list.forEach(function (l) { if (l.key === key) hit = l; });
    if (hit) hit.qty = Math.min(5, hit.qty + qty); else list.push({ key: key, sku: sku, variant: variant || 'base', qty: qty });
    cart.set(list); paintCount();
    var p = BY[sku], name = p ? p.name : sku;
    if (variant === 'kit' && p && p.kit) name += ' — ' + p.kit.name;
    $$('[data-added-for="' + sku + '"]').forEach(function (m) {
      m.innerHTML = '';
      m.appendChild(document.createTextNode('Đã thêm ' + name + ' vào giỏ. '));
      var a = document.createElement('a'); a.href = 'gio-hang.html'; a.textContent = 'Xem giỏ hàng'; m.appendChild(a);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]');
    if (b) addToCart(b.dataset.add, null, 1);
  });
  // Product page buy form: variant + quantity
  $$('form[data-buy]').forEach(function (form) {
    var out = $('[data-price-out]'), calcOut = $('[data-monthly]');
    var price = function () { var v = $('input[name="variant"]:checked', form); return v ? +v.dataset.price : BY[form.dataset.buy].price; };
    var months = function () { var m = $('input[name="months"]:checked'); return m ? +m.value : 12; };
    var paint = function () { if (out) out.textContent = vnd(price()); if (calcOut) calcOut.textContent = vnd(monthly(price(), months())); };
    form.addEventListener('change', paint);
    $$('input[name="months"]').forEach(function (r) { r.addEventListener('change', paint); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('input[name="variant"]:checked', form), q = +$('input[type="number"]', form).value || 1;
      addToCart(form.dataset.buy, v ? v.value : null, Math.max(1, Math.min(5, q)));
    });
  });
  // Quantity steppers
  $$('.qty').forEach(function (box) {
    var input = $('input', box);
    $$('button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        input.value = Math.min(+input.max || 5, Math.max(+input.min || 1, (+input.value || 1) + (+b.dataset.step)));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });
  paintCount();

  /* ---------- Compare (max 3) ---------- */
  var cmp = store('tieucu-compare', []), MAX = 3;
  var tray = $('.tray'), msg = $('.tray__msg');
  function paintCompare() {
    var list = cmp.get().filter(function (s) { return BY[s]; });
    $$('[data-compare]').forEach(function (b) {
      var on = list.indexOf(b.dataset.compare) > -1;
      b.setAttribute('aria-pressed', String(on));
      var l = $('.lbl', b); if (l) l.textContent = on ? 'Đang so sánh' : 'So sánh';
    });
    $$('[data-compare-count]').forEach(function (c) { c.textContent = list.length; c.dataset.zero = String(list.length === 0); });
    if (tray) {
      var onComparePage = !!$('[data-compare-table]');
      tray.hidden = list.length === 0 || onComparePage;
      document.body.classList.toggle('has-tray', !tray.hidden);
      var box = $('.tray__items', tray); box.innerHTML = '';
      list.forEach(function (sku) {
        var b = document.createElement('button'); b.type = 'button';
        b.textContent = BY[sku].name + ' ×';
        b.setAttribute('aria-label', 'Bỏ ' + BY[sku].name + ' khỏi so sánh');
        b.addEventListener('click', function () { cmp.set(cmp.get().filter(function (x) { return x !== sku; })); msg.textContent = ''; paintCompare(); renderCompare(); });
        box.appendChild(b);
      });
      $('[data-compare-go]', tray).setAttribute('aria-disabled', String(list.length < 2));
      $('[data-compare-n]', tray).textContent = list.length;
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compare]');
    if (b) {
      var list = cmp.get(), i = list.indexOf(b.dataset.compare);
      if (i > -1) list.splice(i, 1);
      else if (list.length >= MAX) { if (msg) msg.textContent = 'Tối đa ' + MAX + ' sản phẩm — bỏ bớt một sản phẩm để thêm.'; return; }
      else list.push(b.dataset.compare);
      if (msg) msg.textContent = '';
      cmp.set(list); paintCompare(); return;
    }
    var go = e.target.closest('[data-compare-go][aria-disabled="true"]');
    if (go) { e.preventDefault(); if (msg) msg.textContent = 'Chọn ít nhất 2 sản phẩm để so sánh.'; }
    if (e.target.closest('[data-compare-clear]')) { cmp.set([]); paintCompare(); renderCompare(); }
    var set = e.target.closest('[data-compare-set]');
    if (set) { cmp.set(set.dataset.compareSet.split(',')); paintCompare(); renderCompare(); var t = $('[data-compare-table]'); if (t) t.focus(); }
  });
  function renderCompare() {
    var host = $('[data-compare-table]'); if (!host) return;
    var list = cmp.get().filter(function (s) { return BY[s] && BY[s].cat !== 'acc'; });
    $('[data-compare-empty]').hidden = list.length >= 2;
    host.hidden = list.length < 2;
    if (list.length < 2) return;
    var ps = list.map(function (s) { return BY[s]; });
    var keys = [];
    ps.forEach(function (p) { Object.keys(p.spec).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    var h = '<table class="compare"><caption class="sr-only">So sánh ' + ps.length + ' sản phẩm</caption><thead><tr><th scope="col"><span class="sr-only">Thông số</span></th>';
    ps.forEach(function (p) {
      h += '<th scope="col"><img src="' + p.img + '" alt=""><a href="' + p.href + '">' + esc(p.name) + '</a><br><span class="price price--sm">' + vnd(p.price) + '</span><br><button class="remove" type="button" data-compare="' + p.sku + '">Bỏ khỏi so sánh</button></th>';
    });
    h += '</tr></thead><tbody>';
    keys.concat(['Giá (mẫu)']).forEach(function (k) {
      var vals = ps.map(function (p) { return k === 'Giá (mẫu)' ? vnd(p.price) : (p.spec[k] || '—'); });
      var diff = vals.some(function (v) { return v !== vals[0]; });
      h += '<tr' + (diff ? ' class="diff"' : '') + '><th scope="row">' + esc(k) + '</th>' + vals.map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>';
    });
    h += '<tr><th scope="row"><span class="sr-only">Mua</span></th>' + ps.map(function (p) { return '<td><button class="btn btn--ink btn--sm" type="button" data-add="' + p.sku + '">Thêm vào giỏ</button><p class="added" role="status" data-added-for="' + p.sku + '"></p></td>'; }).join('') + '</tr>';
    host.innerHTML = h + '</tbody></table>';
  }
  paintCompare(); renderCompare();

  /* ---------- Hero playback monitor: auto-plays sample photos, pausable (WCAG 2.2.2) ---------- */
  var mon = $('[data-monitor]');
  if (mon) {
    var imgs = $$('.monitor__screen img', mon), btn = $('.monitor__toggle', mon), i = 0, timer = null;
    var exif = $('[data-exif]', mon), credit = $('[data-credit]', mon), count = $('[data-count]', mon);
    var show = function (n) {
      imgs[i].classList.remove('is-on'); i = (n + imgs.length) % imgs.length; imgs[i].classList.add('is-on');
      exif.textContent = imgs[i].dataset.exif;
      credit.innerHTML = '';
      var a = document.createElement('a'); a.href = 'https://unsplash.com/photos/' + imgs[i].dataset.slug; a.rel = 'noopener'; a.target = '_blank'; a.textContent = imgs[i].dataset.credit;
      credit.appendChild(a); credit.appendChild(document.createTextNode(' / Unsplash'));
      count.textContent = (i + 1) + '/' + imgs.length;
    };
    var setPaused = function (paused) {
      clearInterval(timer); timer = null;
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Phát trình chiếu ảnh mẫu' : 'Tạm dừng trình chiếu ảnh mẫu');
      if (!paused) timer = setInterval(function () { show(i + 1); }, 5000);
    };
    // load the rest after first paint so the hero stays light
    imgs.slice(1).forEach(function (im) { im.loading = 'eager'; });
    btn.addEventListener('click', function () { var paused = btn.getAttribute('aria-pressed') !== 'true'; setPaused(paused); if (!paused) show(i + 1); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && timer) { clearInterval(timer); timer = null; mon.dataset.resume = '1'; } else if (!document.hidden && mon.dataset.resume) { delete mon.dataset.resume; setPaused(false); } });
    setPaused(reduce.matches); // reduced motion: start paused, user can still play
  }

  /* ---------- Need picker ---------- */
  $$('input[name="need"]').forEach(function (r) {
    r.addEventListener('change', function () { $$('[data-need-panel]').forEach(function (p) { p.hidden = p.dataset.needPanel !== r.value; }); });
  });

  /* ---------- Catalog filters (state mirrored in URL) ---------- */
  var grid = $('[data-catalog]');
  if (grid) {
    var cells = $$('.card', grid), form = $('#filters'), chips = $('[data-chips]'), count = $('[data-count]'), empty = $('[data-empty]'), sort = $('#sort');
    var params = new URLSearchParams(location.search), q = (params.get('q') || '').trim();
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase(); };
    ['cat', 'need', 'sensor', 'mount'].forEach(function (k) { (params.get(k) || '').split(',').forEach(function (v) { var c = v && $('input[name="' + k + '"][value="' + v + '"]', form); if (c) c.checked = true; }); });
    if (q) { $('[data-q-label]').textContent = 'Kết quả cho “' + q + '”.'; }
    var title = $('[data-cat-title]'), catName = { body: 'Thân máy LUMIX', lens: 'Ống kính LUMIX', acc: 'Phụ kiện' };
    var toggleBtn = $('.filters-toggle');
    function apply() {
      var sel = {};
      $$('input:checked', form).forEach(function (i) { (sel[i.name] = sel[i.name] || []).push(i.value); });
      var band = (sel.price || ['all'])[0], shown = 0;
      cells.forEach(function (c) {
        var d = c.dataset, ok = true;
        ['cat', 'sensor', 'mount'].forEach(function (k) { if (sel[k] && sel[k].indexOf(d[k]) < 0) ok = false; });
        if (sel.need && !sel.need.some(function (n) { return d.needs.split(' ').indexOf(n) > -1; })) ok = false;
        if (band !== 'all') { var r = band.split('-'), p = +d.price; if (p < +r[0] || (r[1] && p > +r[1])) ok = false; }
        if (q && norm(d.name).replace(/\s/g, '').indexOf(norm(q).replace(/\s/g, '')) < 0) ok = false;
        c.hidden = !ok; if (ok) shown++;
      });
      var key = { rank: function (c) { return +c.dataset.rank; }, 'price-asc': function (c) { return +c.dataset.price; }, 'price-desc': function (c) { return -c.dataset.price; } }[sort.value];
      cells.slice().sort(function (a, b) { return key(a) - key(b); }).forEach(function (c) { grid.appendChild(c); });
      count.textContent = shown + ' sản phẩm';
      empty.hidden = shown > 0;
      if (title) title.textContent = sel.cat && sel.cat.length === 1 ? catName[sel.cat[0]] : 'Máy ảnh & ống kính LUMIX';
      chips.innerHTML = '';
      var active = $$('input:checked', form).filter(function (i) { return i.value !== 'all'; });
      active.forEach(function (i) {
        var b = document.createElement('button'); b.type = 'button';
        b.appendChild(document.createTextNode(i.dataset.label));
        var x = document.createElement('span'); x.setAttribute('aria-hidden', 'true'); x.textContent = '×'; b.appendChild(x);
        b.setAttribute('aria-label', 'Bỏ lọc ' + i.dataset.label);
        b.addEventListener('click', function () { if (i.type === 'radio') $('input[name="' + i.name + '"][value="all"]', form).checked = true; else i.checked = false; apply(); });
        chips.appendChild(b);
      });
      if (toggleBtn) $('[data-n]', toggleBtn).textContent = active.length ? ' (' + active.length + ')' : '';
      var p = new URLSearchParams();
      if (q) p.set('q', q);
      ['cat', 'need', 'sensor', 'mount'].forEach(function (k) { if (sel[k]) p.set(k, sel[k].join(',')); });
      history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    }
    form.addEventListener('change', apply);
    sort.addEventListener('change', apply);
    $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { form.reset(); q = ''; $('[data-q-label]').textContent = ''; apply(); }); });
    if (toggleBtn) toggleBtn.addEventListener('click', function () {
      var open = toggleBtn.getAttribute('aria-expanded') !== 'true';
      toggleBtn.setAttribute('aria-expanded', String(open)); form.hidden = !open;
    });
    apply();
  }

  /* ---------- Product gallery thumbs ---------- */
  $$('.thumbs').forEach(function (group) {
    var main = $('img', document.getElementById(group.dataset.target));
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var src = $('img', b); main.src = src.src; main.alt = src.dataset.alt || main.alt;
      });
    });
  });

  /* ---------- Tabs (ARIA, roving tabindex, hash deep-link) ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); });
      t.addEventListener('keydown', function (e) {
        var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (j === undefined) return;
        e.preventDefault(); select(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    var pick = function () { var w = location.hash && $('[role="tab"][aria-controls="' + location.hash.slice(1) + '"]', list); if (w) select(w); };
    pick(); window.addEventListener('hashchange', pick);
  });

  /* ---------- Sample gallery: filters + lightbox ---------- */
  var gal = $('[data-gallery]');
  if (gal) {
    var shots = $$('.shot', gal);
    var applyGal = function () {
      var cam = $('input[name="cam"]:checked').value, genre = $('input[name="genre"]:checked').value, n = 0;
      shots.forEach(function (s) { var ok = (cam === 'all' || s.dataset.cam === cam) && (genre === 'all' || s.dataset.genre === genre); s.hidden = !ok; if (ok) n++; });
      $('[data-gal-count]').textContent = n + ' ảnh';
      $('[data-gal-empty]').hidden = n > 0;
    };
    $$('input[name="cam"], input[name="genre"]').forEach(function (r) { r.addEventListener('change', applyGal); });
    var dlg = $('.lightbox');
    if (dlg && typeof dlg.showModal === 'function') {
      var opener = null;
      gal.addEventListener('click', function (e) {
        var b = e.target.closest('[data-lightbox]'); if (!b) return;
        var im = $('img', b), cap = b.parentNode.querySelector('figcaption');
        $('img', dlg).src = im.src; $('img', dlg).alt = im.alt;
        $('[data-lb-cap]', dlg).innerHTML = cap.innerHTML;
        opener = b; dlg.showModal();
      });
      $('[data-lb-close]', dlg).addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', function () { if (opener) opener.focus(); });
    }
  }

  /* ---------- Cart page ---------- */
  var linesHost = $('[data-cart-lines]');
  function lineInfo(l) {
    var p = BY[l.sku]; if (!p) return null;
    var kit = l.variant === 'kit' && p.kit;
    return { p: p, name: p.name + (kit ? ' — ' + p.kit.name : ''), price: kit ? p.kit.price : p.price };
  }
  function subtotal() { return lines().reduce(function (s, l) { var x = lineInfo(l); return s + (x ? x.price * l.qty : 0); }, 0); }
  function renderCart() {
    if (!linesHost) return;
    var list = lines().filter(lineInfo);
    linesHost.innerHTML = '';
    list.forEach(function (l) {
      var x = lineInfo(l), li = document.createElement('li'); li.className = 'line'; li.dataset.key = l.key;
      li.innerHTML = '<img src="' + x.p.img + '" alt="" width="120" height="90"><div><h3><a></a></h3><p></p><p></p></div>' +
        '<div class="line__ctrl"><div class="qty"><button type="button" data-step="-1" aria-label="Giảm">−</button><input type="number" min="1" max="5" inputmode="numeric"><button type="button" data-step="1" aria-label="Tăng">+</button></div>' +
        '<span class="line__total"></span><button class="remove" type="button">Xoá</button></div>';
      var a = $('h3 a', li); a.href = x.p.href; a.textContent = x.name;
      $$('p', li)[0].textContent = 'Đơn giá ' + vnd(x.price);
      $$('p', li)[1].textContent = x.p.stock === 'low' ? 'Còn ít hàng (mẫu)' : 'Còn hàng (mẫu)';
      var input = $('input', li); input.value = l.qty; input.setAttribute('aria-label', 'Số lượng ' + x.name);
      $('.line__total', li).textContent = vnd(x.price * l.qty);
      $$('.qty button', li).forEach(function (b) {
        b.addEventListener('click', function () { setQty(l.key, Math.min(5, Math.max(1, l.qty + (+b.dataset.step)))); });
      });
      input.addEventListener('change', function () { setQty(l.key, Math.min(5, Math.max(1, +input.value || 1))); });
      $('.remove', li).setAttribute('aria-label', 'Xoá ' + x.name);
      $('.remove', li).addEventListener('click', function () {
        cart.set(lines().filter(function (y) { return y.key !== l.key; })); renderCart();
        $('[data-cart-live]').textContent = 'Đã xoá ' + x.name + ' khỏi giỏ.';
        var next = $('.remove', linesHost) || $('[data-cart-empty] a'); if (next) next.focus();
      });
      linesHost.appendChild(li);
    });
    var sub = subtotal();
    $('[data-sum-sub]').textContent = vnd(sub);
    $('[data-sum-total]').textContent = vnd(sub);
    $('[data-sum-monthly]').textContent = vnd(monthly(sub));
    $('[data-cart-empty]').hidden = list.length > 0;
    $$('[data-cart-filled]').forEach(function (el) { el.hidden = list.length === 0; });
    paintCount();
  }
  function setQty(key, q) {
    var list = lines(); list.forEach(function (l) { if (l.key === key) l.qty = q; }); cart.set(list);
    var had = document.activeElement, sel = had && had.closest('.qty') ? (had.tagName === 'INPUT' ? 'input' : 'button[data-step="' + had.dataset.step + '"]') : null;
    renderCart();
    if (sel) { var el = $('[data-key="' + key + '"] ' + sel); if (el) el.focus(); } // keep keyboard focus on the edited line
  }
  if (linesHost) {
    if (cart.get() === null) { // first visit: seed a demo cart so the layout can be reviewed
      cart.set([{ key: 's5ii:kit', sku: 's5ii', variant: 'kit', qty: 1 }, { key: 'blk22:base', sku: 'blk22', variant: 'base', qty: 1 }]);
      $('[data-cart-seed]').hidden = false;
    }
    renderCart();
  }

  /* ---------- Checkout summary ---------- */
  var co = $('[data-checkout]');
  if (co) {
    if (cart.get() === null) cart.set([{ key: 's5ii:kit', sku: 's5ii', variant: 'kit', qty: 1 }]);
    var items = $('[data-co-items]');
    lines().forEach(function (l) {
      var x = lineInfo(l); if (!x) return;
      var li = document.createElement('li');
      li.innerHTML = '<img src="' + x.p.img + '" alt=""><span></span><span class="num"></span>';
      $$('span', li)[0].textContent = x.name + ' × ' + l.qty;
      $$('span', li)[1].textContent = vnd(x.price * l.qty);
      items.appendChild(li);
    });
    var shipCost = function () {
      var m = $('input[name="ship"]:checked', co).value, sub = subtotal(), prov = $('#o-prov').value;
      if (m === 'express') return DATA.shipping.express;
      if (m === 'standard' && prov && prov !== 'TP. Hồ Chí Minh' && sub < DATA.freeShipFrom) return 35000;
      return 0;
    };
    var paintCo = function () {
      var pickup = $('input[name="ship"]:checked', co).value === 'pickup';
      $('[data-address]', co).hidden = pickup;
      $$('[data-address] [required]', co).forEach(function (el) { el.disabled = pickup; });
      var s = shipCost(), sub = subtotal();
      $('[data-co-sub]').textContent = vnd(sub);
      $('[data-co-ship]').textContent = s ? vnd(s) : 'Miễn phí';
      $('[data-co-total]').textContent = vnd(sub + s);
    };
    co.addEventListener('change', paintCo); paintCo();
  }

  /* ---------- Prototype forms: real validation, honest status, never a fake success ---------- */
  $$('form[data-proto]').forEach(function (form) {
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      $$('.err', form).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
      $$('input, select, textarea', form).forEach(function (el) {
        if (!el.willValidate || el.checkValidity()) return;
        el.setAttribute('aria-invalid', 'true');
        var m = document.getElementById(el.id + '-err');
        if (m) { m.textContent = el.dataset.error || el.validationMessage; m.classList.add('on'); el.setAttribute('aria-describedby', m.id); }
        first = first || el;
      });
      var status = $('[data-status]', form);
      if (first) { if (status) status.hidden = true; first.focus(); return; }
      if (status) { status.hidden = false; status.focus(); }
    });
  });
  var dateIn = $('#c-date'); if (dateIn) dateIn.min = new Date().toISOString().slice(0, 10);

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
