/* Cơm Tấm Nhà Gạch — main.js (tĩnh, không framework; phiếu gọi món chỉ giữ trong trang) */
(function () {
  'use strict';
  var KEY = 'nhagach-lang', slip = {};
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
  }
  function toast(t) {
    var el = document.querySelector('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }
  function render() {
    var ids = Object.keys(slip), n = 0, sum = 0, list = document.querySelector('.slip__list');
    ids.forEach(function (id) { n += slip[id].qty; sum += slip[id].qty * slip[id].price; });
    $$('.cartcount').forEach(function (b) { b.textContent = n; b.classList.toggle('is-on', n > 0); });
    list.innerHTML = ids.map(function (id) {
      var s = slip[id];
      return '<li><span class="qty"><button type="button" data-dec="' + id + '" aria-label="−">−</button><b>' + s.qty + '</b><button type="button" data-inc="' + id +
        '" aria-label="+">+</button></span><span>' + s.name + '</span><b>' + vnd(s.qty * s.price) + '</b></li>';
    }).join('');
    document.querySelector('.slip__empty').hidden = n > 0;
    document.querySelector('.slip__total').textContent = vnd(sum);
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

    /* phiếu gọi món */
    var dlg = document.querySelector('.slip'), form = dlg.querySelector('form');
    $$('[data-order]').forEach(function (b) { b.addEventListener('click', function () { drawer.hidden = true; dlg.showModal(); }); });
    dlg.querySelector('.slip__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) { dlg.close(); return; }
      var id = e.target.dataset.inc || e.target.dataset.dec;
      if (id) { slip[id].qty += e.target.dataset.inc ? 1 : -1; if (!slip[id].qty) delete slip[id]; render(); }
    });
    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.add;
        slip[id] = slip[id] || { name: b.dataset.name, price: +b.dataset.price, qty: 0 };
        slip[id].qty++; render();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });
    function setMode(m) {
      var row = form.querySelector('.ship-only'); row.hidden = m !== 'ship'; row.querySelector('input').required = m === 'ship';
    }
    $$('input[name="mode"]', form).forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });
    render();

    /* sơ đồ đặt bàn ↔ ô chọn khu */
    var zoneSel = document.querySelector('select[name="zone"]');
    $$('[data-zone]').forEach(function (z) {
      z.addEventListener('click', function () {
        $$('[data-zone]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === z)); });
        if (zoneSel) zoneSel.value = z.dataset.zone;
      });
    });
    if (zoneSel) zoneSel.addEventListener('change', function () {
      $$('[data-zone]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.zone === zoneSel.value)); });
    });

    /* kiểm tra form (demo) */
    $$('form.cg-form').forEach(function (f) {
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
        if (f === form) { slip = {}; render(); setMode('ship'); setTimeout(function () { dlg.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
