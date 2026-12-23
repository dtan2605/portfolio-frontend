/* Sân Xanh — main.js: ngôn ngữ, lịch tuần (tô ngày hôm nay), hộp & form đăng ký tham quan, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'sanxanh-lang';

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
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  // ---- bốn phím lớp nốt ----
  function initKeys() {
    var box = $('[data-keys]'); if (!box) return;
    var keys = $$('[role=tab]', box);
    function show(i, focus) {
      keys.forEach(function (k, j) {
        var on = i === j;
        k.setAttribute('aria-selected', String(on)); k.tabIndex = on ? 0 : -1;
        $('#' + k.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) keys[i].focus();
    }
    keys.forEach(function (k, i) {
      k.addEventListener('click', function () { show(i); });
      k.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (n) { e.preventDefault(); show((i + n + keys.length) % keys.length, true); }
      });
    });
  }

  // ---- form: dùng chung cho hộp đăng ký và form trang liên hệ ----
  function initForm(form) {
    var date = form.elements.ngay, d = new Date();
    date.min = iso(d); d.setDate(d.getDate() + 2); date.value = iso(d);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, msg = $('.formmsg', form), l = lang();
      ['ten', 'dt', 'be', 'ngay'].forEach(function (n) {
        var f = form.elements[n], bad = !f.value.trim() || (n === 'dt' && f.value.replace(/\D/g, '').length < 8);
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
    initKeys();
    // lịch tuần: tô hàng của ngày hôm nay (chủ nhật không tô)
    var today = ['', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()];
    if (today) $$('.fix tr[data-day="' + today + '"]').forEach(function (r) { r.classList.add('is-today'); });
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.sh, .pl, .lane, .lvl, .packs li, .ms, .beats');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
