/* Bếp Khuya — main.js (tĩnh, đơn hàng chỉ lưu trong trang) */
(function () {
  'use strict';
  var KEY = 'bk-lang';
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
    status(); renderCart();
  }

  /* quán mở 17:30–02:00 */
  function status() {
    var l = lang(), now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
    var open = mins >= 1050 || mins < 120;
    $$('.dot').forEach(function (d) { d.classList.toggle('is-off', !open); });
    $$('[data-status]').forEach(function (el) {
      el.textContent = open
        ? (l === 'en' ? 'Open now · until 02:00' : 'Đang mở · đến 02:00')
        : (l === 'en' ? 'Closed · opens 17:30' : 'Đã đóng · mở 17:30');
    });
    var top = document.querySelector('[data-top-status]');
    if (top) top.textContent = open
      ? (l === 'en' ? 'Kitchen on till 02:00' : 'Bếp còn lửa đến 02:00')
      : (l === 'en' ? 'Opens 17:30' : 'Mở lúc 17:30');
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
    setInterval(status, 30000);
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    $$('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });

    /* header trong suốt trên ảnh nền, đặc màu khi lăn */
    var head = document.querySelector('.head--over');
    if (head) {
      var onScroll = function () { head.classList.toggle('is-solid', window.scrollY > 40); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }

    /* drawer mobile */
    var burger = document.querySelector('.burger'), drawer = document.querySelector('.drawer');
    burger.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.classList.contains('drawer__close') || e.target.tagName === 'A') {
        drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer.classList.remove('is-open'); });

    /* tab nhóm món */
    var tabs = $$('[data-cat]');
    function showCat(key) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.cat === key)); });
      $$('[data-catpanel]').forEach(function (p) { p.hidden = p.dataset.catpanel !== key; });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { showCat(t.dataset.cat); }); });
    if (tabs.length) showCat(tabs[0].dataset.cat);

    /* khu vực → phí + giờ chốt (bản đêm) */
    var finder = document.querySelector('select[name="finder-zone"]'), note = document.querySelector('[data-zone-note]');
    var FEES = [null, ['Miễn phí', '00:30'], ['10.000₫', '00:15'], ['15.000₫', '23:30'], ['15.000₫', '23:30'], ['30.000₫', '22:30']];
    if (finder) finder.addEventListener('change', function () {
      var f = FEES[finder.selectedIndex], l = lang();
      if (!finder.selectedIndex) { note.textContent = ''; return; }
      if (!f) { note.textContent = l === 'en' ? 'Other areas: call the hotline to check.' : 'Khu khác: gọi hotline để hỏi.'; return; }
      note.textContent = l === 'en' ? 'Delivery ' + f[0] + ' · order by ' + f[1] : 'Phí giao ' + f[0] + ' · chốt đơn trước ' + f[1];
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
      b.addEventListener('click', function () {
        drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
        sheet.showModal();
      });
    });
    sheet.querySelector('.sheet__close').addEventListener('click', function () { sheet.close(); });

    /* đến lấy → không bắt buộc địa chỉ */
    $$('.sheet input[name="mode"]').forEach(function (r) {
      r.addEventListener('change', function () { sheet.querySelector('input[name="address"]').required = r.value === 'ship' && r.checked; });
    });

    /* kiểm tra form (demo, không gửi dữ liệu) */
    $$('form.order-form, form.contact-form').forEach(function (form) {
      var msg = form.querySelector('.formmsg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select, textarea', form).forEach(function (f) {
          var bad = f.required && (f.type === 'checkbox' ? !f.checked : !f.value.trim());
          f.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        form.reset(); toast(msg.textContent);
        if (form.closest('.sheet')) { cart = {}; renderCart(); setTimeout(function () { sheet.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
