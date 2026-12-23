/* Lam Hải Grand Nha Trang — main.js: ngôn ngữ, hộp đặt phòng (cuối tuần / hè / Tết / giường phụ / Club Lounge / trăng mật / đưa đón), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'lamhai-lang';
  var WEEKEND = 1.15, SUMMER = 1.25; // đêm T6/T7; hè 1/6 – 31/8 (giá hè áp cả tuần)
  var TET = [[2027, 1, 4], [2027, 1, 12], 1.5]; // Tết Đinh Mùi (mẫu): 4/2 – 12/2/2027
  var BED = 800000, CLUB = 1200000, HONEY = 1500000, CAR = 750000;
  var CLUB_FREE = ['suite', 'presidential'], CAR_FREE = ['presidential'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function rnd(n) { return Math.round(n / 10000) * 10000; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function isSummer(d) { return d.getMonth() >= 5 && d.getMonth() <= 7; }
  function isTet(d) { return d >= new Date(TET[0][0], TET[0][1], TET[0][2]) && d <= new Date(TET[1][0], TET[1][1], TET[1][2]); }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    estimate();
  }

  var dlg = $('.book'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function estimate() {
    if (!form) return;
    var l = lang(), a = parse(f('in').value), b = parse(f('out').value), opt = f('room').selectedOptions[0];
    var p = +opt.dataset.p, cap = +opt.dataset.g;
    var nE = $('[data-est-nights]', form), xE = $('[data-est-extra]', form), wE = $('[data-est-warn]', form), tE = $('[data-est-total]', form);
    var adults = +f('adults').value, bed = f('bed').checked, car = +f('car').value, club = f('club').checked, honey = f('honey').checked, id = f('room').value;
    wE.textContent = adults > cap
      ? (l === 'en' ? 'This room sleeps ' + cap + ' — choose a larger room or two rooms.' : 'Phòng này tối đa ' + cap + ' khách — chọn phòng lớn hơn hoặc đặt 2 phòng.') : '';
    if (!a || !b || b <= a) { nE.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày'; xE.textContent = ''; tE.textContent = '—'; return; }
    var n = 0, room = 0, wk = 0, tet = 0, hot = 0;
    for (var d = new Date(a); d < b; d = addDays(d, 1)) {
      n++;
      if (isTet(d)) { tet++; room += rnd(p * TET[2]); }
      else if (isSummer(d)) { hot++; room += rnd(p * SUMMER); }
      else if (d.getDay() === 5 || d.getDay() === 6) { wk++; room += rnd(p * WEEKEND); }
      else room += p;
    }
    var sum = room, extras = [];
    if (wk) extras.push(l === 'en' ? wk + ' Fri/Sat night' + (wk > 1 ? 's' : '') + ' +15%' : wk + ' đêm T6/T7 +15%');
    if (hot) extras.push(l === 'en' ? hot + ' summer night' + (hot > 1 ? 's' : '') + ' +25%' : hot + ' đêm hè +25%');
    if (tet) extras.push(l === 'en' ? tet + ' Tết night' + (tet > 1 ? 's' : '') + ' +50%' : tet + ' đêm Tết +50%');
    if (bed) { sum += BED * n; extras.push((l === 'en' ? 'extra bed ' : 'giường phụ ') + vnd(BED * n)); }
    if (club) {
      if (CLUB_FREE.indexOf(id) > -1) extras.push(l === 'en' ? 'Club Lounge included with this suite' : 'Club Lounge đã gồm trong suite');
      else { sum += CLUB * n; extras.push('Club Lounge ' + vnd(CLUB * n)); }
    }
    if (honey) { sum += HONEY; extras.push((l === 'en' ? 'honeymoon set-up ' : 'trang trí trăng mật ') + vnd(HONEY)); }
    if (car) {
      if (CAR_FREE.indexOf(id) > -1) extras.push(l === 'en' ? 'airport transfers included' : 'đưa đón sân bay đã gồm');
      else { sum += CAR * car; extras.push((l === 'en' ? 'airport transfer ' : 'đưa đón sân bay ') + vnd(CAR * car)); }
    }
    nE.textContent = l === 'en' ? n + (n > 1 ? ' nights' : ' night') + ' · room ' + vnd(room) : n + ' đêm · tiền phòng ' + vnd(room);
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
      bar.elements['out'].value = iso(addDays(t1, 2)); bar.elements['out'].min = iso(addDays(t1, 1));
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value });
      });
    }
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room', 'adults', 'kids', 'bed', 'car', 'club', 'honey'].forEach(function (n) { f(n).addEventListener('change', estimate); });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      estimate();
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
