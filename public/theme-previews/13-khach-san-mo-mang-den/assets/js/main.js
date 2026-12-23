/* Mơ Măng Đen — hành vi (bản mẫu demo) */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- ngôn ngữ ---------- */
  var KEY = 'mo-lang';
  var lang = 'vi';
  try { lang = localStorage.getItem(KEY) || 'vi'; } catch (e) {}

  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'vi';
    d.documentElement.lang = lang;
    $$('img[data-alt-vi]').forEach(function (img) {
      img.alt = (lang === 'vi' ? img.getAttribute('data-alt-vi') : img.getAttribute('data-alt-en')) || '';
    });
    $$('[data-vi]').forEach(function (el) {
      var v = el.getAttribute(lang === 'vi' ? 'data-vi' : 'data-en');
      if (v == null) { return; }
      el.textContent = v;
    });
    $$('.langbtn').forEach(function (b) { b.textContent = lang === 'vi' ? 'EN' : 'VI'; });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    recalc();
  }

  $$('.langbtn').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(lang === 'vi' ? 'en' : 'vi'); });
  });

  /* ---------- nav mờ/đặc ---------- */
  var muc = $('.muc');
  if (muc) {
    if (muc.classList.contains('thong')) {
      document.documentElement.style.setProperty('--nav-lift', '-' + muc.offsetHeight + 'px');
      var chuyen = function () {
        if (window.scrollY > 40) { muc.classList.add('chem'); muc.classList.remove('thong'); }
        else { muc.classList.remove('chem'); muc.classList.add('thong'); }
      };
      window.addEventListener('scroll', chuyen, { passive: true });
      chuyen();
    } else {
      muc.classList.add('chem');
      muc.classList.remove('thong');
    }
  }

  /* ---------- drawer menu ---------- */
  var drawer = $('.drawer');
  var burger = $('.burger');
  var moDrawer = function (mo) {
    if (!drawer) { return; }
    if (mo) { drawer.hidden = false; requestAnimationFrame(function () { drawer.dataset.mo = '1'; }); }
    else {
      drawer.dataset.mo = '0';
      window.setTimeout(function () { drawer.hidden = true; }, 380);
    }
    if (burger) { burger.setAttribute('aria-expanded', mo ? 'true' : 'false'); }
  };
  if (burger) { burger.addEventListener('click', function () { moDrawer(true); }); }
  $$('.drawer .dong').forEach(function (b) { b.addEventListener('click', function () { moDrawer(false); }); });
  d.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && drawer && !drawer.hidden) { moDrawer(false); }
  });

  /* ---------- dialog đặt phòng ---------- */
  var dialog = $('.datphong');
  var form = $('#form-dat');
  var den = $('#f-den'), di = $('#f-di');
  var iso = function (g) { return new Date(g - g.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  var homnay = iso(new Date());
  var datMac = function () {
    var cam = new Date(); cam.setDate(cam.getDate() + 2);
    den.value = homnay;
    di.value = iso(cam);
    den.min = homnay;
  };
  var moDialog = function (ev) {
    if (ev) { ev.preventDefault(); }
    if (!dialog) { return; }
    datMac();
    recalc();
    dialog.showModal();
  };
  $$('[data-open="datphong"]').forEach(function (b) { b.addEventListener('click', moDialog); });
  if (dialog) {
    $('.dong-dialog', dialog).addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (ev) {
      var r = dialog.getBoundingClientRect();
      var ok = ev.clientX < 0 || ev.clientY < 0;
      if (!ok && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)) { dialog.close(); }
    });
  }

  /* ---------- giá ---------- */
  var GIA = {
    'leu-suong': ['Lều Sương', 1250000],
    'leu-tre': ['Lều Tre', 1450000],
    'nha-thong': ['Nhà Thông', 1950000],
    'nha-san': ['Nhà Sàn', 2450000],
    'choi-may': ['Chòi Mây', 2900000]
  };
  var LUROI = 180000;
  var SANBAY = 600000;
  var money = function (n) { return (lang === 'vi' ? n.toLocaleString('vi-VN') : n.toLocaleString('en-US')) + '₫'; };
  var soDem = function (a, b) {
    var n = Math.round((new Date(b) - new Date(a)) / 864e5);
    return isFinite(n) && n > 0 ? n : 0;
  };

  window.recalc = function () {
    if (!form) { return; }
    var e = $;
    var leu = e('#f-leu').value;
    var tenL = (GIA[leu] || ['—', 0])[0];
    var base = (GIA[leu] || [0, 0])[1];
    var n = soDem(den.value, di.value);
    var roTuroi = e('#f-luroi').checked;
    var roSb = e('#f-sanbay').checked;
    var lo = parseInt(e('#f-lon').value, 10) || 0;
    var tLeu = e('#t-leu'), tKhoan = e('#t-khoan'), tLuroi = e('#t-luroi'),
      tSb = e('#t-sanbay'), tGia = e('#t-gia');
    var hienHai = function (el, txt) { el.style.display = ''; el.textContent = txt; };
    var an = function (el) { el.style.display = 'none'; el.textContent = '—'; };

    if (!base || !n || new Date(den.value) < new Date(homnay)) {
      an(tLeu); an(tKhoan); an(tLuroi); an(tSb);
      tGia.textContent = money(0);
      tGia.classList.remove('do');
      return;
    }

    var tong = 0, wk = 0, thuong = 0;
    for (var i = 0; i < n; i++) {
      var g = new Date(den.value); g.setDate(g.getDate() + i);
      var wd = g.getDay();
      if (wd === 5 || wd === 6) { tong += Math.round(base * 1.15); wk++; }
      else { tong += base; thuong += base; }
    }
    // gói ≥3 đêm: −10% chỉ trên phần đêm thường (không áp cho đêm T6/T7)
    var giam = n >= 3 ? Math.round(thuong * 0.10) : 0;

    hienHai(tLeu, tenL + ' · ' + n + (lang === 'vi' ? ' đêm · T6/T7 +15% x ' + wk + ' đêm' : ' nights · +15% x ' + wk) + ' → ' + money(tong));
    if (giam) {
      hienHai(tKhoan, (lang === 'vi' ? 'Gói 3 đêm trở lên −10% phần đêm thường' : '3+ nights −10% on weeknights') + ': −' + money(giam));
    } else { an(tKhoan); }

    var cnt = 0;
    if (roTuroi) {
      // ô Trẻ em là trẻ dưới 7 tuổi → miễn bữa tối, chỉ tính người lớn
      cnt = lo;
      var luong = cnt * n * LUROI;
      hienHai(tLuroi, (lang === 'vi' ? 'Bếp lửa x ' + cnt + ' người x ' + n + ' đêm' : 'Campfire x ' + cnt + ' x ' + n) + ' → ' + money(luong));
      tong += luong;
    } else { an(tLuroi); }
    if (roSb) {
      hienHai(tSb, (lang === 'vi' ? 'Đón sân bay Pleiku (1 chiều)' : 'Pleiku pickup (1 leg)') + ' → ' + money(SANBAY));
      tong += SANBAY;
    } else { an(tSb); }

    if (giam) { tong -= giam; }
    tGia.textContent = money(tong);
    tGia.classList.toggle('do', !!giam);
  };

  ['#f-den', '#f-di', '#f-leu', '#f-lon', '#f-tre'].forEach(function (s) {
    var el = $(s);
    if (el) { el.addEventListener('change', recalc); }
  });
  ['#f-luroi', '#f-sanbay'].forEach(function (s) {
    var el = $(s);
    if (el) { el.addEventListener('change', recalc); }
  });

  var msg = $('#f-msg');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ten = $('#f-ten'), dt = $('#f-dt'), mail = $('#f-mail');
      var lu = true;
      [ten, dt].forEach(function (f) {
        if (!f.value.trim()) { f.classList.add('bad'); lu = false; } else { f.classList.remove('bad'); }
      });
      if (mail.value && !/.+@.+\..+/.test(mail.value)) { mail.classList.add('bad'); lu = false; } else { mail.classList.remove('bad'); }
      recalc();
      var giaTong = $('#t-gia').textContent;
      if (!lu) {
        msg.className = 'msg error';
        msg.textContent = lang === 'vi'
          ? 'Điền họ tên và điện thoại để gửi nhé.'
          : 'Add your name and phone to send.';
        if (ten.classList.contains('bad')) { ten.focus(); }
        return;
      }
      msg.className = 'msg ok';
      msg.textContent = lang === 'vi'
        ? 'Đã ghi nhận (bản mẫu) — ' + giaTong + '. Quầy sẽ gọi xác nhận, không trừ tiền.'
        : 'Noted (demo) — ' + giaTong + '. We’ll call to confirm; no charge.';
    });
  }

  /* ---------- form gửi nhanh (trang liên hệ) ---------- */
  var fl = $('#form-lien');
  if (fl) {
    var gMsg = $('#g-msg');
    fl.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var gTen = $('#g-ten'), gDt = $('#g-dt'), gMail = $('#g-mail');
      var ok = true;
      [gTen, gDt].forEach(function (f) {
        if (!f.value.trim()) { f.classList.add('bad'); ok = false; } else { f.classList.remove('bad'); }
      });
      if (gMail.value && !/.+@.+\..+/.test(gMail.value)) { gMail.classList.add('bad'); ok = false; } else { gMail.classList.remove('bad'); }
      if (!ok) {
        gMsg.className = 'msg error';
        gMsg.textContent = lang === 'vi'
          ? 'Điền họ tên và điện thoại để gửi nhé.'
          : 'Add your name and phone to send.';
        return;
      }
      gMsg.className = 'msg ok';
      gMsg.textContent = lang === 'vi'
        ? 'Đã ghi nhận (bản mẫu) — quầy trả lời trong 2 giờ ban ngày.'
        : 'Noted (demo) — the counter replies within 2 daytime hours.';
    });
  }

  applyLang(lang);
})();
