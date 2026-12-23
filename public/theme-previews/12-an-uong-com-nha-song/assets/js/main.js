/* Cơm Nhà Sông — lang switch, dialog đặt món, tabs, menu mobile. */
(function () {
  'use strict';

  var LS = 'cnhs-lang';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- language ---------- */
  function applyLang(lang) {
    document.documentElement.lang = lang === 'en' ? 'en' : 'vi';
    $$('[data-vi]').forEach(function (el) {
      el.innerHTML = lang === 'en' ? (el.getAttribute('data-en') || el.getAttribute('data-vi')) : el.getAttribute('data-vi');
    });
    $$('[data-ph-vi]').forEach(function (el) {
      el.placeholder = lang === 'en' ? (el.getAttribute('data-ph-en') || el.getAttribute('data-ph-vi')) : el.getAttribute('data-ph-vi');
    });
    $$('.lang').forEach(function (b) { b.textContent = lang === 'en' ? 'VI' : 'EN'; });
    try { localStorage.setItem(LS, lang); } catch (e) {}
  }

  $$('.lang').forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = 'vi';
      try { cur = localStorage.getItem(LS) || 'vi'; } catch (e) {}
      applyLang(cur === 'en' ? 'vi' : 'en');
    });
  });
  var saved = 'vi';
  try { saved = localStorage.getItem(LS) || 'vi'; } catch (e) {}
  applyLang(saved);

  /* ---------- năm hiện tại ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- dialog đặt món ---------- */
  var sheet = $('dialog.sheet');
  var step1 = $('[data-step1]', sheet);
  var step2 = $('[data-step2]', sheet);
  var backBtn = $('[data-back]', sheet);
  var form = $('form', step2);
  var okMsg = $('[data-ok]', step2);

  function validate(f) {
    var errs = $$('[data-err]', f);
    errs.forEach(function (x) { x.textContent = ''; });
    var bad = false;
    var en = document.documentElement.lang === 'en';
    var msg = {
      ten: en ? 'Please enter your name.' : 'Vui lòng nhập tên.',
      sdt: en ? 'Phone number looks invalid.' : 'Số điện thoại chưa đúng.',
      dia_chi: en ? 'Please enter your address.' : 'Vui lòng nhập địa chỉ.',
      dong_y: en ? 'Please tick to agree.' : 'Vui lòng xác nhận trước khi gửi.'
    };
    var req = [
      ['ten', function (v) { return v.trim().length > 0; }],
      ['sdt', function (v) { return /^[0-9+()\s.]{8,}$/.test(v.trim()); }],
      ['dia_chi', function (v) { return v.trim().length > 0; }]
    ];
    req.forEach(function (pair) {
      var el = f.querySelector('[name="' + pair[0] + '"]');
      if (el) el.classList.toggle('is-err', !pair[1](el.value));
      if (el && !pair[1](el.value)) {
        var slot = $('[data-err="' + pair[0] + '"]', f);
        if (slot) slot.textContent = msg[pair[0]];
        bad = true;
      }
    });
    var agree = f.querySelector('[name="dong_y"]');
    if (agree && !agree.checked) {
      var slotY = $('[data-err="dong_y"]', f);
      if (slotY) slotY.textContent = msg.dong_y;
      bad = true;
    }
    return bad;
  }

  function openSheet(directForm) {
    if (directForm) { step1.hidden = true; step2.hidden = false; } else { step1.hidden = false; step2.hidden = true; }
    if (typeof sheet.showModal === 'function') sheet.showModal(); else sheet.setAttribute('open', '');
  }
  $$('[data-order]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      openSheet(b.getAttribute('data-order') === 'form');
    });
  });
  $$('[data-goto-form]', sheet).forEach(function (b) {
    b.addEventListener('click', function () {
      var pick = $('input[name="loai"]:checked', step1);
      if (pick) {
        var sel = $('select[name="loai_don"]', form);
        if (sel) sel.value = pick.value;
        tinh();
      }
      step1.hidden = true; step2.hidden = false;
    });
  });
  if (backBtn) backBtn.addEventListener('click', function () { step2.hidden = true; step1.hidden = false; });
  $('[data-close]', sheet).addEventListener('click', function () { sheet.close(); });

  /* ---------- tạm tính ---------- */
  var GIA = { hop: 55000, hopdacbiet: 65000, combo: 250000 };
  var PHI = { 'n1419': 10000, 'n5832': 15000 };
  function tinh() {
    var type = $('select[name="loai_don"]', form).value;
    var count = parseInt($('input[name="so_phan"]', form).value, 10) || 1;
    if (type === 'combo') count = 1;
    var zone = $('select[name="khu"]', form).value;
    var sum = (GIA[type] || 0) * (type === 'combo' ? 1 : count) + (PHI[zone] || 0);
    $('[data-tot]', form).textContent = sum.toLocaleString('vi-VN') + '₫';
  }
  form.addEventListener('input', tinh);
  form.addEventListener('change', tinh);
  tinh();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (validate(form)) return;
    okMsg.hidden = false;
    setTimeout(function () {
      okMsg.hidden = true;
      form.reset();
      tinh();
      sheet.close();
      step1.hidden = false; step2.hidden = true;
    }, 1600);
  });

  /* ---------- form ngoài dialog (trang liên hệ) ---------- */
  $$('main form').forEach(function (f) {
    if (f === form || f.closest('dialog')) return;
    var ok = $('[data-ok]', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (validate(f)) return;
      if (ok) {
        ok.hidden = false;
        setTimeout(function () { ok.hidden = true; f.reset(); }, 1600);
      } else {
        f.reset();
      }
    });
  });

  /* ---------- tabs (combo tuần) ---------- */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('.tab', wrap);
    var panes = $$('[data-pane]', wrap);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x, j) {
          x.setAttribute('aria-selected', i === j ? 'true' : 'false');
          panes[j].hidden = i !== j;
        });
      });
    });
  });

  /* ---------- mobile menu ---------- */
  var burger = $('.burger');
  var nav = $('.nav');
  if (burger && nav) {
    var setNav = function (open) { nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); };
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    addEventListener('resize', function () { if (innerWidth > 1100) setNav(false); });
  }
})();
