/* HANGAR 0079 — prototype interactions (all pages). Nothing leaves the browser. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vnd = function (n) { return n.toLocaleString('vi-VN') + ' ₫'; };
  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem('hangar-saved') || '[]'); } catch (e) { return []; } },
    set: function (v) { try { localStorage.setItem('hangar-saved', JSON.stringify(v)); } catch (e) {} }
  };

  // Header toggles (menu, search) — one open at a time, Esc closes
  $$('[data-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      $$('[data-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).classList.remove('is-open'); });
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
      if (open && btn.dataset.toggle === 'search') $('input', panel).focus();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var b = $('[data-toggle][aria-expanded="true"]');
    if (b) { b.click(); b.focus(); }
  });

  // Wishlist (prototype: localStorage)
  function paintSaved() {
    var saved = store.get();
    $$('.save[data-sku]').forEach(function (b) {
      var on = saved.indexOf(b.dataset.sku) > -1;
      b.setAttribute('aria-pressed', String(on));
      var l = $('.lbl', b); if (l) l.textContent = on ? 'Đã lưu' : 'Lưu';
    });
    var list = $('[data-saved-list]');
    if (list) {
      var n = 0;
      $$('li[data-sku]', list).forEach(function (li) { var on = saved.indexOf(li.dataset.sku) > -1; li.hidden = !on; if (on) n++; });
      $('[data-saved-empty]').hidden = n > 0;
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.save[data-sku]');
    if (!b) return;
    var saved = store.get(), i = saved.indexOf(b.dataset.sku);
    if (i > -1) saved.splice(i, 1); else saved.push(b.dataset.sku);
    store.set(saved); paintSaved();
  });
  paintSaved();

  // Gallery thumbnails
  $$('.thumbs').forEach(function (group) {
    var main = document.getElementById(group.dataset.target);
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', group).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var im = main.querySelector('img'), src = b.querySelector('img'); im.src = src.dataset.full || src.src; im.alt = src.alt; im.style.objectPosition = src.style.objectPosition;
        main.querySelector('.tag').textContent = b.dataset.caption;
      });
    });
  });

  // Quantity steppers
  $$('.qty').forEach(function (box) {
    var input = $('input', box);
    $$('button', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Math.min(+input.max || 99, Math.max(+input.min || 1, (+input.value || 1) + (+b.dataset.step)));
        input.value = v; input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });

  // Cart: grouped lines (pay now / deposit), live totals, remove, empty state
  var cart = $('[data-cart]');
  function cartTotals() {
    var now = 0, dep = 0, rest = 0, items = 0;
    $$('tr[data-price]', cart).forEach(function (tr) {
      var q = +$('input', tr).value || 1, p = +tr.dataset.price;
      items += q;
      if (tr.dataset.type === 'deposit') { dep += +tr.dataset.deposit * q; rest += (p - +tr.dataset.deposit) * q; $('[data-line]', tr).textContent = vnd(+tr.dataset.deposit * q); }
      else { now += p * q; $('[data-line]', tr).textContent = vnd(p * q); }
    });
    $$('[data-group]', cart).forEach(function (g) { g.hidden = !$$('tr[data-price]', g).length; });
    $('[data-sum-now]').textContent = vnd(now);
    $('[data-sum-dep]').textContent = vnd(dep);
    $('[data-sum-today]').textContent = vnd(now + dep);
    $('[data-sum-rest]').textContent = vnd(rest);
    $$('.count[data-cart-count]').forEach(function (c) { c.textContent = items; });
    $('[data-cart-empty]').hidden = items > 0;
    $$('[data-cart-filled]').forEach(function (el) { el.hidden = items === 0; });
  }
  if (cart) {
    cart.addEventListener('change', cartTotals);
    $$('[data-remove]', cart).forEach(function (b) {
      b.addEventListener('click', function () { b.closest('tr').remove(); cartTotals(); $('[data-cart-live]').textContent = 'Đã xoá khỏi giỏ.'; });
    });
    cartTotals();
  }

  // Catalog filters (prototype: static demo list, URL state mirrored)
  var grid = $('[data-catalog]');
  if (grid) {
    var cells = $$('.cell', grid), form = $('#filters'), chips = $('[data-chips]'), count = $('[data-count]'), empty = $('[data-empty]'), sort = $('#sort');
    var params = new URLSearchParams(location.search);
    var q = (params.get('q') || '').trim();
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase(); };
    ['line', 'status', 'series'].forEach(function (k) { (params.get(k) || '').split(',').forEach(function (v) { var c = v && $('input[name="' + k + '"][value="' + v + '"]', form); if (c) c.checked = true; }); });
    if (q) $('#q-label').textContent = '“' + q + '”';
    var toggleBtn = $('.filters-toggle');
    function apply() {
      var sel = {};
      $$('input:checked', form).forEach(function (i) { (sel[i.name] = sel[i.name] || []).push(i.value); });
      var band = (sel.price || ['all'])[0];
      var shown = 0;
      cells.forEach(function (c) {
        var d = c.dataset, ok = true;
        ['line', 'status', 'scale', 'series'].forEach(function (k) { if (sel[k] && sel[k].indexOf(d[k]) < 0) ok = false; });
        if (band !== 'all') { var r = band.split('-'), p = +d.price; if (p < +r[0] || (r[1] && p > +r[1])) ok = false; }
        if (q && norm(d.name).indexOf(norm(q)) < 0) ok = false;
        c.hidden = !ok; if (ok) shown++;
      });
      var key = { 'new': function (c) { return +c.dataset.rank; }, 'price-asc': function (c) { return +c.dataset.price; }, 'price-desc': function (c) { return -c.dataset.price; }, 'deadline': function (c) { return c.dataset.deadline || '9999'; } }[sort.value];
      cells.slice().sort(function (a, b) { var x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; }).forEach(function (c) { grid.appendChild(c); });
      count.textContent = shown + ' sản phẩm';
      empty.hidden = shown > 0;
      chips.innerHTML = '';
      var active = $$('input:checked', form).filter(function (i) { return i.value !== 'all'; });
      active.forEach(function (i) {
        var b = document.createElement('button'); b.type = 'button';
        b.innerHTML = '<span></span><span aria-hidden="true">×</span>';
        b.firstChild.textContent = i.dataset.label || i.value;
        b.setAttribute('aria-label', 'Bỏ lọc ' + (i.dataset.label || i.value));
        b.addEventListener('click', function () {
          if (i.type === 'radio') $('input[name="' + i.name + '"][value="all"]', form).checked = true; else i.checked = false;
          apply();
        });
        chips.appendChild(b);
      });
      if (toggleBtn) $('[data-n]', toggleBtn).textContent = active.length ? ' (' + active.length + ')' : '';
      var p = new URLSearchParams();
      if (q) p.set('q', q);
      ['line', 'status', 'series'].forEach(function (k) { if (sel[k]) p.set(k, sel[k].join(',')); });
      history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    }
    form.addEventListener('change', apply);
    sort.addEventListener('change', apply);
    $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { form.reset(); q = ''; $('#q-label').textContent = 'Tất cả sản phẩm'; apply(); }); });
    if (toggleBtn) toggleBtn.addEventListener('click', function () {
      var open = toggleBtn.getAttribute('aria-expanded') !== 'true';
      toggleBtn.setAttribute('aria-expanded', String(open)); form.hidden = !open;
    });
    apply();
  }

  // Release calendar line filter
  var cal = $('[data-calendar]');
  if (cal) {
    $$('input[name="cal-line"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var v = r.value, n = 0;
        $$('tr[data-line]', cal).forEach(function (tr) { var ok = v === 'all' || tr.dataset.line === v; tr.hidden = !ok; if (ok) n++; });
        $$('tbody', cal).forEach(function (tb) { tb.hidden = !$$('tr[data-line]:not([hidden])', tb).length; });
        $('[data-cal-count]').textContent = n + ' mục';
      });
    });
  }

  // Tabs (ARIA, roving tabindex)
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (j === undefined) return;
        e.preventDefault(); select(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    var want = location.hash && $('[role="tab"][aria-controls="' + location.hash.slice(1) + '"]', list);
    if (want) select(want);
  });

  // Prototype forms: real validation, honest status, never a fake success
  $$('form[data-proto]').forEach(function (form) {
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null, seen = {};
      $$('.err', form).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      $$('input, select, textarea', form).forEach(function (el) {
        if (!el.willValidate || el.checkValidity()) return;
        var key = el.type === 'radio' ? el.name : el.id;
        if (seen[key]) return; seen[key] = true;
        el.setAttribute('aria-invalid', 'true');
        var m = document.getElementById(key + '-err');
        if (m) { m.textContent = el.dataset.error || el.validationMessage; m.classList.add('on'); }
        first = first || el;
      });
      var status = $('[data-status]', form);
      if (first) { if (status) status.hidden = true; first.focus(); return; }
      if (status) { status.hidden = false; status.focus(); }
    });
  });
})();

// ---- HANGAR additions: compare, series preview, builds filter, upload checks, compare page ----
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vnd = function (n) { return n.toLocaleString('vi-VN') + ' ₫'; };
  var KEY = 'hangar-compare', MAX = 3;
  var get = function () { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  var set = function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  var data = {};
  try { JSON.parse(($('#product-data') || {}).textContent || '[]').forEach(function (p) { data[p.sku] = p; }); } catch (e) {}
  var tray = $('.tray'), msg = $('.tray__msg');

  function paint() {
    var list = get();
    $$('[data-compare]').forEach(function (b) {
      var on = list.indexOf(b.dataset.compare) > -1;
      b.setAttribute('aria-pressed', String(on));
      var l = $('.lbl', b); if (l) l.textContent = on ? 'Đang so sánh' : 'So sánh';
    });
    $$('.count[data-compare-count]').forEach(function (c) { c.textContent = list.length; c.dataset.zero = String(list.length === 0); });
    if (!tray) return;
    tray.hidden = list.length === 0;
    document.body.classList.toggle('has-tray', list.length > 0);
    var box = $('.tray__items', tray); box.innerHTML = '';
    list.forEach(function (sku) {
      var b = document.createElement('button'); b.type = 'button';
      b.textContent = (data[sku] ? data[sku].name : sku) + ' ×';
      b.setAttribute('aria-label', 'Bỏ ' + (data[sku] ? data[sku].name : sku) + ' khỏi so sánh');
      b.addEventListener('click', function () { set(get().filter(function (x) { return x !== sku; })); msg.textContent = ''; paint(); renderCompare(); });
      box.appendChild(b);
    });
    var go = $('[data-compare-go]', tray); go.setAttribute('aria-disabled', String(list.length < 2));
    $('[data-compare-n]', tray).textContent = list.length;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compare]');
    if (b) {
      var list = get(), i = list.indexOf(b.dataset.compare);
      if (i > -1) list.splice(i, 1);
      else if (list.length >= MAX) { if (msg) msg.textContent = 'Tối đa ' + MAX + ' kit — bỏ bớt một kit để thêm.'; return; }
      else list.push(b.dataset.compare);
      if (msg) msg.textContent = '';
      set(list); paint(); return;
    }
    var go = e.target.closest('[data-compare-go][aria-disabled="true"]');
    if (go) { e.preventDefault(); if (msg) msg.textContent = 'Chọn ít nhất 2 kit để so sánh.'; }
    if (e.target.closest('[data-compare-clear]')) { set([]); paint(); renderCompare(); }
  });

  function renderCompare() {
    var host = $('[data-compare-table]'); if (!host) return;
    var list = get().filter(function (s) { return data[s]; });
    $('[data-compare-empty]').hidden = list.length >= 2;
    host.hidden = list.length < 2;
    if (list.length < 2) return;
    var ps = list.map(function (s) { return data[s]; });
    var rows = [['Grade', 'line'], ['Tỉ lệ', 'scale'], ['Series', 'series'], ['Tình trạng', 'statusLabel'], ['Runner', 'runners'], ['Số chi tiết', 'parts'], ['Chiều cao', 'height'], ['Phát hành', 'release']];
    var html = '<table class="compare"><caption class="sr-only">So sánh ' + ps.length + ' kit</caption><thead><tr><th scope="col"><span class="sr-only">Thuộc tính</span></th>';
    ps.forEach(function (p) { html += '<th scope="col"><img src="' + p.img + '" alt=""><a href="' + p.href + '" lang="en">' + p.name + '</a><br><span class="price price--sm">' + vnd(p.price) + '</span></th>'; });
    html += '</tr></thead><tbody>';
    rows.forEach(function (r) {
      var vals = ps.map(function (p) { return String(p[r[1]] == null ? '—' : p[r[1]]); });
      var diff = vals.some(function (v) { return v !== vals[0]; });
      html += '<tr' + (diff ? ' class="diff"' : '') + '><th scope="row">' + r[0] + '</th>' + vals.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
    });
    host.innerHTML = html + '</tbody></table>';
  }
  paint(); renderCompare();

  // Series list → preview image (hover + keyboard focus)
  var preview = $('.series__preview');
  $$('.series a[data-key]').forEach(function (a) {
    var on = function () {
      $$('.series a[data-key]').forEach(function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      if (preview) $$('img', preview).forEach(function (im) { im.classList.toggle('is-on', im.dataset.key === a.dataset.key); });
    };
    a.addEventListener('mouseenter', on); a.addEventListener('focus', on);
  });

  // Builds filter (chips)
  var grid = $('[data-builds]');
  if (grid) {
    $$('input[name="build-type"]').forEach(function (r) {
      r.addEventListener('change', function () {
        var n = 0;
        $$('.build', grid).forEach(function (b) { var ok = r.value === 'all' || b.dataset.type === r.value; b.hidden = !ok; if (ok) n++; });
        $('[data-build-count]').textContent = n + ' build';
      });
    });
  }

  // Upload: image type + size check before generic validation (capture phase)
  $$('input[type="file"][data-max-mb]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var f = inp.files[0], max = +inp.dataset.maxMb * 1048576, m = '';
      if (f && !/^image\/(jpeg|png|webp)$/.test(f.type)) m = 'Chỉ nhận ảnh JPG, PNG hoặc WebP.';
      else if (f && f.size > max) m = 'Ảnh lớn hơn ' + inp.dataset.maxMb + ' MB.';
      inp.setCustomValidity(m);
      if (m) inp.dataset.error = m; else inp.dataset.error = inp.dataset.errorDefault || '';
    });
  });
})();
