/* Gian Bếp Việt — demo interactions. Nothing is sent. Motion (moderate): reveal on scroll; off under reduced motion. */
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

  /* Ticket rail filter by ca */
  $$('[data-rail]').forEach(function (r) {
    var chips = $$('.chips button', r); if (!chips.length) return;
    var items = $$('.tk', r), out = $('[data-count]', r), empty = $('[data-empty]', r);
    var apply = function (ca) {
      var n = 0;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.ca === ca)); });
      items.forEach(function (t) { var ok = !ca || t.dataset.ca === ca; t.hidden = !ok; if (ok) n++; });
      out.textContent = n + ' lớp'; empty.hidden = n > 0;
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { apply(c.dataset.ca); }); });
    apply('');
  });

  /* Registration: course → class list; VN phone; consent */
  var vnPhone = function (v) { var d = v.replace(/\D/g, ''); if (d.indexOf('84') === 0) d = '0' + d.slice(2); return /^0\d{9,10}$/.test(d); };
  $$('[data-reg]').forEach(function (f) {
    var p = f.dataset.pfx, el = function (n) { return $('#' + p + '-' + n); };
    var map = JSON.parse($('[data-classes]', f).textContent), k = el('khoa'), lop = el('lop');
    var fill = function (keep) {
      var codes = Object.keys(map).filter(function (c) { return map[c].k === k.value; });
      lop.innerHTML = !k.value ? '<option value="">— Chọn khoá trước —</option>'
        : (codes.length ? '<option value="">— Chọn lớp —</option>' : '<option value="cho-lop-moi">Chưa có lớp — báo tôi khi mở lớp</option>') +
          codes.map(function (c) { return '<option value="' + c + '">' + map[c].t + '</option>'; }).join('');
      if (keep && $('option[value="' + keep + '"]', lop)) lop.value = keep;
    };
    var l0 = qs.get('lop'), k0 = qs.get('khoa');
    if (l0 && map[l0]) k.value = map[l0].k; else if (k0 && $('option[value="' + k0 + '"]', k)) k.value = k0;
    fill(l0);
    k.addEventListener('change', function () { fill(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      var mark = function (n, msg) { var x = el(n); x.setAttribute('aria-invalid', String(!!msg)); $('#' + p + '-e-' + n).textContent = msg || ''; if (msg) bad.push(x); };
      mark('name', el('name').value.trim().length < 2 ? 'Vui lòng nhập họ tên.' : '');
      mark('phone', vnPhone(el('phone').value) ? '' : 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).');
      mark('khoa', k.value ? '' : 'Chọn khoá học.');
      mark('lop', lop.value ? '' : 'Chọn lớp khai giảng.');
      mark('email', !el('email').value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el('email').value) ? '' : 'Email chưa đúng định dạng.');
      mark('consent', el('consent').checked ? '' : 'Vui lòng đồng ý với điều khoản xử lý dữ liệu cá nhân.');
      var st = $('[data-status]', f);
      if (bad.length) { st.hidden = true; bad[0].focus(); return; }
      var cls = map[lop.value] ? lop.value : 'lớp mới';
      st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b> Khi vận hành thật, phòng tuyển sinh sẽ gọi số ' + el('phone').value.replace(/[<>&"]/g, '') + ' để xác nhận giữ chỗ ' + cls + '; form cần nối với CRM hoặc Zalo OA.</p>';
      st.hidden = false; st.focus();
    });
  });
})();
