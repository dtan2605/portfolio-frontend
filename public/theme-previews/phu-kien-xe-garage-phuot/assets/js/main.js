/* Garage Phượt — demo interactions. Nothing is sent. Motion: none (Q09 "tối thiểu"). */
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

  var MODELS = { xsr: 'Yamaha XSR155', pg1: 'Yamaha PG-1', benda: 'Benda', rebel: 'Honda Rebel' };
  var CATS = { 'man-hinh': 'Màn hình & camera', 'baga-thung': 'Baga, thùng, túi hông', 'do-choi': 'Đèn, gương, khung bảo vệ', 'bao-ho': 'Bảo hộ & giá điện thoại' };

  /* Listing filters: model, category, price, stock, search, sort; prefill ?xe= ?loai= ?q= */
  var form = $('[data-filters]');
  if (form) {
    var grid = $('[data-grid]'), items = $$('.pc', grid), order = items.slice(), q = (qs.get('q') || '').trim().toLowerCase();
    if (qs.get('xe') && MODELS[qs.get('xe')]) form.querySelector('input[name="xe"][value="' + qs.get('xe') + '"]').checked = true;
    if (qs.get('loai') && CATS[qs.get('loai')]) form.querySelector('input[name="loai"][value="' + qs.get('loai') + '"]').checked = true;
    if (q) $('#q').value = q;
    var apply = function () {
      var xe = form.querySelector('input[name="xe"]:checked').value;
      var loai = $$('input[name="loai"]:checked', form).map(function (c) { return c.value; });
      var gia = form.elements.gia.value.split('-'), con = form.elements.con.checked, n = 0;
      items.forEach(function (it) {
        var p = +it.dataset.price, ok = (!xe || it.dataset.models.split(' ').indexOf(xe) > -1) && (!loai.length || loai.indexOf(it.dataset.cat) > -1)
          && (gia.length < 2 || (p >= +gia[0] && p < +gia[1])) && (!con || it.dataset.stock === 'con') && (!q || it.dataset.name.indexOf(q) > -1);
        it.hidden = !ok; if (ok) n++;
      });
      $('[data-count]').textContent = n + ' sản phẩm' + (q ? ' cho “' + q + '”' : '');
      $('[data-empty]').hidden = n > 0;
      var t = xe ? 'Phụ kiện ' + MODELS[xe] : (loai.length === 1 ? CATS[loai[0]] : 'Tất cả phụ kiện');
      $('[data-title]').textContent = t;
    };
    var sort = $('[data-sort]');
    sort.addEventListener('change', function () {
      var list = order.slice();
      if (sort.value) list.sort(function (a, b) { return sort.value === 'asc' ? a.dataset.price - b.dataset.price : b.dataset.price - a.dataset.price; });
      list.forEach(function (it) { grid.appendChild(it); });
    });
    form.addEventListener('change', apply);
    form.addEventListener('reset', function () { setTimeout(apply, 0); });
    apply();
  }

  /* Product gallery */
  $$('[data-gallery]').forEach(function (g) {
    var main = $('.gallery__main img', g);
    $$('.gallery__thumbs button', g).forEach(function (b, i, all) {
      b.addEventListener('click', function () { main.src = b.dataset.src; main.alt = b.dataset.alt; all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });
    });
  });

  /* Compatibility checker */
  $$('[data-fit]').forEach(function (f) {
    var sel = $('select', f), out = $('[data-fit-out]', f), models = f.dataset.models.split(' ');
    sel.addEventListener('change', function () {
      var v = sel.value; out.className = 'fit__r';
      if (!v) { out.textContent = ''; return; }
      if (v === 'khac') { out.textContent = 'Nhắn Zalo ảnh xe và đời xe để shop kiểm tra.'; return; }
      var ok = models.indexOf(v) > -1;
      out.textContent = ok ? '✓ Lắp được cho ' + MODELS[v] + '.' : '✗ Chưa có bản cho ' + MODELS[v] + ' — nhắn Zalo để shop tìm món thay thế.';
      out.classList.add(ok ? 'ok' : 'low');
    });
  });

  /* Booking form */
  var book = $('[data-book]');
  if (!book) return;
  var P = JSON.parse($('[data-products]', book).textContent);
  var sp = $('#b-sp'), xe = $('#b-xe'), date = $('#b-date'), est = $('[data-estimate]');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var tm = new Date(); tm.setDate(tm.getDate() + 1);
  date.min = tm.getFullYear() + '-' + pad(tm.getMonth() + 1) + '-' + pad(tm.getDate());
  if (qs.get('sp') && $('option[value="' + qs.get('sp') + '"]', sp)) sp.value = qs.get('sp');
  var fmt = function (n) { return n.toLocaleString('vi-VN') + ' đ'; };
  var estimate = function () {
    var d = P[sp.value];
    if (!d) { est.textContent = sp.value === 'khac' ? 'Thợ báo thời gian và phí khi xem xe.' : 'Chọn món để xem thời gian và phí lắp.'; return; }
    var txt = 'Ước tính: ' + d[0] + ' phút · phí lắp ' + (d[1] ? fmt(d[1]) : 'miễn phí');
    if (xe.value && xe.value !== 'khac' && d[2].indexOf(xe.value) < 0) txt += ' — lưu ý: món này chưa có bản cho ' + MODELS[xe.value] + '.';
    est.textContent = txt;
  };
  sp.addEventListener('change', estimate); xe.addEventListener('change', estimate); estimate();
  var vnPhone = function (v) { var d = v.replace(/\D/g, ''); if (d.indexOf('84') === 0) d = '0' + d.slice(2); return /^0\d{9,10}$/.test(d); };
  book.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    var mark = function (id, msg) { var el = $('#b-' + id); el.setAttribute('aria-invalid', String(!!msg)); $('#be-' + id).textContent = msg || ''; if (msg) bad.push(el); };
    mark('name', $('#b-name').value.trim().length < 2 ? 'Vui lòng nhập họ tên.' : '');
    mark('phone', vnPhone($('#b-phone').value) ? '' : 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).');
    mark('xe', xe.value ? '' : 'Chọn dòng xe.');
    mark('sp', sp.value ? '' : 'Chọn món cần lắp.');
    mark('date', !date.value ? 'Chọn ngày.' : date.value < date.min ? 'Chọn từ ngày mai trở đi.' : '');
    mark('slot', $('#b-slot').value ? '' : 'Chọn giờ.');
    mark('consent', $('#b-consent').checked ? '' : 'Vui lòng đồng ý để shop xác nhận lịch.');
    var st = $('[data-status]');
    if (bad.length) { st.hidden = true; bad[0].focus(); return; }
    st.innerHTML = '<p><b>Bản mẫu — lịch chưa được gửi.</b> Khi vận hành thật, shop gọi số ' + $('#b-phone').value.replace(/[<>&"]/g, '') + ' để xác nhận giờ lắp; form cần nối với Zalo OA hoặc phần mềm bán hàng.</p>';
    st.hidden = false; st.focus();
  });
})();
