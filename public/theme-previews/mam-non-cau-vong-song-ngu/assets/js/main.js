/* #07 cau-vong-song-ngu — lang VI/EN + dialog tham quan + drawer + toggle cơ sở */
(function () {
  'use strict';
  var LANG_KEY = 'cauvong-lang';
  var root = document.documentElement;

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) || 'vi'; } catch (e) { return 'vi'; }
  }
  function setLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    apply(lang);
  }

  function setText(el, lang) {
    var v = el.getAttribute('data-' + lang);
    if (v !== null) { el.textContent = v; }
    if (el.hasAttribute('data-alt-vi') || el.hasAttribute('data-alt-en')) {
      var a = el.getAttribute('data-alt-' + lang);
      if (a !== null) { el.setAttribute('alt', a); }
    }
    if (el.hasAttribute('data-ph-vi') || el.hasAttribute('data-ph-en')) {
      var p = el.getAttribute('data-ph-' + lang);
      if (p !== null) { el.setAttribute('placeholder', p); }
    }
  }

  function apply(lang) {
    root.setAttribute('lang', lang === 'en' ? 'en' : 'vi');
    var nodes = document.querySelectorAll('[data-vi],[data-en],[data-alt-vi],[data-alt-en],[data-ph-vi],[data-ph-en]');
    var i;
    for (i = 0; i < nodes.length; i++) { setText(nodes[i], lang); }
    var btns = [document.getElementById('langbtn'), document.getElementById('langbtn2')];
    for (i = 0; i < btns.length; i++) {
      if (btns[i]) { btns[i].textContent = lang === 'vi' ? 'EN' : 'VI'; }
    }
  }

  function initLang() {
    var btns = [document.getElementById('langbtn'), document.getElementById('langbtn2')];
    btns.forEach(function (b) {
      if (!b) { return; }
      b.addEventListener('click', function () {
        setLang(getLang() === 'vi' ? 'en' : 'vi');
      });
    });
    apply(getLang());
  }

  /* ---------- dialog tham quan ---------- */
  var dialog = document.getElementById('dialog-dk');

  function openDialog(campus) {
    if (!dialog) { return; }
    if (campus) {
      var sel = dialog.querySelector('select[name="coso"]');
      if (sel) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value === campus) { sel.selectedIndex = i; break; }
        }
      }
    }
    if (typeof dialog.showModal === 'function') { dialog.showModal(); }
  }

  function closeDialog() {
    if (dialog && dialog.open) { dialog.close(); }
  }

  function initDialog() {
    if (!dialog) { return; }
    var dong = document.getElementById('dk-dong');
    if (dong) { dong.addEventListener('click', closeDialog); }
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close(); }
    });
    var ngay = dialog.querySelector('input[name="ngay"]');
    if (ngay) {
      var d = new Date();
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      ngay.min = iso;
    }
    var form = dialog.querySelector('form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = form.querySelector('.f-msg');
        var ten = form.querySelector('input[name="ten"]');
        var dt = form.querySelector('input[name="dt"]');
        var be = form.querySelector('input[name="be"]');
        var ok = true;
        [ten, dt, be].forEach(function (el) {
          if (!el || !el.value.trim()) { ok = false; }
        });
        if (dt && ok && !/^[0-9+\s().-]{8,}$/.test(dt.value.trim())) { ok = false; }
        if (!msg) { return; }
        var lang = getLang();
        if (!ok) {
          msg.className = 'f-msg bad';
          msg.textContent = lang === 'vi'
            ? 'Vui lòng điền tên phụ huynh, điện thoại và tên bé — số điện thoại chỉ gồm chữ số.'
            : 'Please fill in parent name, phone and child name — phone digits only.';
          return;
        }
        msg.className = 'f-msg ok';
        msg.textContent = lang === 'vi'
          ? 'Cảm ơn ba mẹ! Đây là bản demo — trường sẽ gọi xác nhận trong ngày làm việc. (Không gửi dữ liệu thật.)'
          : 'Thank you! This is a demo — the school would call back on the next working day. (No real data is sent.)';
        form.reset();
      });
    }
  }

  function initOpen() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open="dk"]');
      if (!t) { return; }
      e.preventDefault();
      closeDrawer();
      var lien = document.getElementById('form-lien');
      if (lien) {
        lien.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var ten = lien.querySelector('input[name="ten"]');
        if (ten) { setTimeout(function () { ten.focus(); }, 350); }
        return;
      }
      openDialog(t.getAttribute('data-campus') || '');
    });
  }

  /* ---------- drawer ---------- */
  var drawer = document.getElementById('drawer');

  function closeDrawer() {
    if (drawer && !drawer.hidden) {
      drawer.hidden = true;
      var b = document.getElementById('burger');
      if (b) { b.setAttribute('aria-expanded', 'false'); }
    }
  }

  function initDrawer() {
    if (!drawer) { return; }
    var burger = document.getElementById('burger');
    var dong = document.getElementById('dong-drawer');
    if (burger) {
      burger.addEventListener('click', function () {
        drawer.hidden = !drawer.hidden;
        burger.setAttribute('aria-expanded', drawer.hidden ? 'false' : 'true');
      });
    }
    if (dong) { dong.addEventListener('click', closeDrawer); }
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) { closeDrawer(); }
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
  }

  /* ---------- toggle học phí 2 cơ sở ---------- */
  function initFees() {
    var tabs = document.querySelectorAll('.coso-tab');
    if (!tabs.length) { return; }
    var cells = document.querySelectorAll('[data-bt],[data-bt-sub]');
    var dxBt = document.querySelector('.dx-bt');
    var dxNb = document.querySelector('.dx-nb');
    function chon(key) {
      tabs.forEach(function (t) {
        var active = t.getAttribute('data-coso') === key;
        t.classList.toggle('active', active);
        t.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      cells.forEach(function (c) {
        var v = c.getAttribute(key === 'nhabe' ? 'data-nb' : 'data-bt');
        if (v === null) { v = c.getAttribute(key === 'nhabe' ? 'data-nb-sub' : 'data-bt-sub'); }
        if (v !== null) { c.textContent = v; }
      });
      if (dxBt && dxNb) {
        dxBt.hidden = key === 'nhabe';
        dxNb.hidden = key !== 'nhabe';
      }
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { chon(t.getAttribute('data-coso')); });
    });
  }

  /* ---------- form inline (trang liên hệ) ---------- */
  function initLien() {
    var form = document.getElementById('form-lien');
    if (!form) { return; }
    var ngay = form.querySelector('input[name="ngay"]');
    if (ngay) {
      var d = new Date();
      ngay.min = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.getElementById('f-msg');
      var ten = form.querySelector('input[name="ten"]');
      var dt = form.querySelector('input[name="dt"]');
      var be = form.querySelector('input[name="be"]');
      var ok = true;
      [ten, dt, be].forEach(function (el) {
        if (!el || !el.value.trim()) { ok = false; }
      });
      if (dt && ok && !/^[0-9+\s().-]{8,}$/.test(dt.value.trim())) { ok = false; }
      if (!msg) { return; }
      var lang = getLang();
      if (!ok) {
        msg.className = 'f-msg bad';
        msg.textContent = lang === 'vi'
          ? 'Vui lòng điền tên phụ huynh, điện thoại và tên bé — số điện thoại chỉ gồm chữ số.'
          : 'Please fill in parent name, phone and child name — phone digits only.';
        return;
      }
      msg.className = 'f-msg ok';
      msg.textContent = lang === 'vi'
        ? 'Cảm ơn ba mẹ! Đây là bản demo — trường sẽ gọi xác nhận trong ngày làm việc. (Không gửi dữ liệu thật.)'
        : 'Thank you! This is a demo — the school would call back on the next working day. (No real data is sent.)';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLang();
    initDialog();
    initOpen();
    initDrawer();
    initFees();
    initLien();
  });
})();
