/* Bếp Xanh Catering — main.js (tĩnh, không framework, form không gửi dữ liệu) */
(function () {
  'use strict';
  var KEY = 'bepxanh-lang';
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString('vi-VN') + '₫'; }
  /* chiết khấu theo số suất/ngày — khớp bảng ở trang Giải pháp */
  function discount(q) { return q >= 1000 ? 0.12 : q >= 300 ? 0.08 : q >= 100 ? 0.05 : 0; }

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
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3200);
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

    /* máy tính chi phí ở trang chủ */
    var calc = document.querySelector('.calc');
    function compute() {
      var q = +calc.qty.value, opt = calc.type.selectedOptions[0], d = discount(q);
      var unit = +opt.dataset.price * (1 - d), days = +calc.querySelector('input[name="days"]:checked').value;
      calc.querySelector('[data-out-qty]').textContent = q.toLocaleString('vi-VN');
      calc.querySelector('[data-out-unit]').textContent = vnd(unit);
      calc.querySelector('[data-out-disc]').textContent = Math.round(d * 100) + '%';
      calc.querySelector('[data-out-month]').textContent = vnd(unit * q * days * 4.33);
    }
    if (calc) { calc.addEventListener('input', compute); calc.addEventListener('submit', function (e) { e.preventDefault(); }); compute(); }

    /* wizard: bước 1 chọn nhu cầu, bước 2 điền form */
    var wiz = document.querySelector('.wizard'), steps = $$('.wizard__steps li', wiz);
    function show(pane) {
      $$('[data-pane]', wiz).forEach(function (p) { p.hidden = p.dataset.pane !== pane; });
      steps[0].classList.toggle('is-on', pane === 'pick'); steps[1].classList.toggle('is-on', pane !== 'pick');
      var first = wiz.querySelector('[data-pane="' + pane + '"] input, [data-pane="' + pane + '"] button'); if (first) first.focus();
    }
    $$('[data-order]').forEach(function (b) {
      b.addEventListener('click', function () {
        drawer.hidden = true; wiz.showModal();
        var step = b.dataset.step || 'pick';
        if (step === 'quote' && calc) { /* mang số liệu từ máy tính sang form báo giá */
          var f = wiz.querySelector('[data-pane="quote"]');
          f.qty.value = calc.qty.value; f.type.value = calc.type.value;
        }
        show(step === 'quote' ? 'quote' : 'pick');
      });
    });
    $$('[data-go]', wiz).forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.go); }); });
    $$('[data-back]', wiz).forEach(function (b) { b.addEventListener('click', function () { show('pick'); }); });
    wiz.querySelector('.wizard__close').addEventListener('click', function () { wiz.close(); });
    wiz.addEventListener('click', function (e) { if (e.target === wiz) wiz.close(); });

    /* tạm tính đơn lẻ */
    var of = wiz.querySelector('[data-pane="order"]');
    function est() { of.querySelector('[data-est]').textContent = vnd(+of.type.selectedOptions[0].dataset.price * Math.max(1, +of.qty.value || 1)); }
    of.addEventListener('input', est); est();

    /* kiểm tra form (demo) */
    $$('form.bx-form').forEach(function (f) {
      var msg = f.querySelector('.formmsg');
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select', f).forEach(function (x) {
          var bad = x.required && (x.type === 'checkbox' ? !x.checked : !x.value.trim());
          x.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        f.reset(); toast(msg.textContent);
        if (f === of) est();
        if (wiz.contains(f)) setTimeout(function () { wiz.close(); msg.textContent = ''; }, 1600);
      });
    });
  });
})();
