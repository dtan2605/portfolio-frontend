/* Đồng Cỏ Steiner Waldorf — main.js: ngôn ngữ, tab màu của ngày, hộp đăng ký tham quan, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'dongco-lang';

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

  // ---- tab màu của ngày: mặc định mở ngày hôm nay ----
  function initWeek() {
    var box = $('[data-week]'); if (!box) return;
    var tabs = $$('[role=tab]', box);
    function show(i, focus) {
      tabs.forEach(function (b, k) {
        var on = k === i;
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        $('#' + b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (n) { e.preventDefault(); show((i + n + tabs.length) % tabs.length, true); }
      });
    });
    show((new Date().getDay() + 6) % 7);
  }

  // ---- hộp đăng ký ----
  var dlg = $('.book'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }
  function openBook(e) {
    var d = new Date(); d.setDate(d.getDate() + 2);
    f('date').min = iso(new Date());
    if (!f('date').value) f('date').value = iso(d);
    var c = e.currentTarget.getAttribute('data-campus');
    if (c) f('campus').value = c;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('campus').focus();
  }
  function initBook() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', openBook); });
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', form);
      ['date', 'year', 'name', 'phone'].forEach(function (n) {
        var bad = !f(n).value.trim() || !f(n).checkValidity();
        f(n).classList.toggle('is-err', bad); if (bad) ok = false;
      });
      var em = f('email'), badEm = !!em.value && !/^\S+@\S+\.\S+$/.test(em.value);
      em.classList.toggle('is-err', badEm); if (badEm) ok = false;
      if (!f('consent').checked) ok = false;
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBook();
    initWeek();
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.sh, .age, .seasons, .camp__row, .prog, .season, .matrix, .rh__list');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
