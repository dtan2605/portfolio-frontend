/* Phù Sa — main.js: ngôn ngữ, hộp & form đặt lịch, kiểm tra giấy tờ đất (đèn tín hiệu), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'phusa-lang';
  var relang = [];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    $$('[data-alt-vi]').forEach(function (el) { el.alt = el.getAttribute('data-alt-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    relang.forEach(function (fn) { fn(l); });
  }

  // ---- kiểm tra giấy tờ đất: đếm mục, đèn đỏ / vàng / xanh ----
  function initGauge() {
    var g = $('.gauge'); if (!g) return;
    var boxes = $$('.chk input[type=checkbox]'), total = +g.getAttribute('data-total'), src = $('#gs');
    function level(n) { return n <= 3 ? 0 : (n < total ? 1 : 2); }
    function render(l) {
      var n = boxes.filter(function (b) { return b.checked; }).length, k = level(n);
      $('.gauge__n b', g).textContent = n;
      $('.gauge__bar i', g).style.width = (n / total * 100) + '%';
      g.setAttribute('data-level', k);
      $('.gauge__s', g).textContent = src.getAttribute('data-s' + k + '-' + l);
      $('.gauge__m', g).textContent = src.getAttribute('data-m' + k + '-' + l);
    }
    boxes.forEach(function (b) { b.addEventListener('change', function () { render(lang()); }); });
    relang.push(render);
    render(lang());
  }

  // ---- form: dùng chung cho hộp và trang liên hệ ----
  function initForm(form) {
    var date = form.elements.ngay, d = new Date();
    date.min = iso(d); d.setDate(d.getDate() + 1); date.value = iso(d);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, msg = $('.formmsg', form), l = lang();
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.name === 'dt' && f.value.replace(/\D/g, '').length < 8);
        f.classList.toggle('is-err', bad); if (bad) ok = false;
      });
      var m = form.elements.mail, badM = !!m.value && !/^\S+@\S+\.\S+$/.test(m.value);
      m.classList.toggle('is-err', badM); if (badM) ok = false;
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var dlg = $('.book');
    $$('form').forEach(initForm);
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        dlg.querySelector('input').focus();
      });
    });
    $('.book__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    initGauge();
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.pc, .areas li, .cw, .pf, .layer');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
