/* Khay Chuẩn — main.js: ngôn ngữ, drawer, thanh dây chuyền, thực đơn hôm nay, form đặt suất + tạm tính. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var KEY = 'kc-lang';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }
  function toast(t) {
    var el = $('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
  }

  // Thanh dây chuyền: tô xanh tới vị trí giữa màn hình, trạm đã qua được đánh dấu.
  function line() {
    var box = $('.line'), fill = $('.line__fill'); if (!box) return;
    var rail = $('.line__rail'), sts = $$('.st', box), mid = innerHeight * 0.55;
    var r = rail.getBoundingClientRect();
    fill.style.height = Math.max(0, Math.min(r.height, mid - r.top)) + 'px';
    sts.forEach(function (s) { s.classList.toggle('is-done', s.getBoundingClientRect().top + 50 < mid); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    var dow = new Date().getDay(), row = $('.week tr[data-dow="' + dow + '"]');
    if (row) row.classList.add('is-today');
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next); est();
      });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });

    line(); addEventListener('scroll', line, { passive: true }); addEventListener('resize', line);

    var dlg = $('.order'), form = $('form', dlg), sel = $('[name="set"]', form), qty = $('[name="qty"]', form);
    function est() {
      var p = +sel.options[sel.selectedIndex].dataset.price, n = Math.max(0, parseInt(qty.value, 10) || 0);
      $('.estimate__sum', form).textContent = vnd(p * n);
    }
    sel.addEventListener('change', est); qty.addEventListener('input', est); est();
    $$('[data-order]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.set) { sel.value = b.dataset.set; est(); }
        drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); dlg.showModal();
      });
    });
    $('.order__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    $$('form.o-form').forEach(function (f) {
      var msg = $('.formmsg', f);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select', f).forEach(function (x) {
          var bad = x.required && (x.type === 'checkbox' ? !x.checked : !x.value.trim() || (x.min && +x.value < +x.min));
          x.classList.toggle('is-err', !!bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        f.reset(); toast(msg.textContent);
        if (f === form) { est(); setTimeout(function () { dlg.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
