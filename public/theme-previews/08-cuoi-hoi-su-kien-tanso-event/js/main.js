/* TẦN SỐ — prototype interactions. Dates + rental cart live in localStorage; nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = window.TANSO || { items: [], packages: {}, discount: [[1, 0]], transport: {} };
  var vnd = function (n) { return Math.round(n).toLocaleString('vi-VN') + ' ₫'; };
  var ITEM = {}; D.items.forEach(function (i) { ITEM[i.sku] = i; });
  var PKG = {}; Object.keys(D.packages).forEach(function (k) { D.packages[k].forEach(function (p) { PKG[p.id] = p; }); });
  var ls = function (key, fb) { return { get: function () { try { var v = localStorage.getItem(key); return v === null ? fb : JSON.parse(v); } catch (e) { return fb; } }, set: function (v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} } }; };
  var datesStore = ls('tanso-dates', {}), cartStore = ls('tanso-cart', null);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Rental days + discount (pure, checked below) ---------- */
  function daysBetween(from, to) {
    if (!from || !to) return 0;
    var a = new Date(from + 'T00:00:00'), b = new Date(to + 'T00:00:00');
    var n = Math.round((b - a) / 86400000) + 1; // same-day pickup & return = 1 day
    return n >= 1 ? n : 0;
  }
  function discountRate(days) { var r = 0; D.discount.forEach(function (t) { if (days >= t[0]) r = t[1]; }); return r; }
  function lineTotal(rate, qty, days) { var d = Math.max(days, 1); return rate * qty * d * (1 - discountRate(d)); }
  console.assert(daysBetween('2026-11-20', '2026-11-20') === 1 && daysBetween('2026-11-20', '2026-11-23') === 4 && daysBetween('2026-11-23', '2026-11-20') === 0, 'daysBetween');
  console.assert(lineTotal(100000, 2, 1) === 200000 && lineTotal(100000, 1, 3) === 270000 && lineTotal(100000, 1, 4) === 320000, 'lineTotal');

  /* ---------- Shared date inputs ---------- */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var params = new URLSearchParams(location.search);
  if (params.get('from') && params.get('to')) datesStore.set({ from: params.get('from'), to: params.get('to') });
  function days() { var s = datesStore.get(); return daysBetween(s.from, s.to); }
  function paintDates() {
    var s = datesStore.get(), n = days();
    $$('input[data-date]').forEach(function (inp) { inp.min = iso(today); if (s[inp.dataset.date]) inp.value = s[inp.dataset.date]; });
    var lbl = n ? n + ' ngày thuê' + (discountRate(n) ? ' · giảm ' + Math.round(discountRate(n) * 100) + '%' : '') : '';
    $$('[data-days-label]').forEach(function (el) { el.textContent = n ? lbl + ' — giá mỗi thiết bị đã tính theo số ngày' : 'Chọn ngày để xem giá theo số ngày thuê'; });
    $$('[data-finder-days]').forEach(function (el) { if (n) el.textContent = lbl + '. Bấm “Xem giá” để thấy tổng tiền từng thiết bị.'; });
    $$('.card[data-rate]').forEach(function (c) { var e = $('[data-est]', c); if (e) e.textContent = n > 1 ? n + ' ngày: ' + vnd(lineTotal(+c.dataset.rate, 1, n)) : ''; });
    paintEstimate(); renderCart();
  }
  document.addEventListener('change', function (e) {
    var inp = e.target.closest('input[data-date]'); if (!inp) return;
    var s = datesStore.get(); s[inp.dataset.date] = inp.value;
    if (s.from && s.to && s.to < s.from) s.to = s.from;
    datesStore.set(s); paintDates();
  });
  // Home finder: keep the two dates consistent before submit
  var finder = $('[data-finder]');
  if (finder) {
    var ff = $('#f-from'), ft = $('#f-to'); ff.min = ft.min = iso(today);
    var s0 = datesStore.get(); if (s0.from) ff.value = s0.from; if (s0.to) ft.value = s0.to;
    var sync = function () { if (ff.value) ft.min = ff.value; if (ft.value && ff.value && ft.value < ff.value) ft.value = ff.value; var n = daysBetween(ff.value, ft.value); if (n) $('[data-finder-days]').textContent = n + ' ngày thuê' + (discountRate(n) ? ' · giảm ' + Math.round(discountRate(n) * 100) + '% theo số ngày' : '') + '.'; };
    ff.addEventListener('change', sync); ft.addEventListener('change', sync);
  }

  /* ---------- Mobile menu ---------- */
  var mt = $('.menu-toggle'), mn = $('#mobile-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); mn.classList.toggle('is-open', o); if (o) $('a', mn).focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mn.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* ---------- Signature beams: user pause + pause off-screen ---------- */
  var hero = $('[data-hero]'), bt = $('[data-beam-toggle]');
  if (hero && bt) {
    bt.addEventListener('click', function () { var p = bt.getAttribute('aria-pressed') !== 'true'; bt.setAttribute('aria-pressed', String(p)); hero.classList.toggle('is-paused', p); $('span', bt).textContent = p ? 'Chạy hiệu ứng' : 'Dừng hiệu ứng'; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { hero.classList.toggle('is-off', !es[0].isIntersecting); }).observe(hero);
  }

  /* ---------- Cart ---------- */
  var lines = function () { return cartStore.get() || []; };
  function paintCount() { var n = lines().reduce(function (s, l) { return s + (l.kind === 'pkg' ? 1 : l.qty); }, 0); $$('[data-cart-count]').forEach(function (b) { b.textContent = n; b.dataset.zero = String(!n); }); }
  function add(kind, id, qty) {
    var list = lines(), hit = null; list.forEach(function (l) { if (l.kind === kind && l.id === id) hit = l; });
    if (hit) hit.qty = kind === 'pkg' ? 1 : Math.min(40, hit.qty + qty); else list.push({ kind: kind, id: id, qty: qty });
    cartStore.set(list); paintCount();
    var name = kind === 'pkg' ? PKG[id].name : ITEM[id].name;
    $$('[data-added-for="' + id + '"]').forEach(function (m) { m.innerHTML = ''; m.appendChild(document.createTextNode('Đã thêm ' + name + '. ')); var a = document.createElement('a'); a.href = 'gio-thue.html'; a.textContent = 'Xem giỏ thuê'; m.appendChild(a); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (b) add('item', b.dataset.add, 1);
    var p = e.target.closest('[data-add-pkg]'); if (p) add('pkg', p.dataset.addPkg, 1);
  });
  $$('.qty').forEach(function (box) { var inp = $('input', box); $$('button', box).forEach(function (b) { b.addEventListener('click', function () { inp.value = Math.min(+inp.max || 40, Math.max(1, (+inp.value || 1) + (+b.dataset.step))); inp.dispatchEvent(new Event('change', { bubbles: true })); }); }); });
  // Equipment page: quantity × days estimate
  var buy = $('form[data-buy]');
  function paintEstimate() {
    if (!buy) return; var it = ITEM[buy.dataset.buy], q = +$('input[type="number"]', buy).value || 1, n = Math.max(days(), 1);
    $('[data-estimate]').innerHTML = 'Tạm tính: <b>' + vnd(lineTotal(it.rate, q, n)) + '</b> cho ' + q + ' ' + it.unit + ' × ' + n + ' ngày' + (discountRate(n) ? ' (đã giảm ' + Math.round(discountRate(n) * 100) + '%)' : '');
  }
  if (buy) {
    buy.addEventListener('change', paintEstimate);
    buy.addEventListener('submit', function (e) { e.preventDefault(); add('item', buy.dataset.buy, Math.max(1, +$('input[type="number"]', buy).value || 1)); });
  }

  /* ---------- Cart page ---------- */
  var host = $('[data-lines]');
  function renderCart() {
    if (!host) return;
    var n = Math.max(days(), 1), list = lines(), gross = 0, net = 0;
    host.innerHTML = '';
    list.forEach(function (l) {
      var isPkg = l.kind === 'pkg', src = isPkg ? PKG[l.id] : ITEM[l.id]; if (!src) return;
      var g = isPkg ? src.rate : src.rate * l.qty * n, t = isPkg ? src.rate : lineTotal(src.rate, l.qty, n);
      gross += g; net += t;
      var li = document.createElement('li'); li.className = 'line'; li.dataset.key = l.kind + ':' + l.id;
      li.innerHTML = '<img src="' + src.img + '" alt="" width="112" height="84">' +
        '<div><h3><a></a></h3><p></p></div><div class="line__ctrl">' + (isPkg ? '' : '<div class="qty"><button type="button" data-step="-1" aria-label="Giảm">−</button><input type="number" min="1" max="40" inputmode="numeric"><button type="button" data-step="1" aria-label="Tăng">+</button></div>') + '<span class="line__sum"></span><button class="remove" type="button">Xoá</button></div>';
      var a = $('h3 a', li); a.textContent = src.name; a.href = isPkg ? 'goi-su-kien.html' : src.href;
      $('p', li).textContent = isPkg ? 'Gói trọn ngày, giá từ — báo giá chính thức khi xác nhận' : vnd(src.rate) + '/' + src.unit + '/ngày × ' + n + ' ngày';
      $('.line__sum', li).textContent = vnd(t);
      if (!isPkg) {
        var inp = $('input', li); inp.value = l.qty; inp.setAttribute('aria-label', 'Số lượng ' + src.name);
        var setQ = function (q, focusSel) { var all = lines(); all.forEach(function (x) { if (x.kind === l.kind && x.id === l.id) x.qty = q; }); cartStore.set(all); renderCart(); var f = $('[data-key="' + l.kind + ':' + l.id + '"] ' + focusSel, host); if (f) f.focus(); };
        $$('.qty button', li).forEach(function (b) { b.addEventListener('click', function () { setQ(Math.min(40, Math.max(1, l.qty + (+b.dataset.step))), 'button[data-step="' + b.dataset.step + '"]'); }); });
        inp.addEventListener('change', function () { setQ(Math.min(40, Math.max(1, +inp.value || 1)), 'input'); });
      }
      var rm = $('.remove', li); rm.setAttribute('aria-label', 'Xoá ' + src.name);
      rm.addEventListener('click', function () { cartStore.set(lines().filter(function (x) { return !(x.kind === l.kind && x.id === l.id); })); renderCart(); $('[data-live]').textContent = 'Đã xoá ' + src.name + '.'; var nx = $('.remove', host); if (nx) nx.focus(); });
      host.appendChild(li);
    });
    var hasItems = list.some(function (l) { return l.kind === 'item'; });
    var tech = $('[data-tech]') && $('[data-tech]').checked ? 1200000 * n : 0;
    var ship = hasItems ? (D.transport[$('[data-area]').value] || 0) : 0;
    $('[data-s-days]').textContent = n + (days() ? '' : ' (chưa chọn ngày)');
    $('[data-s-items]').textContent = vnd(gross);
    $('[data-s-disc]').textContent = gross - net ? '−' + vnd(gross - net) : '0 ₫';
    $('[data-s-tech]').textContent = tech ? vnd(tech) : 'Không';
    $('[data-s-ship]').textContent = hasItems ? vnd(ship) : 'Đã gồm trong gói';
    $('[data-s-total]').textContent = vnd(net + tech + ship);
    $('[data-empty]').hidden = list.length > 0;
    paintCount();
  }
  if (host) {
    if (cartStore.get() === null) { cartStore.set([{ kind: 'item', id: 'micro-kd', qty: 2 }, { kind: 'item', id: 'loa-full', qty: 1 }, { kind: 'item', id: 'par-led', qty: 8 }]); $('[data-seed]').hidden = false; }
    $('[data-cart-form]').addEventListener('change', function (e) { if (e.target.matches('[data-tech], [data-area]')) renderCart(); });
  }

  /* ---------- Catalog filters ---------- */
  var grid = $('[data-catalog]');
  if (grid) {
    var cards = $$('.card', grid), form = $('#filters'), sort = $('#sort'), chips = $('[data-chips]'), tb = $('.filters-toggle'), q = (params.get('q') || '').trim();
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase(); };
    ['cat', 'fit'].forEach(function (k) { (params.get(k) || '').split(',').forEach(function (v) { var c = v && $('input[name="' + k + '"][value="' + v + '"]', form); if (c) c.checked = true; }); });
    if (q) $('[data-q-label]').textContent = 'Kết quả cho “' + q + '”.';
    var apply = function () {
      var sel = {}; $$('input:checked', form).forEach(function (i) { (sel[i.name] = sel[i.name] || []).push(i.value); });
      var band = (sel.price || ['all'])[0], n = 0;
      cards.forEach(function (c) {
        var d = c.dataset, ok = true;
        if (sel.cat && sel.cat.indexOf(d.cat) < 0) ok = false;
        if (sel.fit && !sel.fit.some(function (f) { return d.fit.split(' ').indexOf(f) > -1; })) ok = false;
        if (band !== 'all') { var r = band.split('-'), p = +d.rate; if (p < +r[0] || (r[1] && p > +r[1])) ok = false; }
        if (q && norm(d.name).indexOf(norm(q)) < 0 && !norm(q).split(' ').every(function (w) { return norm(d.name).indexOf(w) > -1; })) ok = false;
        c.hidden = !ok; if (ok) n++;
      });
      var key = { rank: function (c) { return +c.dataset.rank; }, asc: function (c) { return +c.dataset.rate; }, desc: function (c) { return -c.dataset.rate; } }[sort.value];
      cards.slice().sort(function (a, b) { return key(a) - key(b); }).forEach(function (c) { grid.appendChild(c); });
      $('[data-count]').textContent = n + ' thiết bị'; $('[data-empty]').hidden = n > 0;
      chips.innerHTML = '';
      var act = $$('input:checked', form).filter(function (i) { return i.value !== 'all'; });
      act.forEach(function (i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = i.dataset.label + ' ×'; b.setAttribute('aria-label', 'Bỏ lọc ' + i.dataset.label); b.addEventListener('click', function () { if (i.type === 'radio') $('input[name="price"][value="all"]', form).checked = true; else i.checked = false; apply(); }); chips.appendChild(b); });
      if (q) { var qb = document.createElement('button'); qb.type = 'button'; qb.textContent = '“' + q + '” ×'; qb.setAttribute('aria-label', 'Bỏ tìm kiếm ' + q); qb.addEventListener('click', function () { q = ''; $('[data-q-label]').textContent = ''; apply(); }); chips.appendChild(qb); }
      if (tb) $('[data-n]', tb).textContent = act.length ? ' (' + act.length + ')' : '';
      var p = new URLSearchParams(); if (q) p.set('q', q); ['cat', 'fit'].forEach(function (k) { if (sel[k]) p.set(k, sel[k].join(',')); });
      history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    };
    form.addEventListener('change', apply); sort.addEventListener('change', apply);
    $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { form.reset(); q = ''; $('[data-q-label]').textContent = ''; apply(); }); });
    if (tb) tb.addEventListener('click', function () { var o = tb.getAttribute('aria-expanded') !== 'true'; tb.setAttribute('aria-expanded', String(o)); form.hidden = !o; });
    apply();
  }

  /* ---------- Projects filter ---------- */
  var pj = $('[data-projects]');
  if (pj) $$('input[name="ptype"]').forEach(function (r) { r.addEventListener('change', function () { var n = 0; $$('.project', pj).forEach(function (f) { var ok = r.value === 'all' || f.dataset.type === r.value; f.hidden = !ok; if (ok) n++; }); $('[data-proj-empty]').hidden = n > 0; }); });

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    var sel = function (t, f) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (f) t.focus(); };
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { sel(t); }); t.addEventListener('keydown', function (e) { var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); sel(tabs[(j + tabs.length) % tabs.length], true); }); });
    var w = location.hash && $('[role="tab"][aria-controls="' + location.hash.slice(1) + '"]', list); if (w) sel(w);
  });

  /* ---------- Forms: validate, then an honest "not sent" status ---------- */
  function validate(form) {
    var first = null;
    $$('.err', form).forEach(function (m) { m.classList.remove('on'); m.textContent = ''; });
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    $$('input, select, textarea', form).forEach(function (el) {
      var bad = el.willValidate && !el.checkValidity();
      if (el.dataset.date === 'to' && el.value && $('[data-date="from"]', form) && el.value < $('[data-date="from"]', form).value) bad = true;
      if (!bad) return;
      el.setAttribute('aria-invalid', 'true');
      var m = document.getElementById(el.id + '-err'); if (m) { m.textContent = el.dataset.error || el.validationMessage; m.classList.add('on'); el.setAttribute('aria-describedby', m.id); }
      first = first || el;
    });
    return first;
  }
  function honest(form, title, rows) {
    var st = $('[data-status]', form);
    st.innerHTML = '<h3></h3><p>Website chưa kết nối hệ thống đơn hàng, nên yêu cầu này <b>chưa được gửi</b> và thiết bị <b>chưa được giữ</b>. Vui lòng gọi hoặc nhắn Zalo để đặt thật.</p><ul></ul>';
    $('h3', st).textContent = title;
    rows.forEach(function (r) { var li = document.createElement('li'); li.textContent = r; $('ul', st).appendChild(li); });
    st.hidden = false; st.focus();
  }
  var cf = $('[data-cart-form]');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault(); var f = validate(cf), st = $('[data-status]', cf);
    if (!lines().length) { st.hidden = false; st.innerHTML = '<p>Giỏ thuê đang trống — thêm thiết bị hoặc gói trước khi gửi.</p>'; st.focus(); return; }
    if (f) { st.hidden = true; f.focus(); return; }
    honest(cf, 'Bản mẫu: yêu cầu thuê chưa được gửi', [days() + ' ngày thuê, từ ' + $('#c-from').value + ' đến ' + $('#c-to').value, lines().length + ' dòng thiết bị/gói', 'Tổng tạm tính: ' + $('[data-s-total]').textContent]);
  });
  var qf = $('[data-quote]');
  if (qf) {
    var ev = params.get('event'), gi = params.get('goi');
    if (ev) { var o = $('#q-type option[value="' + ev + '"]'); if (o) o.selected = true; }
    if (ev && gi !== null && PKG[ev + '-' + gi]) $('[data-q-pkg]').value = PKG[ev + '-' + gi].name;
    $('#q-date').min = iso(today);
    qf.addEventListener('submit', function (e) { e.preventDefault(); var f = validate(qf); if (f) { $('[data-status]', qf).hidden = true; f.focus(); return; } honest(qf, 'Bản mẫu: yêu cầu báo giá chưa được gửi', [$('#q-type').selectedOptions[0].textContent + ' · ' + $('#q-date').value + ' · ' + $('#q-guests').value + ' khách']); });
  }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  paintCount(); paintDates();
})();
