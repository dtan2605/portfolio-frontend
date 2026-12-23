/* Nhà Lim — main.js: ngôn ngữ, hộp đặt phòng (nhận sớm / trả muộn / Tết), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'nhalim-lang';
  // Tết Nguyên đán (mẫu): 26/1 Âm lịch → mùng 6 tháng Giêng, năm 2027 ≈ 1/2 – 11/2
  var TET = [[2027, 1, 1], [2027, 1, 11]];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function rnd(n) { return Math.round(n / 10000) * 10000; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function isTet(d) { var a = new Date(TET[0][0], TET[0][1], TET[0][2]), b = new Date(TET[1][0], TET[1][1], TET[1][2]); return d >= a && d <= b; }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    estimate();
  }

  var dlg = $('.box'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function estimate() {
    if (!form) return;
    var a = parse(f('in').value), b = parse(f('out').value), p = +f('room').selectedOptions[0].dataset.p, l = lang();
    var nE = $('[data-est-nights]', form), xE = $('[data-est-extra]', form), tE = $('[data-est-total]', form);
    if (!a || !b || b <= a) { nE.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày'; xE.textContent = ''; tE.textContent = '—'; return; }
    var n = 0, sum = 0, tet = 0, extras = [];
    for (var d = new Date(a); d < b; d = addDays(d, 1)) { n++; if (isTet(d)) { tet++; sum += rnd(p * 1.25); } else sum += p; }
    if (f('early').checked) { sum += p / 2; extras.push(l === 'en' ? 'early check-in' : 'nhận sớm'); }
    if (f('late').checked) { sum += p / 2; extras.push(l === 'en' ? 'late check-out' : 'trả muộn'); }
    if (tet) extras.push(l === 'en' ? tet + ' Tết night' + (tet > 1 ? 's' : '') + ' +25%' : tet + ' đêm Tết +25%');
    nE.textContent = l === 'en' ? n + (n > 1 ? ' nights' : ' night') + ' · ' + vnd(p) + ' a night' : n + ' đêm · ' + vnd(p) + ' mỗi đêm';
    xE.textContent = extras.length ? (l === 'en' ? 'Includes ' : 'Gồm ') + extras.join(', ') : '';
    tE.textContent = vnd(sum);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var t0 = new Date();
    f('in').min = iso(t0); f('out').min = iso(addDays(t0, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(t0, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 2));
    if (o.room) f('room').value = o.room;
    estimate();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', function () { openBook({ room: b.dataset.room }); }); });
    var bar = $('[data-bookbar]');
    if (bar) {
      var t1 = addDays(new Date(), 1);
      bar.elements['in'].value = iso(t1); bar.elements['in'].min = iso(new Date());
      bar.elements['out'].value = iso(addDays(t1, 2)); bar.elements['out'].min = iso(t1);
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value });
      });
    }
    $('.box__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room', 'early', 'late'].forEach(function (n) { f(n).addEventListener('change', estimate); });
    f('by').addEventListener('change', function () { if (f('by').selectedIndex === 1 && !f('early').checked) { f('early').checked = true; estimate(); } });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      estimate();
    });
    $$('[data-step]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        var out = f(b.dataset.for), min = b.dataset.for === 'adults' ? 1 : 0;
        out.value = Math.min(6, Math.max(min, +out.value + +b.dataset.step));
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', form);
      ['in', 'out', 'name', 'phone', 'email'].forEach(function (n) {
        var bad = !f(n).value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(f(n).value));
        f(n).classList.toggle('is-err', bad); if (bad) ok = false;
      });
      var a = parse(f('in').value), b = parse(f('out').value);
      if (!a || !b || b <= a) { f('out').classList.add('is-err'); ok = false; }
      if (!f('consent').checked) ok = false;
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  function initForms() {
    $$('.qform').forEach(function (q) {
      q.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang(), msg = $('.formmsg', q);
        $$('input, textarea', q).forEach(function (el) { var bad = !el.value.trim(); el.classList.toggle('is-err', bad); if (bad) ok = false; });
        msg.classList.toggle('is-err', !ok);
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBooking(); initForms();
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });

    var rv = $$('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
