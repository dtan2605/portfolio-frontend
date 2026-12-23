/* Nhịp Hotel Hà Nội v2 — main.js: ngôn ngữ, header khi cuộn, carousel phòng, ảnh phòng, hộp đặt phòng (demo). Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'nhip-lang', BREAKFAST = 320000;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }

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

  /* ---------- hộp đặt phòng ---------- */
  var dlg = $('.book'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function estimate() {
    if (!form) return;
    var a = parse(f('in').value), b = parse(f('out').value), opt = f('room').selectedOptions[0], rooms = +f('rooms').value || 1;
    var ne = $('[data-est-nights]', form), te = $('[data-est-total]', form), l = lang();
    if (!a || !b || b <= a || !opt) {
      ne.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày nhận và trả phòng';
      te.textContent = '—';
      return;
    }
    var n = 0, sum = 0;
    for (var d = new Date(a); d < b; d = addDays(d, 1)) {
      var weekend = d.getDay() === 5 || d.getDay() === 6; // đêm thứ Sáu, thứ Bảy
      n++;
      sum += +(weekend ? opt.dataset.we : opt.dataset.wd) + (f('breakfast').checked ? BREAKFAST : 0);
    }
    sum *= rooms;
    ne.textContent = l === 'en' ? n + (n > 1 ? ' nights' : ' night') + ' · ' + rooms + (rooms > 1 ? ' rooms' : ' room') : n + ' đêm · ' + rooms + ' phòng';
    te.textContent = vnd(sum);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var today = new Date();
    f('in').min = iso(today); f('out').min = iso(addDays(today, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(today, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 2));
    if (o.room) f('room').value = o.room;
    if (o.rooms) f('rooms').value = o.rooms;
    if (o.promo) f('promo').value = o.promo;
    if (o.purpose) $$('[name=purpose]', form).forEach(function (r) { r.checked = r.value === o.purpose; });
    estimate();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () { openBook({ room: b.dataset.room, promo: b.dataset.promo, purpose: b.dataset.purpose }); });
    });
    var bar = $('[data-bookbar]');
    if (bar) {
      var t1 = addDays(new Date(), 1);
      bar.elements['in'].value = iso(t1); bar.elements['in'].min = iso(new Date());
      bar.elements['out'].value = iso(addDays(t1, 2)); bar.elements['out'].min = iso(t1);
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value, rooms: bar.elements['rooms'].value });
      });
    }
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room', 'rooms', 'breakfast'].forEach(function (n) { f(n).addEventListener('change', estimate); });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      estimate();
    });
    f('invoice').addEventListener('change', function () {
      $$('.invoice-only', form).forEach(function (el) { el.hidden = !f('invoice').checked; });
    });
    $$('[data-step]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        var out = f(b.dataset.for), min = b.dataset.for === 'adults' ? 1 : 0;
        out.value = Math.min(8, Math.max(min, +out.value + +b.dataset.step));
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', form);
      var need = ['in', 'out', 'name', 'phone', 'email'].concat(f('invoice').checked ? ['company', 'tax'] : []);
      ['company', 'tax'].forEach(function (n) { f(n).classList.remove('is-err'); });
      need.forEach(function (n) {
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

    // header trong suốt trên ảnh, đặc khi cuộn hoặc mở menu
    var head = $('.head'), burger = $('.burger'), drawer = $('.drawer');
    function solid() { head.classList.toggle('is-solid', window.scrollY > 60 || !drawer.hidden); }
    window.addEventListener('scroll', solid, { passive: true }); solid();
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); solid(); });

    // carousel phòng
    var track = $('.track');
    $$('[data-slide]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = $('.slide', track);
        track.scrollBy({ left: +b.dataset.slide * (s.offsetWidth + 30), behavior: 'smooth' });
      });
    });

    // ảnh phòng
    $$('.gal').forEach(function (g) {
      var main = $('.gal__main', g);
      $$('.gal__thumbs button', g).forEach(function (b) {
        b.addEventListener('click', function () {
          main.src = b.dataset.src;
          $$('.gal__thumbs button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        });
      });
    });

    // hiện dần khi cuộn
    var rv = $$('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(function (el) { el.classList.add('in'); });
  });
})();
