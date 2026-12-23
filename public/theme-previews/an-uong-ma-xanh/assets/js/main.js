/* Mạ Xanh — main.js (tĩnh, không framework; đơn chỉ giữ trong trang) */
(function () {
  'use strict';
  var KEY = 'maxanh-lang', tray = {};
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }

  /* trạng thái mở cửa: 10:00–21:00, nghỉ thứ Hai */
  function openState() {
    var el = document.querySelector('[data-open]'); if (!el) return;
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), l = lang();
    var open = d.getDay() !== 1 && m >= 600 && m < 1260;
    el.textContent = open ? (l === 'en' ? 'Open · until 21:00' : 'Đang mở · đến 21:00')
      : (l === 'en' ? 'Closed · opens 10:00' : 'Đã đóng · mở 10:00');
    el.classList.toggle('is-closed', !open);
  }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    openState(); render();
  }
  function toast(t) {
    var el = document.querySelector('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }
  function render() {
    var list = document.querySelector('.tray__list'); if (!list) return;
    var ids = Object.keys(tray), n = 0, sum = 0, kcal = 0;
    ids.forEach(function (id) { var t = tray[id]; n += t.qty; sum += t.qty * t.price; kcal += t.qty * t.kcal; });
    $$('.cartcount').forEach(function (b) { b.textContent = n; });
    $$('.cartkcal').forEach(function (b) { b.textContent = kcal + ' kcal'; });
    list.innerHTML = ids.map(function (id) {
      var t = tray[id];
      return '<li><span>' + t.name + '<small>' + (t.qty * t.kcal) + ' kcal</small></span><span class="qty"><button type="button" data-dec="' + id +
        '" aria-label="−">−</button><b>' + t.qty + '</b><button type="button" data-inc="' + id + '" aria-label="+">+</button></span><b>' + vnd(t.qty * t.price) + '</b></li>';
    }).join('');
    document.querySelector('.tray__empty').hidden = n > 0;
    document.querySelector('.tray__kcal').textContent = kcal + ' kcal';
    document.querySelector('.tray__total').textContent = vnd(sum);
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
    var burger = document.querySelector('.burger'), drawer = document.querySelector('.drawer');
    burger.addEventListener('click', function () {
      var open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open));
    });

    /* form đặt món */
    var sheet = document.querySelector('.sheet'), form = sheet.querySelector('form');
    $$('[data-order]').forEach(function (b) { b.addEventListener('click', function () { drawer.hidden = true; sheet.showModal(); }); });
    sheet.querySelector('.sheet__close').addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) { sheet.close(); return; }
      var id = e.target.dataset.inc || e.target.dataset.dec;
      if (id) { tray[id].qty += e.target.dataset.inc ? 1 : -1; if (!tray[id].qty) delete tray[id]; render(); }
    });
    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.add;
        tray[id] = tray[id] || { name: b.dataset.name, price: +b.dataset.price, kcal: +b.dataset.kcal, qty: 0 };
        tray[id].qty++; render();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });
    function setMode(m) { var row = form.querySelector('.ship-only'); row.hidden = m !== 'ship'; row.querySelector('input').required = m === 'ship'; }
    $$('input[name="mode"]', form).forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });

    /* lọc + sắp xếp thực đơn */
    var listEl = document.querySelector('[data-list]');
    if (listEl) {
      var rows = $$('[data-kcal]', listEl).filter(function (r) { return r.tagName === 'ARTICLE'; }), filt = 'all', empty = document.querySelector('[data-empty]');
      var keep = { all: function () { return true; }, light: function (r) { return +r.dataset.kcal < 450; },
        protein: function (r) { return +r.dataset.protein >= 20; }, N: function (r) { return r.dataset.tags.indexOf('N') > -1; } };
      function refresh() {
        var shown = 0;
        rows.forEach(function (r) { var ok = keep[filt](r); r.hidden = !ok; if (ok) shown++; });
        empty.hidden = shown > 0;
      }
      $$('[data-filter]').forEach(function (b) {
        b.addEventListener('click', function () {
          filt = b.dataset.filter;
          $$('[data-filter]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
          refresh();
        });
      });
      document.querySelector('[data-sort]').addEventListener('change', function (e) {
        var k = e.target.value, sorted = rows.slice();
        if (k === 'kcal') sorted.sort(function (a, b) { return a.dataset.kcal - b.dataset.kcal; });
        if (k === 'protein') sorted.sort(function (a, b) { return b.dataset.protein - a.dataset.protein; });
        sorted.forEach(function (r) { listEl.appendChild(r); });
      });
    }

    /* kiểm tra form (demo) */
    $$('form.mx-form').forEach(function (f) {
      var msg = f.querySelector('.formmsg');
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
        if (f === form) { tray = {}; render(); setMode('ship'); setTimeout(function () { sheet.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
