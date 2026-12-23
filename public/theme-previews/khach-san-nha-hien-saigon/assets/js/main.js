/* Nhà Hiên Saigon — main.js: ngôn ngữ, sổ đăng ký (form đặt phòng demo), ảnh phòng, menu, hiện dần. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var KEY = 'nhahien-lang';
  var BREAKFAST = 250000, WEEKEND = 1.15;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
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

  /* ---------- sổ đăng ký ---------- */
  var dlg = $('.ledger'), form = dlg && $('form', dlg);
  function f(n) { return form.elements[n]; }

  function estimate() {
    if (!form) return;
    var a = parse(f('in').value), b = parse(f('out').value), opt = f('room').selectedOptions[0];
    var nightsEl = $('[data-est-nights]', form), totalEl = $('[data-est-total]', form), l = lang();
    if (!a || !b || b <= a || !opt) {
      nightsEl.textContent = l === 'en' ? 'Choose your dates' : 'Chọn ngày nhận và trả phòng';
      totalEl.textContent = '—';
      return;
    }
    var nights = 0, sum = 0, base = +opt.dataset.price;
    for (var d = new Date(a); d < b; d = addDays(d, 1)) {
      nights++;
      var day = d.getDay(); // thứ Sáu, thứ Bảy +15%
      sum += Math.round(base * (day === 5 || day === 6 ? WEEKEND : 1) / 10000) * 10000;
      if (f('breakfast').checked) sum += BREAKFAST;
    }
    nightsEl.textContent = l === 'en' ? nights + (nights > 1 ? ' nights' : ' night') + ' · estimated total' : nights + ' đêm · tạm tính';
    totalEl.textContent = vnd(sum);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var today = new Date();
    f('in').min = iso(today); f('out').min = iso(addDays(today, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(today, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 2));
    if (o.room) f('room').value = o.room;
    if (o.adults) f('adults').value = o.adults;
    if (o.promo) f('promo').value = o.promo;
    estimate();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () { openBook({ room: b.dataset.room, promo: b.dataset.promo }); });
    });
    var bar = $('[data-bookbar]');
    if (bar) {
      var t1 = addDays(new Date(), 1);
      bar.elements['in'].value = iso(t1); bar.elements['in'].min = iso(new Date());
      bar.elements['out'].value = iso(addDays(t1, 2)); bar.elements['out'].min = iso(t1);
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value, adults: bar.elements['adults'].value });
      });
    }
    $('.ledger__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['in', 'out', 'room', 'breakfast'].forEach(function (n) { f(n).addEventListener('change', estimate); });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      estimate();
    });
    $$('[data-step]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        var out = f(b.dataset.for), min = b.dataset.for === 'adults' ? 1 : 0;
        out.value = Math.min(4, Math.max(min, +out.value + +b.dataset.step));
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

  /* ---------- form hỏi đáp (liên hệ) ---------- */
  function initQuestion() {
    var q = $('.qform'); if (!q) return;
    q.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, l = lang(), msg = $('.formmsg', q);
      $$('input, textarea', q).forEach(function (el) { var bad = !el.value.trim(); el.classList.toggle('is-err', bad); if (bad) ok = false; });
      msg.classList.toggle('is-err', !ok);
      msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBooking(); initQuestion();
    apply(lang());
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });

    var burger = $('.burger'), drawer = $('.drawer');
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); });

    // ảnh phòng: bấm ảnh nhỏ đổi ảnh lớn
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
