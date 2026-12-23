/* NHỊP Industrial Supply — prototype interactions. Nothing is sent anywhere. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vi = function (n, d) { return n.toLocaleString('vi-VN', { maximumFractionDigits: d === undefined ? 1 : d }); };
  var DATA = window.NHIP || { compressors: [] };

  /* Mobile menu */
  var mt = $('.menu-toggle'), mn = $('#mobile-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); mn.classList.toggle('is-open', o); if (o) $('input', mn).focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mn.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  /* Copy product code (for Zalo messages) */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var code = b.dataset.copy, msg = $('[data-copied]');
      var done = function (ok) { msg.textContent = ok ? 'Đã sao chép ' + code : 'Không sao chép được — chọn mã và sao chép thủ công'; };
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(function () { done(true); }, function () { done(false); }); else done(false);
    });
  });

  /* Catalog filters (?nhom=…&q=…) */
  var body = $('[data-rows]');
  if (body) {
    var rows = $$('tr', body), form = $('#filters'), qIn = $('#q-in'), tb = $('.filters-toggle');
    var params = new URLSearchParams(location.search);
    var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/,/g, '.'); };
    (params.get('nhom') || '').split(',').forEach(function (v) { var c = v && $('input[name="nhom"][value="' + v + '"]', form); if (c) c.checked = true; });
    qIn.value = params.get('q') || '';
    var names = {}; $$('input[name="nhom"]', form).forEach(function (i) { names[i.value] = i.dataset.label; });
    var apply = function () {
      var groups = $$('input[name="nhom"]:checked', form).map(function (i) { return i.value; });
      var stockOnly = $('input[name="stock"]', form).checked, q = norm(qIn.value.trim()), n = 0;
      rows.forEach(function (r) {
        var ok = (!groups.length || groups.indexOf(r.dataset.group) > -1) && (!stockOnly || r.dataset.stock === 'ok') && (!q || q.split(/\s+/).every(function (w) { return norm(r.dataset.text).indexOf(w) > -1; }));
        r.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' mã hàng';
      $('[data-empty]').hidden = n > 0;
      $('[data-cat-title]').textContent = groups.length === 1 ? names[groups[0]] : 'Tất cả sản phẩm';
      $('[data-q-label]').textContent = q ? 'Đang lọc theo “' + qIn.value.trim() + '”.' : '';
      var active = groups.length + (stockOnly ? 1 : 0) + (q ? 1 : 0);
      if (tb) $('[data-n]', tb).textContent = active ? ' (' + active + ')' : '';
      var p = new URLSearchParams(); if (groups.length) p.set('nhom', groups.join(',')); if (qIn.value.trim()) p.set('q', qIn.value.trim());
      history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    };
    form.addEventListener('change', apply); qIn.addEventListener('input', apply);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('[data-reset]').addEventListener('click', function () { form.reset(); qIn.value = ''; apply(); });
    if (tb) tb.addEventListener('click', function () { var o = tb.getAttribute('aria-expanded') !== 'true'; tb.setAttribute('aria-expanded', String(o)); form.hidden = !o; });
    apply();
  }

  /* Compressor sizing (rough, clearly labelled estimate) */
  function size(loadsLpm, use) {           // returns required FAD in L/min: demand × use + 10% leaks + 20% reserve
    return loadsLpm * use * 1.1 * 1.2;
  }
  console.assert(Math.round(size(1000, 0.7)) === 924, 'size()');
  var sizer = $('[data-sizer]');
  if (sizer) {
    var list = $('[data-loads]'), tpl = $('[data-load-tpl]');
    var addRow = function (idx, qty) { var li = tpl.content.firstElementChild.cloneNode(true); var s = $('select', li); s.selectedIndex = idx || 0; $('input', li).value = qty || 1; list.appendChild(li); calc(); };
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-remove]'); if (b) { b.closest('li').remove(); calc(); var f = $('[data-add-load]'); f.focus(); } });
    $('[data-add-load]').addEventListener('click', function () { addRow(0, 1); $('li:last-child select', list).focus(); });
    sizer.addEventListener('input', calc); sizer.addEventListener('change', calc);
    function calc() {
      var raw = 0;
      $$('li', list).forEach(function (li) { raw += (+$('select', li).value || 0) * Math.max(0, +$('input', li).value || 0); });
      var hours = +$('#hours').value, hErr = $('#hours-err'), hIn = $('#hours');
      var badH = !(hours >= 1 && hours <= 24);
      hIn.toggleAttribute('aria-invalid', badH); hErr.textContent = badH ? hIn.dataset.error : ''; hErr.classList.toggle('on', badH);
      var need = size(raw, +$('#use').value), m3 = need / 1000;
      $('[data-raw]').textContent = raw ? vi(raw, 0) + ' L/phút' : '—';
      $('[data-fad]').textContent = raw ? vi(m3, 2) + ' m³/phút' : '—';
      $('[data-cfm]').textContent = raw ? '≈ ' + vi(m3 * 35.3147, 0) + ' CFM' : '—';
      $('[data-tank]').textContent = raw ? '≈ ' + vi(Math.ceil(need * 0.3 / 50) * 50, 0) + ' lít' : '—';
      var pick = $('[data-pick]'); pick.innerHTML = '';
      if (!raw) { $('[data-kwh]').textContent = '—'; return; }
      var vary = $('#vary').value === 'yes';
      var fits = DATA.compressors.filter(function (c) { return c.fad >= m3; }).sort(function (a, b) { return a.fad - b.fad; });
      var choice = fits[0];
      // VSD only when demand sits inside its regulating range; otherwise it would be oversized
      if (vary) { var v = fits.filter(function (c) { return c.vsd && m3 >= c.fad_min; })[0]; if (v) choice = v; }
      var load = choice ? (choice.vsd ? Math.min(1, m3 / choice.fad) : 0.85) : 0;   // VSD power follows demand; fixed-speed ≈ 85% avg load
      $('[data-kwh]').textContent = choice && !badH ? '≈ ' + vi(choice.kw * load * hours * 26, 0) + ' kWh' : '—';
      var box = document.createElement('div'); box.className = 'pick';
      if (choice) {
        box.innerHTML = '<span class="muted">Gợi ý trong danh mục mẫu</span><a class="link"></a><span class="muted"></span>';
        var a = $('a', box); a.href = choice.href; a.textContent = choice.name + ' (' + choice.code + ')';
        $$('span', box)[1].textContent = 'Lưu lượng ' + vi(choice.fad, 1) + ' m³/phút · ' + vi(choice.kw, 1) + ' kW' + (vary && choice.vsd ? ' · biến tần phù hợp khi nhu cầu thay đổi' : '');
      } else {
        box.innerHTML = '<span>Nhu cầu vượt máy lớn nhất trong danh mục mẫu (6,2 m³/phút). Có thể cần 2 máy chạy song song — kỹ sư sẽ tư vấn.</span>';
      }
      pick.appendChild(box);
    }
    addRow(0, 4); addRow(1, 2); addRow(2, 1);
  }

  /* Unit converter: each input updates its pair */
  $$('[data-conv] input').forEach(function (inp) {
    var other = function () { return document.getElementById('u-' + inp.dataset.pair); };
    var sync = function () { var v = parseFloat(inp.value); other().value = isNaN(v) ? '' : +(v * +inp.dataset.k).toFixed(3); };
    inp.addEventListener('input', sync);
    if (inp.value) sync();
  });

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
