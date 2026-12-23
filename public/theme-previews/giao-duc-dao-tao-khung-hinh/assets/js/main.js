/* Khung Hình v3 — demo interactions. Nothing is sent. Motion (moderate): reveal on scroll; off under reduced motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var qs = new URLSearchParams(location.search);
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }

  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* Schedule tabs: all / weeknight / weekend */
  $$('[data-sched]').forEach(function (s) {
    var tabs = $$('[role="tab"]', s), items = $$('.cls', s);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
        items.forEach(function (i) { i.hidden = !!t.dataset.slot && i.dataset.slot !== t.dataset.slot; });
      });
    });
  });

  /* Course tabs (open the tab named in the URL hash) */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = $$('[role="tabpanel"]', box);
    var show = function (id, focus) {
      tabs.forEach(function (t) { var on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panels.forEach(function (p) { p.classList.toggle('is-active', p.id === id); });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.getAttribute('aria-controls')); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length].getAttribute('aria-controls'), true);
      });
    });
    var fromHash = function () { var h = location.hash.slice(1); if (panels.some(function (p) { return p.id === h; })) { show(h); box.scrollIntoView(); } };
    show(panels[0].id); fromHash(); addEventListener('hashchange', fromHash);
  });

  /* Lead forms (VN conventions: name + phone required, VN phone format, consent) */
  var vnPhone = function (v) { var d = v.replace(/\D/g, ''); if (d.indexOf('84') === 0) d = '0' + d.slice(2); return /^0\d{9,10}$/.test(d); };
  $$('[data-lead]').forEach(function (f) {
    var p = f.dataset.pfx, el = function (n) { return $('#' + p + '-' + n); };
    var classes = $('[data-classes]', f), picked = $('[data-picked]', f), sug = $('[data-suggest]', f);
    if (qs.get('khoa') && el('khoa') && $('option[value="' + qs.get('khoa') + '"]', el('khoa'))) el('khoa').value = qs.get('khoa');
    if (classes && qs.get('lop')) {
      var map = JSON.parse(classes.textContent), c = map[qs.get('lop')];
      if (c) { f.elements.lop.value = qs.get('lop'); el('khoa').value = c[0]; el('need').value = 'giu-cho'; picked.textContent = 'Lớp bạn chọn: ' + c[1]; picked.hidden = false; }
    }
    if (sug) {
      var suggest = function () {
        var v = ['q1', 'q2', 'q3', 'q4', 'q5'].map(function (k) { var x = f.elements[k].value; return x === '' ? null : +x; });
        if (v.every(function (x) { return x === null; })) { sug.textContent = 'Chọn mức cho từng kỹ năng để xem khoá gợi ý.'; return; }
        if (v[0] === 0) { sug.innerHTML = 'Gợi ý: <b>Lộ trình Editor 26 tuần</b>, bắt đầu từ khoá Dựng phim căn bản.'; return; }
        var list = [];
        if (v[0] === 1) list.push('Dựng phim căn bản đến nâng cao');
        if (v[1] !== null && v[1] < 2) list.push('Motion graphics');
        if (v[2] !== null && v[2] < 2) list.push('Thumbnail & đồ hoạ cho video');
        if ((v[3] !== null && v[3] < 2) || (v[4] !== null && v[4] < 2)) list.push('Âm thanh & chỉnh màu');
        sug.innerHTML = list.length ? 'Gợi ý khoá: <b>' + list.join(', ') + '</b>. Tư vấn viên sẽ xác nhận trong buổi tư vấn.' : 'Nền tảng đã vững — gợi ý <b>Đồ án & portfolio</b>.';
      };
      f.addEventListener('change', suggest); suggest();
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      var mark = function (n, msg) { var x = el(n); if (!x) return; x.setAttribute('aria-invalid', String(!!msg)); $('#' + p + '-e-' + n).textContent = msg || ''; if (msg) bad.push(x); };
      mark('name', el('name').value.trim().length < 2 ? 'Vui lòng nhập họ tên.' : '');
      mark('phone', vnPhone(el('phone').value) ? '' : 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).');
      if (el('email')) mark('email', !el('email').value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el('email').value) ? '' : 'Email chưa đúng định dạng.');
      if (el('link')) mark('link', !el('link').value || /^https?:\/\/\S+\.\S+/.test(el('link').value) ? '' : 'Link cần bắt đầu bằng http:// hoặc https://');
      mark('consent', el('consent').checked ? '' : 'Vui lòng đồng ý với điều khoản xử lý dữ liệu cá nhân.');
      var st = $('[data-status]', f);
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b> Khi vận hành thật, tư vấn viên sẽ gọi lại số ' + el('phone').value.replace(/[<>&"]/g, '') + ' trong giờ làm việc; form cần nối với CRM hoặc Zalo OA.</p>';
      st.hidden = false; st.focus();
    });
  });
})();
