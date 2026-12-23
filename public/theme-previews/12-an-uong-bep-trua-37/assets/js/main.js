/* Bếp Trưa 37 — main.js (tĩnh, không framework, đơn hàng chỉ lưu trong trang) */
(function () {
  'use strict';
  var KEY = 'bt37-lang';
  var DAYS = { vi: ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  var cart = {};

  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    today(); renderCart();
  }

  /* hôm nay + thời gian còn lại tới 10:30 */
  function today() {
    var d = new Date(), l = lang(), el = document.querySelector('[data-today]'), left = document.querySelector('[data-left]');
    if (!el) return;
    el.textContent = (l === 'en' ? 'Today, ' : 'Hôm nay ') + DAYS[l][d.getDay()];
    var mins = 10 * 60 + 30 - (d.getHours() * 60 + d.getMinutes()), weekend = d.getDay() === 0;
    left.textContent = weekend ? (l === 'en' ? 'kitchen closed, orders open for Monday' : 'bếp nghỉ, nhận đặt cho thứ Hai')
      : mins > 0 ? (l === 'en' ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm left to order' : 'còn ' + Math.floor(mins / 60) + 'g ' + (mins % 60) + 'p để chốt đơn')
      : (l === 'en' ? 'past cut-off, call to check' : 'đã qua giờ chốt, gọi để hỏi suất còn');
  }

  function toast(text) {
    var t = document.querySelector('.toast'); if (!t) return;
    t.textContent = text; t.classList.add('is-on');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.classList.remove('is-on'); }, 3000);
  }

  function renderCart() {
    var ids = Object.keys(cart), count = 0, total = 0, list = document.querySelector('.cart__list');
    ids.forEach(function (id) { count += cart[id].qty; total += cart[id].qty * cart[id].price; });
    $$('.cartcount').forEach(function (b) { b.textContent = count; b.classList.toggle('is-on', count > 0); });
    if (!list) return;
    list.innerHTML = ids.map(function (id) {
      var c = cart[id];
      return '<li><span>' + c.name + '</span><span class="qty"><button type="button" data-dec="' + id + '" aria-label="-">−</button><b>' + c.qty +
        '</b><button type="button" data-inc="' + id + '" aria-label="+">+</button></span><b>' + vnd(c.qty * c.price) + '</b></li>';
    }).join('');
    document.querySelector('.cart__empty').hidden = count > 0;
    document.querySelector('.cart__total').textContent = vnd(total);
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(lang());
    setInterval(today, 60000);
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });

    var burger = document.querySelector('.burger'), drawer = document.querySelector('.drawer');
    burger.addEventListener('click', function () {
      var open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open));
    });

    /* tab ngày: mở sẵn thứ của hôm nay (T7, CN → thứ Hai) */
    var tabs = $$('[data-day]');
    function showDay(key) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.day === key)); });
      $$('[data-daypanel]').forEach(function (p) { p.hidden = p.dataset.daypanel !== key; });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { showDay(t.dataset.day); }); });
    var wd = new Date().getDay();
    if (tabs.length) showDay('t' + (wd >= 1 && wd <= 5 ? wd + 1 : 2));

    /* khu vực ở hero → phí và giờ chốt */
    var finder = document.querySelector('select[name="finder-zone"]'), note = document.querySelector('[data-zone-note]');
    var FEES = [null, ['0₫', '10:30'], ['10.000₫', '10:30'], ['15.000₫', '10:15'], ['15.000₫', '10:15'], ['25.000₫', '10:00']];
    if (finder) finder.addEventListener('change', function () {
      var f = FEES[finder.selectedIndex], l = lang();
      if (!f) { note.textContent = l === 'en' ? 'Other areas: please call us.' : 'Khu vực khác: vui lòng gọi hotline.'; return; }
      note.textContent = l === 'en' ? 'Delivery fee ' + f[0] + ' · order by ' + f[1] : 'Phí giao ' + f[0] + ' · chốt đơn trước ' + f[1];
      var z = document.querySelector('.sheet select[name="zone"]'); if (z) z.selectedIndex = finder.selectedIndex;
    });

    /* giỏ món */
    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.add;
        cart[id] = cart[id] || { name: b.dataset.name, price: +b.dataset.price, qty: 0 };
        cart[id].qty++; renderCart();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });
    var sheet = document.querySelector('.sheet');
    sheet.addEventListener('click', function (e) {
      var id = e.target.dataset.inc || e.target.dataset.dec;
      if (id) { cart[id].qty += e.target.dataset.inc ? 1 : -1; if (!cart[id].qty) delete cart[id]; renderCart(); }
      if (e.target === sheet) sheet.close();
    });
    $$('[data-order]').forEach(function (b) {
      b.addEventListener('click', function () { drawer.hidden = true; sheet.showModal(); });
    });
    sheet.querySelector('.sheet__close').addEventListener('click', function () { sheet.close(); });

    /* đến lấy → không bắt buộc địa chỉ */
    $$('.sheet input[name="mode"]').forEach(function (r) {
      r.addEventListener('change', function () { sheet.querySelector('input[name="address"]').required = r.value === 'ship' && r.checked; });
    });

    /* kiểm tra form (demo, không gửi dữ liệu) */
    $$('form.order-form').forEach(function (form) {
      var msg = form.querySelector('.formmsg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select', form).forEach(function (f) {
          var bad = f.required && (f.type === 'checkbox' ? !f.checked : !f.value.trim());
          f.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        form.reset(); toast(msg.textContent);
        if (sheet.contains(form)) { cart = {}; renderCart(); setTimeout(function () { sheet.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
