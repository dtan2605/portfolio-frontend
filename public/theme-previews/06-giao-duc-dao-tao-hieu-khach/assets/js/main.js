/* Hiếu Khách — demo interactions. Nothing is sent. Motion (moderate): reveal on scroll; off under reduced motion. */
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

  /* Khai giảng board: filter by ca */
  $$('[data-board]').forEach(function (b) {
    var chips = $$('.chips button', b); if (!chips.length) return;
    var rows = $$('.board__l li', b), out = $('[data-count]', b), empty = $('[data-empty]', b);
    var apply = function (ca) {
      var n = 0;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.ca === ca)); });
      rows.forEach(function (r) { var ok = !ca || r.dataset.ca === ca; r.hidden = !ok; if (ok) n++; });
      out.textContent = n + ' lớp'; empty.hidden = n > 0;
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.dataset.ca); }); });
    apply('');
  });

  /* Lead forms */
  var vnPhone = function (v) { var d = v.replace(/\D/g, ''); if (d.indexOf('84') === 0) d = '0' + d.slice(2); return /^0\d{9,10}$/.test(d); };
  $$('[data-lead]').forEach(function (f) {
    var p = f.dataset.pfx, el = function (n) { return $('#' + p + '-' + n); };
    if (qs.get('khoa') && $('option[value="' + qs.get('khoa') + '"]', el('khoa'))) el('khoa').value = qs.get('khoa');
    var map = JSON.parse($('[data-classes]', f).textContent), c = map[qs.get('lop')];
    if (c) { f.elements.lop.value = qs.get('lop'); el('khoa').value = c[0]; var pk = $('[data-picked]', f); pk.textContent = 'Lớp bạn chọn: ' + c[1]; pk.hidden = false; }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      var mark = function (n, msg) { var x = el(n); x.setAttribute('aria-invalid', String(!!msg)); $('#' + p + '-e-' + n).textContent = msg || ''; if (msg) bad.push(x); };
      mark('name', el('name').value.trim().length < 2 ? 'Vui lòng nhập họ tên.' : '');
      mark('phone', vnPhone(el('phone').value) ? '' : 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).');
      mark('email', !el('email').value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el('email').value) ? '' : 'Email chưa đúng định dạng.');
      mark('consent', el('consent').checked ? '' : 'Vui lòng đồng ý với điều khoản xử lý dữ liệu cá nhân.');
      var st = $('[data-status]', f);
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b> Khi vận hành thật, tư vấn viên sẽ gọi lại số ' + el('phone').value.replace(/[<>&"]/g, '') + ' trong giờ làm việc; form cần nối với CRM hoặc Zalo OA.</p>';
      st.hidden = false; st.focus();
    });
  });
})();
