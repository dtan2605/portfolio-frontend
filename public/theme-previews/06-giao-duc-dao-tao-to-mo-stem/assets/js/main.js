/* Tò Mò STEM — demo interactions. Nothing is sent. Motion: none (Q09 "Tối thiểu"). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var mt = $('.menu-toggle'), nav = $('#site-nav');
  if (mt) {
    mt.addEventListener('click', function () { var o = mt.getAttribute('aria-expanded') !== 'true'; mt.setAttribute('aria-expanded', String(o)); nav.classList.toggle('is-open', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { mt.click(); mt.focus(); } });
  }
  var params = new URLSearchParams(location.search);
  var phoneOk = function (v) { return v.replace(/\D/g, '').length >= 9; };

  /* Quick trial form (home hero) */
  var quick = $('[data-quick]');
  if (quick) quick.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = $('#qk-name'), p = $('#qk-phone'), bad = [];
    var mark = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; if (msg) bad.push(el); };
    mark(n, '#qe-name', n.value.trim().length < 2 ? 'Nhập tên phụ huynh.' : '');
    mark(p, '#qe-phone', phoneOk(p.value) ? '' : 'Số điện thoại cần ít nhất 9 chữ số.');
    var st = $('[data-quick-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    st.innerHTML = '<p><b>Bản mẫu — chưa gửi đi.</b> Khi vận hành thật, trung tâm sẽ gọi lại số ' + p.value.trim() + ' để xếp buổi học thử.</p>';
    st.hidden = false; st.focus();
  });

  /* Schedule filters: track, slot, child's age */
  var filt = $('[data-filters]');
  if (filt) {
    var rows = $$('[data-rows] tr');
    var m0 = params.get('mang'); if (m0 && $('option[value="' + m0 + '"]', filt.elements.mang)) filt.elements.mang.value = m0;
    var apply = function () {
      var m = filt.elements.mang.value, g = filt.elements.gio.value, a = parseInt(filt.elements.tuoi.value, 10), n = 0;
      rows.forEach(function (r) {
        var ok = (!m || r.dataset.track === m) && (!g || r.dataset.slot === g) && (!a || (a >= +r.dataset.min && a <= +r.dataset.max));
        r.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' lớp phù hợp';
      $('[data-empty]').hidden = n > 0;
    };
    filt.addEventListener('change', apply); filt.addEventListener('submit', function (e) { e.preventDefault(); }); apply();
  }

  /* Trial form with course suggestion by grade (lớp n ≈ n + 5 tuổi) */
  var form = $('[data-trial]');
  if (!form) return;
  var COURSES = [
    ['Scratch Junior', 6, 7, 'lap-trinh'], ['Scratch', 8, 10, 'lap-trinh'], ['Python cơ bản', 11, 14, 'lap-trinh'], ['Python & thuật toán', 15, 17, 'lap-trinh'],
    ['Robot lắp ghép', 6, 8, 'robotics'], ['Robot cảm biến', 9, 11, 'robotics'], ['Robot thi đấu', 12, 15, 'robotics'],
    ['IoT nhà thông minh', 11, 14, 'ai-iot'], ['Vi điều khiển & cảm biến', 12, 15, 'ai-iot'], ['AI cơ bản', 15, 17, 'ai-iot'], ['Dự án KHKT', 15, 17, 'ai-iot']
  ];
  var grade = $('#t-grade'), mang = $('#t-mang'), lop = $('#t-lop'), sug = $('[data-suggest]');
  var m1 = params.get('mang'); if (m1 && $('option[value="' + m1 + '"]', mang)) mang.value = m1;
  var l1 = params.get('lop'); if (l1 && $('option[value="' + l1 + '"]', lop)) lop.value = l1;
  var suggest = function () {
    var g = parseInt(grade.value, 10);
    if (!g) { sug.textContent = 'Chọn lớp của con để xem khoá gợi ý.'; return; }
    var age = g + 5, list = COURSES.filter(function (c) { return age >= c[1] && age <= c[2] && (!mang.value || c[3] === mang.value); });
    sug.innerHTML = list.length ? 'Con khoảng <b>' + age + ' tuổi</b> — khoá gợi ý: <b>' + list.map(function (c) { return c[0]; }).join(', ') + '</b>. Giáo viên sẽ xác nhận sau buổi học thử.'
      : 'Chưa có khoá trong mảng này cho ' + age + ' tuổi — chọn “Chưa biết”, trung tâm sẽ tư vấn.';
  };
  grade.addEventListener('change', suggest); mang.addEventListener('change', suggest); suggest();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [], pa = $('#t-parent'), ph = $('#t-phone');
    var mark = function (el, id, msg) { el.setAttribute('aria-invalid', String(!!msg)); $(id).textContent = msg || ''; if (msg) bad.push(el); };
    mark(pa, '#e-parent', pa.value.trim().length < 2 ? 'Nhập tên phụ huynh.' : '');
    mark(ph, '#e-phone', phoneOk(ph.value) ? '' : 'Số điện thoại cần ít nhất 9 chữ số.');
    mark(grade, '#e-grade', grade.value ? '' : 'Chọn lớp con đang học để xếp đúng trình độ.');
    var st = $('[data-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    st.innerHTML = '<p><b>Bản mẫu — đăng ký chưa được gửi đi.</b></p><p>' + sug.textContent + ' Khi vận hành thật, form cần nối với Zalo OA hoặc phần mềm quản lý học viên, kèm đồng ý xử lý dữ liệu cá nhân của trẻ em.</p>';
    st.hidden = false; st.focus();
  });
})();
