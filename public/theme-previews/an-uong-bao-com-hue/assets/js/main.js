/* Nhà O — main.js: ngôn ngữ, ngày ra số, phiếu đặt món, form. Tĩnh, không gửi dữ liệu. */
(function () {
  'use strict';
  var KEY = 'nhao-lang', cart = {};
  var DAYS = { vi: ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }
  function vnd(n) { return n.toLocaleString('vi-VN') + '₫'; }
  function toast(t) {
    var el = $('.toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 3000);
  }

  function today() {
    var el = $('[data-today]'); if (!el) return;
    var d = new Date(), l = lang();
    el.textContent = l === 'en' ? DAYS.en[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear()
      : DAYS.vi[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    lunar(d, l);
  }

  // Ngày âm lịch qua lịch Trung Hoa của Intl (cùng lịch âm VN trừ vài ngày lệch múi giờ hiếm gặp)
  function lunar(d, l) {
    var el = $('[data-lunar]'); if (!el) return;
    try {
      var p = {}, y = d.getFullYear(), stem = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'],
        branch = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
      new Intl.DateTimeFormat('en-u-ca-chinese', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })
        .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      y = +(p.relatedYear || y);
      var day = parseInt(p.day, 10), mon = parseInt(p.month, 10), can = stem[y % 10] + ' ' + branch[y % 12];
      el.textContent = l === 'en' ? 'Lunar ' + day + '/' + mon + ', year of ' + can
        : 'Nhằm ngày ' + (day <= 10 ? 'mùng ' : '') + day + ' tháng ' + mon + ' năm ' + can;
    } catch (e) { el.hidden = true; }
  }

  function render() {
    var ids = Object.keys(cart), n = 0, sum = 0, list = $('.coupon__list');
    ids.forEach(function (id) { n += cart[id].qty; sum += cart[id].qty * cart[id].price; });
    $$('.cartcount').forEach(function (b) { b.textContent = n; });
    list.innerHTML = ids.map(function (id) {
      var c = cart[id];
      return '<li><span>' + c.name + '</span><span class="qty"><button type="button" data-dec="' + id + '" aria-label="−">−</button><b>' + c.qty +
        '</b><button type="button" data-inc="' + id + '" aria-label="+">+</button></span><b>' + vnd(c.qty * c.price) + '</b></li>';
    }).join('');
    $('.coupon__empty').hidden = n > 0;
    $('.coupon__total').textContent = vnd(sum);
  }

  function apply(l) {
    document.documentElement.lang = l;
    $$('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    $$('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    $$('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
    today(); render();
  }

  document.addEventListener('DOMContentLoaded', function () {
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

    var dlg = $('.coupon'), form = $('form', dlg);
    $$('[data-order]').forEach(function (b) { b.addEventListener('click', function () { drawer.hidden = true; dlg.showModal(); }); });
    $('.coupon__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) { dlg.close(); return; }
      var id = e.target.dataset.inc || e.target.dataset.dec;
      if (id) { cart[id].qty += e.target.dataset.inc ? 1 : -1; if (!cart[id].qty) delete cart[id]; render(); }
    });
    $$('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.add;
        cart[id] = cart[id] || { name: b.dataset.name, price: +b.dataset.price, qty: 0 };
        cart[id].qty++; render();
        toast((lang() === 'en' ? 'Added: ' : 'Đã thêm: ') + b.dataset.name);
      });
    });
    function setMode(m) { var row = $('.ship-only', form); row.hidden = m !== 'ship'; $('input', row).required = m === 'ship'; }
    $$('input[name="mode"]', form).forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });

    $$('form.o-form').forEach(function (f) {
      var msg = $('.formmsg', f);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        $$('input, select', f).forEach(function (x) {
          var bad = x.required && !x.closest('[hidden]') && (x.type === 'checkbox' ? !x.checked : !x.value.trim());
          x.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok);
        if (!ok) return;
        f.reset(); toast(msg.textContent);
        if (f === form) { cart = {}; render(); setMode('ship'); setTimeout(function () { dlg.close(); msg.textContent = ''; }, 1500); }
      });
    });
  });
})();
