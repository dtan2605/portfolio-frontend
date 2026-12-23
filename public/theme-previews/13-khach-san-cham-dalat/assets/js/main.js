/* Chậm Đà Lạt — main.js: ngôn ngữ, ảnh mờ dần, danh sách phòng, thanh kéo số đêm, lịch tuần, drawer đặt phòng (demo). Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'cham-lang';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // bậc giảm theo số đêm: [từ, %]
  var TIERS = [[14, 35], [7, 25], [3, 15], [1, 0]];
  var PERKS = {
    0: [['Bữa sáng, lịch tuần, xông hơi', 'Breakfast, weekly programme, sauna']],
    15: [['Bữa sáng, lịch tuần, xông hơi', 'Breakfast, weekly programme, sauna'], ['Một bữa tối chung bàn', 'One shared dinner']],
    25: [['Mọi thứ ở bậc trước', 'Everything in the step before'], ['Giặt ủi miễn phí', 'Free laundry'], ['Trả phòng 15:00', '15:00 check-out'], ['−20% liệu trình', '20% off treatments']],
    35: [['Mọi thứ ở bậc trước', 'Everything in the step before'], ['Đón sân bay Liên Khương', 'Liên Khương airport pick-up'], ['Dọn phòng 2 lần/tuần (tuỳ chọn)', 'Housekeeping twice a week (optional)'], ['Ưu tiên Studio Ở Dài', 'Priority for the Long-stay Studio']]
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function rnd(n) { return Math.round(n / 10000) * 10000; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function off(n) { for (var i = 0; i < TIERS.length; i++) if (n >= TIERS[i][0]) return TIERS[i][1]; return 0; }
  function tierName(n, l) {
    var o = off(n);
    if (l === 'en') return o ? 'Long-stay step · ' + o + '% off' : 'Standard rate';
    return o ? 'Bậc ở dài · giảm ' + o + '%' : 'Giá thường';
  }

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
    calc(); tally();
  }

  /* ---------- thanh kéo số đêm ---------- */
  var cN = $('[data-calc-nights]'), cR = $('[data-calc-room]');
  function calc() {
    if (!cN) return;
    var n = +cN.value, p = +cR.selectedOptions[0].dataset.p, o = off(n), l = lang(), per = rnd(p * (1 - o / 100));
    $('[data-calc-n]').textContent = n;
    $('[data-calc-tier]').textContent = tierName(n, l);
    $('[data-calc-per]').textContent = vnd(per);
    $('[data-calc-total]').textContent = (l === 'en' ? 'Total ' : 'Tổng ') + vnd(per * n) + (o ? (l === 'en' ? ' · you save ' : ' · tiết kiệm ') + vnd((p - per) * n) : '');
    $('[data-calc-perks]').innerHTML = PERKS[o].map(function (x) { return '<li>' + x[l === 'en' ? 1 : 0] + '</li>'; }).join('');
  }

  /* ---------- drawer đặt phòng ---------- */
  var dlg = $('.sheet'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function tally() {
    if (!form) return;
    var a = parse(f('in').value), b = parse(f('out').value), opt = f('room').selectedOptions[0], l = lang();
    var nE = $('[data-t-nights]', form), tE = $('[data-t-tier]', form), oE = $('[data-t-off]', form), sE = $('[data-t-total]', form);
    if (!a || !b || b <= a) { nE.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày'; tE.textContent = ''; oE.textContent = ''; sE.textContent = '—'; return; }
    var n = Math.round((b - a) / 864e5), p = +opt.dataset.p, o = off(n), per = rnd(p * (1 - o / 100));
    nE.textContent = n + (l === 'en' ? (n > 1 ? ' nights' : ' night') : ' đêm');
    tE.textContent = tierName(n, l);
    oE.textContent = o ? (l === 'en' ? 'You save ' : 'Tiết kiệm ') + vnd((p - per) * n) + (l === 'en' ? ' · ' + vnd(per) + ' a night' : ' · ' + vnd(per) + ' mỗi đêm') : (l === 'en' ? 'Stay 3 nights or more for 15% off' : 'Ở từ 3 đêm để được giảm 15%');
    sE.textContent = vnd(per * n);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var t0 = new Date();
    f('in').min = iso(t0); f('out').min = iso(addDays(t0, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(t0, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 3));
    if (o.room) f('room').value = o.room;
    tally();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', function () { openBook({ room: b.dataset.room }); }); });
    var cb = $('[data-calc-book]');
    if (cb) cb.addEventListener('click', function () {
      var t1 = addDays(new Date(), 1);
      openBook({ in: iso(t1), out: iso(addDays(t1, +cN.value)), room: cR.value });
    });
    $('.sheet__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room'].forEach(function (n) { f(n).addEventListener('change', tally); });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      tally();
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
    if (cN) { cN.addEventListener('input', calc); cR.addEventListener('change', calc); }
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () { var n = lang() === 'en' ? 'vi' : 'en'; try { localStorage.setItem(LANG, n); } catch (e) {} apply(n); });
    });
    var burger = $('.burger'), nav = $('.drawer-nav');
    burger.addEventListener('click', function () { var o = nav.hidden; nav.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });

    // ảnh đầu trang chuyển mờ chậm
    var fade = $$('.fade img'), fi = 0, no = $('[data-fade-no]');
    if (fade.length > 1 && !reduce) setInterval(function () {
      fade[fi].classList.remove('is-on'); fi = (fi + 1) % fade.length; fade[fi].classList.add('is-on');
      if (no) no.textContent = '0' + (fi + 1);
    }, 4500);

    // danh sách phòng: rê chuột / focus đổi ảnh
    $$('[data-show]').forEach(function (a) {
      function show() {
        $$('[data-show]').forEach(function (x) { x.classList.toggle('is-on', x === a); });
        $$('[data-pic]').forEach(function (p) { p.classList.toggle('is-on', p.dataset.pic === a.dataset.show); });
      }
      a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
    });

    // lịch tuần
    $$('[data-day]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-day]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-dpanel]').forEach(function (p) { p.hidden = p.dataset.dpanel !== b.dataset.day; });
      });
    });

    // hiện dần rất chậm
    var rv = $$('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
