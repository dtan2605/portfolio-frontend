/* Vòm Mỹ Khê — main.js: ngôn ngữ, hộp đặt phòng (ưu đãi đặt sớm), menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'vom-lang', PICKUP = 250000;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function rnd(n) { return Math.round(n / 10000) * 10000; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  // ưu đãi đặt sớm theo số ngày từ hôm nay tới ngày nhận phòng
  function early(a) { var lead = Math.round((a - today()) / 864e5); return lead >= 60 ? 15 : lead >= 30 ? 10 : 0; }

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

  var dlg = $('.door'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function estimate() {
    if (!form) return;
    var a = parse(f('in').value), b = parse(f('out').value), opt = f('room').selectedOptions[0], l = lang();
    var nE = $('[data-est-nights]', form), eE = $('[data-est-early]', form), tE = $('[data-est-total]', form);
    if (!a || !b || b <= a) { nE.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày'; eE.textContent = ''; tE.textContent = '—'; return; }
    var n = Math.round((b - a) / 864e5), rooms = +f('rooms').value, off = early(a), per = rnd(+opt.dataset.p * (1 - off / 100));
    var total = per * n * rooms + (f('pickup').checked ? PICKUP : 0);
    nE.textContent = l === 'en' ? n + (n > 1 ? ' nights' : ' night') + ' × ' + rooms + (rooms > 1 ? ' rooms' : ' room') + ' · ' + vnd(per) + ' a night' : n + ' đêm × ' + rooms + ' phòng · ' + vnd(per) + ' mỗi đêm';
    var lead = Math.round((a - today()) / 864e5);
    eE.textContent = off ? (l === 'en' ? 'Early booking: ' + off + '% off' : 'Đặt sớm: giảm ' + off + '%')
      : (l === 'en' ? 'Check in ' + (30 - lead) + ' days later to save 10%' : 'Nhận phòng muộn hơn ' + (30 - lead) + ' ngày để được giảm 10%');
    tE.textContent = vnd(total);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var t0 = today();
    f('in').min = iso(t0); f('out').min = iso(addDays(t0, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(t0, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 3));
    if (o.room) f('room').value = o.room;
    if (o.promo) f('promo').value = o.promo;
    estimate();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) { b.addEventListener('click', function () { openBook({ room: b.dataset.room, promo: b.dataset.promo }); }); });
    var bar = $('[data-bookbar]');
    if (bar) {
      var t1 = addDays(today(), 1);
      bar.elements['in'].value = iso(t1); bar.elements['in'].min = iso(today());
      bar.elements['out'].value = iso(addDays(t1, 3)); bar.elements['out'].min = iso(t1);
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value });
      });
    }
    $('.door__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room', 'rooms', 'pickup'].forEach(function (n) { f(n).addEventListener('change', estimate); });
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
