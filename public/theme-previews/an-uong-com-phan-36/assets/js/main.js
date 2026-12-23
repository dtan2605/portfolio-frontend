/* Cơm Phần 36 — main.js (tĩnh, không framework; đơn chỉ giữ trong trang) */
(function () {
  'use strict';
  var KEY = 'comphan-lang';
  var MENU = JSON.parse(document.getElementById('menu-data').textContent);
  var STEPS = ['com', 'man', 'rau', 'canh', 'nuoc'];
  var meal = { com: [], man: [], rau: [], canh: [], nuoc: [] }, mealQty = 1, step = 0, order = [];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }
  function name(id) { return MENU[id][lang()]; }
  function priceOf(ids) { return ids.reduce(function (s, id) { return s + MENU[id].p; }, 0); }
  function mealIds() { return STEPS.reduce(function (a, k) { return a.concat(meal[k]); }, []); }
  function valid() { return meal.com.length > 0 && meal.man.length > 0; }

  function toast(t) {
    var el = $('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }

  /* ---------- builder ---------- */
  function renderMeal() {
    if (!$('.builder')) return;
    $$('.opt').forEach(function (b) { b.setAttribute('aria-pressed', String(meal[b.dataset.step].indexOf(b.dataset.opt) > -1)); });
    STEPS.forEach(function (k) {
      var names = meal[k].map(name).join(' + ');
      $('[data-pick="' + k + '"]').textContent = names;
      $('[data-cell="' + k + '"] [data-cell-name]').textContent = names || '—';
      $('[data-cell="' + k + '"]').classList.toggle('is-full', meal[k].length > 0);
    });
    var p = priceOf(mealIds());
    $('[data-meal-price]').textContent = vnd(p);
    $('[data-meal-qty]').textContent = mealQty;
    $('[data-meal-total]').textContent = vnd(p * mealQty);
    $('[data-meal-add]').disabled = !valid();
    $('[data-meal-hint]').hidden = valid();
  }
  function goStep(n) {
    step = Math.max(0, Math.min(STEPS.length - 1, n));
    $$('[data-panel]').forEach(function (p, i) { p.hidden = i !== step; });
    $$('[data-goto]').forEach(function (b, i) { b.setAttribute('aria-current', i === step ? 'step' : 'false'); });
    $('[data-prev]').disabled = step === 0;
    var last = step === STEPS.length - 1, l = lang();
    $('[data-next]').textContent = last ? (l === 'en' ? 'Add to order ✓' : 'Thêm vào đơn ✓') : (l === 'en' ? 'Next →' : 'Tiếp →');
  }
  function pick(btn) {
    var k = btn.dataset.step, id = btn.dataset.opt, max = +btn.dataset.max, list = meal[k], at = list.indexOf(id);
    if (at > -1) list.splice(at, 1);
    else if (max === 1) meal[k] = [id];
    else { list.push(id); if (list.length > max) list.shift(); }
    renderMeal();
  }
  function addMeal() {
    if (!valid()) { goStep(meal.com.length ? 1 : 0); toast(lang() === 'en' ? 'Choose rice and at least one main.' : 'Chọn cơm và ít nhất 1 món mặn.'); return; }
    order.push({ ids: mealIds(), qty: mealQty });
    meal = { com: [], man: [], rau: [], canh: [], nuoc: [] }; mealQty = 1;
    renderMeal(); renderOrder(); goStep(0);
    toast(lang() === 'en' ? 'Meal added to your order.' : 'Đã thêm suất vào đơn.');
  }

  /* ---------- order ---------- */
  function renderOrder() {
    var n = 0, sum = 0;
    order.forEach(function (m) { n += m.qty; sum += m.qty * priceOf(m.ids); });
    $$('.cartcount').forEach(function (b) { b.textContent = n; });
    $$('.cartsum').forEach(function (b) { b.textContent = vnd(sum); });
    var list = $('.order__list'); if (!list) return;
    var l = lang();
    list.innerHTML = order.map(function (m, i) {
      return '<li><div><b>' + (l === 'en' ? 'Meal ' : 'Suất ') + (i + 1) + '</b><small>' + m.ids.map(name).join(' · ') + '</small></div>' +
        '<span class="qty"><button type="button" data-odec="' + i + '" aria-label="−">−</button><b>' + m.qty + '</b><button type="button" data-oinc="' + i + '" aria-label="+">+</button></span>' +
        '<b>' + vnd(m.qty * priceOf(m.ids)) + '</b></li>';
    }).join('');
    $('.order__empty').hidden = order.length > 0;
    $('.order__total').textContent = vnd(sum);
  }

  /* ---------- team order (đặt nhóm) ---------- */
  function renderTeam() {
    var body = $('[data-rows]'); if (!body) return;
    var rows = $$('tr', body), sum = 0, l = lang();
    rows.forEach(function (r, i) { r.querySelector('.rowno').textContent = i + 1; sum += +r.querySelector('select').selectedOptions[0].dataset.price; });
    var disc = rows.length >= 10 ? 0.1 : 0;
    $('[data-team-count]').textContent = rows.length;
    $('[data-team-disc]').textContent = disc ? (l === 'en' ? '10% off · ' : 'giảm 10% · ') : '';
    $('[data-team-total]').textContent = vnd(Math.round(sum * (1 - disc)));
  }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    if ($('.builder')) { renderMeal(); goStep(step); }
    renderOrder(); renderTeam();
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open)); });

    if ($('.builder')) {
      $$('.opt').forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
      $$('[data-goto]').forEach(function (b, i) { b.addEventListener('click', function () { goStep(i); }); });
      $('[data-prev]').addEventListener('click', function () { goStep(step - 1); });
      $('[data-next]').addEventListener('click', function () { if (step === STEPS.length - 1) addMeal(); else goStep(step + 1); });
      $('[data-meal-inc]').addEventListener('click', function () { mealQty++; renderMeal(); });
      $('[data-meal-dec]').addEventListener('click', function () { mealQty = Math.max(1, mealQty - 1); renderMeal(); });
      $('[data-meal-add]').addEventListener('click', addMeal);
      /* ?pick=id từ trang thực đơn: chọn sẵn món và mở đúng bước */
      var want = new URLSearchParams(location.search).get('pick');
      if (want && MENU[want]) { var b = $('.opt[data-opt="' + want + '"]'); if (b) { pick(b); goStep(STEPS.indexOf(MENU[want].step)); } }
      renderMeal();
    }

    $$('[data-combo]').forEach(function (b) {
      b.addEventListener('click', function () {
        order.push({ ids: b.dataset.combo.split(' '), qty: 1 }); renderOrder();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });

    var sheet = $('.sheet'), form = $('form', sheet);
    $$('[data-order]').forEach(function (b) { b.addEventListener('click', function () { drawer.hidden = true; sheet.showModal(); }); });
    $('.sheet__close').addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) { sheet.close(); return; }
      var i = e.target.dataset.oinc || e.target.dataset.odec;
      if (i !== undefined) { order[i].qty += e.target.dataset.oinc ? 1 : -1; if (!order[i].qty) order.splice(i, 1); renderOrder(); }
    });
    function setMode(m) { var row = $('.ship-only', form); row.hidden = m !== 'ship'; $('input', row).required = m === 'ship'; }
    $$('input[name="mode"]', form).forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });

    var rows = $('[data-rows]');
    if (rows) {
      var tpl = rows.querySelector('tr').cloneNode(true);
      $('[data-addrow]').addEventListener('click', function () {
        var r = tpl.cloneNode(true); $$('input', r).forEach(function (x) { x.value = ''; }); rows.appendChild(r);
        apply(lang()); r.querySelector('input').focus();
      });
      rows.addEventListener('click', function (e) { if (e.target.classList.contains('rowdel') && rows.children.length > 1) { e.target.closest('tr').remove(); renderTeam(); } });
      rows.addEventListener('change', renderTeam);
    }

    $$('form.cp-form').forEach(function (f) {
      var msg = $('.formmsg', f);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select', f).forEach(function (x) {
          var bad = x.required && !x.closest('[hidden]') && (x.type === 'checkbox' ? !x.checked : !x.value.trim());
          x.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        f.reset(); toast(msg.textContent);
        if (f === form) { order = []; renderOrder(); setMode('ship'); setTimeout(function () { sheet.close(); msg.textContent = ''; }, 1500); }
        renderTeam();
      });
    });
  });
})();
