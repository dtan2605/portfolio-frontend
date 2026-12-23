/* Cửa Sông Phú Quốc — main.js: ngôn ngữ, header khi cuộn, dải "hôm nay", thanh đặt phòng nổi, tab hải trình, hộp đặt phòng (demo). Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var LANG = 'cuasong-lang', CRUISE = 1360000;
  // giờ hoàng hôn Phú Quốc theo tháng (xấp xỉ, giờ VN)
  var SUNSET = ['18:05', '18:15', '18:15', '18:15', '18:20', '18:25', '18:28', '18:20', '18:05', '17:50', '17:42', '17:50'];
  var CRUISE_NAME = { 'hoang-hon': ['Du thuyền hoàng hôn', 'Sunset cruise'], 'cau-muc': ['Câu mực đêm', 'Night squid fishing'], 'an-thoi': ['Quần đảo An Thới', 'An Thới islands'], 'rieng': ['Du thuyền riêng', 'Private charter'] };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(LANG) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return Math.round(n).toLocaleString(lang() === 'en' ? 'en-US' : 'vi-VN') + '₫'; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function parse(v) { var p = (v || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : null; }
  function dry(m) { return m >= 10 || m <= 3; } // tháng 11–4 (getMonth 10, 11, 0–3)
  function vnNow() { var n = new Date(); return new Date(n.getTime() + (n.getTimezoneOffset() + 420) * 60000); }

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
    today(); estimate();
  }

  /* ---------- hôm nay ở cửa sông ---------- */
  function today() {
    var n = vnNow(), l = lang(), m = n.getMonth();
    $$('[data-sunset]').forEach(function (el) { el.textContent = SUNSET[m]; });
    $$('[data-season]').forEach(function (el) { el.textContent = dry(m) ? (l === 'en' ? 'Dry' : 'Khô') : (l === 'en' ? 'Green' : 'Mưa'); });
    var past = n.getHours() * 60 + n.getMinutes() > 16 * 60 + 30;
    $$('[data-next]').forEach(function (el) { el.textContent = past ? (l === 'en' ? 'Tomorrow 16:30' : 'Mai 16:30') : '16:30'; });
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
    var n = 0, hi = 0, sum = 0;
    for (var d = new Date(a); d < b; d = addDays(d, 1)) {
      n++; if (dry(d.getMonth())) hi++;
      sum += +(dry(d.getMonth()) ? opt.dataset.hi : opt.dataset.lo);
    }
    sum = sum * rooms + (f('cruise').checked ? CRUISE : 0);
    ne.textContent = l === 'en'
      ? n + (n > 1 ? ' nights' : ' night') + (hi ? ' (' + hi + ' dry season)' : ' (green season)') + ' × ' + rooms + (rooms > 1 ? ' rooms' : ' room')
      : n + ' đêm' + (hi ? ' (' + hi + ' mùa khô)' : ' (mùa mưa)') + ' × ' + rooms + ' phòng';
    te.textContent = vnd(sum);
  }

  function openBook(o) {
    if (!dlg) return;
    o = o || {};
    var t0 = new Date();
    f('in').min = iso(t0); f('out').min = iso(addDays(t0, 1));
    if (o.in) f('in').value = o.in; else if (!f('in').value) f('in').value = iso(addDays(t0, 1));
    if (o.out) f('out').value = o.out; else if (!f('out').value) f('out').value = iso(addDays(parse(f('in').value), 3));
    if (o.room) f('room').value = o.room;
    if (o.cruise) {
      if (o.cruise === 'hoang-hon') f('cruise').checked = true;
      else { var nm = CRUISE_NAME[o.cruise][lang() === 'en' ? 1 : 0]; if (f('note').value.indexOf(nm) < 0) f('note').value = (f('note').value ? f('note').value + '; ' : '') + nm; }
    }
    estimate();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    f('in').focus();
  }

  function initBooking() {
    if (!form) return;
    $$('[data-book]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); openBook({ room: b.dataset.room, cruise: b.dataset.cruise }); });
    });
    var bar = $('[data-bookbar]');
    if (bar) {
      var t1 = addDays(new Date(), 1);
      bar.elements['in'].value = iso(t1); bar.elements['in'].min = iso(new Date());
      bar.elements['out'].value = iso(addDays(t1, 3)); bar.elements['out'].min = iso(t1);
      bar.addEventListener('submit', function (e) {
        e.preventDefault();
        openBook({ in: bar.elements['in'].value, out: bar.elements['out'].value, room: bar.elements['room'].value });
      });
    }
    $('.book__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    ['out', 'room', 'rooms', 'cruise'].forEach(function (n) { f(n).addEventListener('change', estimate); });
    f('in').addEventListener('change', function () {
      var a = parse(f('in').value), b = parse(f('out').value);
      if (a) { f('out').min = iso(addDays(a, 1)); if (!b || b <= a) f('out').value = iso(addDays(a, 1)); }
      estimate();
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

    // header trong suốt trên ảnh; thanh đặt phòng nổi hiện sau ảnh đầu trang, ẩn khi tới cuối trang
    var head = $('.head'), burger = $('.burger'), drawer = $('.drawer'), dock = $('.dock'), pic = $('.mast__pic'), sun = $('.sunset');
    function onScroll() {
      var y = window.scrollY;
      head.classList.toggle('is-solid', y > 60 || !drawer.hidden);
      if (dock && pic) {
        var past = y > pic.offsetHeight - 120, end = sun && sun.getBoundingClientRect().top < window.innerHeight;
        dock.classList.toggle('is-on', past && !end && !(dlg && dlg.open));
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    burger.addEventListener('click', function () { var o = drawer.hidden; drawer.hidden = !o; burger.setAttribute('aria-expanded', String(o)); onScroll(); });

    // tab hải trình
    $$('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        $$('.voy__panels [data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.tab; });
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

  // dải phòng: giữ một dải mở (mặc định dải đầu); đổi khi rê chuột / focus, không co lại khi chuột rơi vào khe giữa các dải
  (function () {
    var strips = Array.prototype.slice.call(document.querySelectorAll('.strip'));
    if (!strips.length) return;
    function on(s) { strips.forEach(function (x) { x.classList.toggle('is-on', x === s); }); }
    on(strips[0]);
    strips.forEach(function (s) {
      s.addEventListener('mouseenter', function () { on(s); });
      s.addEventListener('focusin', function () { on(s); });
      s.addEventListener('click', function () { on(s); });
    });
  })();
})();
