/* Hòa Thuận — main.js: ngôn ngữ, hộp & phiếu đặt lịch, mục lục theo dõi chương, tab gói, hai phép tính (báo trước, trợ cấp), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'hoathuan-lang';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function money(n, l) { return Math.round(n).toLocaleString(l === 'en' ? 'en-US' : 'de-DE') + '₫'; }

  // ---- hai phép tính ----
  function renderCalc() {
    var l = lang(), n = $('#notice-t');
    if (n) {
      var d = +n.value;
      $('#notice-r').textContent = d;
      $('#notice-u').textContent = d === 3 ? (l === 'en' ? ' working days' : ' ngày làm việc') : (l === 'en' ? ' days' : ' ngày');
    }
    var s = $('#sev-s');
    if (s) $('#sev-r').textContent = money(Math.max(0, +s.value || 0) * 0.5 * Math.max(0, +$('#sev-y').value || 0), l);
  }
  function initCalc() {
    $$('#notice select, #sev input').forEach(function (i) { i.addEventListener('input', renderCalc); i.addEventListener('change', renderCalc); });
  }

  // ---- tab: gói theo quy mô ----
  function initTabs() {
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
        var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (n) { e.preventDefault(); show((i + n + keys.length) % keys.length, true); }
      });
    });
  }

  // ---- mục lục: chương đang đọc ----
  function initToc() {
    var links = $$('.toc a[href^="#"]'); if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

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
    renderCalc();
  }

  // ---- form: dùng chung cho hộp và trang liên hệ ----
  function initForm(form) {
    var date = form.elements.ngay, d = new Date();
    date.min = iso(d); d.setDate(d.getDate() + 1); date.value = iso(d);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var good = true, msg = $('.formmsg', form), l = lang();
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.name === 'dt' && f.value.replace(/\D/g, '').length < 8);
        f.classList.toggle('is-err', bad); if (bad) good = false;
      });
      var m = form.elements.mail, badM = !/^\S+@\S+\.\S+$/.test(m.value);
      m.classList.toggle('is-err', badM); if (badM) good = false;
      msg.classList.toggle('is-err', !good);
      msg.textContent = msg.getAttribute(good ? 'data-ok-' + l : 'data-err-' + l);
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
    initTabs(); initCalc(); initToc();
    apply(lang());
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });
    var rv = $$('.ch, .tt, .tm, .fs li, .app tr');
    rv.forEach(function (el) { el.classList.add('rv'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
