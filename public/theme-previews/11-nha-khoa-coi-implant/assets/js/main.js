/* Nha Khoa Cội — main.js (tĩnh, không framework) */
(function () {
  'use strict';
  var KEY = 'coi-lang';
  function lang() { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) { return 'vi'; } }

  function apply(l) {
    document.documentElement.lang = l;
    document.querySelectorAll('[data-vi]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    document.querySelectorAll('[data-ph-vi]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + l); });
    document.querySelectorAll('.lang').forEach(function (b) {
      b.textContent = l === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
    });
  }

  function toast(text) {
    var t = document.querySelector('.toast'); if (!t) return;
    t.textContent = text; t.classList.add('is-on');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.classList.remove('is-on'); }, 3500);
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(lang());
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    document.querySelectorAll('.lang').forEach(function (b) {
      b.addEventListener('click', function () {
        var next = lang() === 'en' ? 'vi' : 'en';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        apply(next);
      });
    });

    /* menu mobile */
    var burger = document.querySelector('.burger'), drawer = document.querySelector('.drawer');
    if (burger && drawer) burger.addEventListener('click', function () {
      var open = drawer.hidden; drawer.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
    });

    /* form đặt lịch trong <dialog> */
    var modal = document.querySelector('.modal');
    document.querySelectorAll('[data-book]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (drawer) drawer.hidden = true;
        modal.showModal(); modal.querySelector('input[name="name"]').focus();
      });
    });
    modal.querySelector('.modal__close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });

    /* tab chọn tình trạng răng */
    document.querySelectorAll('[data-tabs]').forEach(function (list) {
      var box = list.parentElement;
      list.querySelectorAll('[data-tab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          list.querySelectorAll('[data-tab]').forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
          box.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== tab.dataset.tab; });
        });
      });
    });

    /* kiểm tra form (demo, không gửi dữ liệu) */
    document.querySelectorAll('form.book-form').forEach(function (form) {
      var msg = form.querySelector('.formmsg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, l = lang();
        form.querySelectorAll('[required]').forEach(function (f) {
          var bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
          f.classList.toggle('is-err', bad); if (bad) ok = false;
        });
        msg.textContent = msg.getAttribute(ok ? 'data-ok-' + l : 'data-err-' + l);
        msg.classList.toggle('is-err', !ok); msg.hidden = false;
        if (!ok) return;
        form.reset(); toast(msg.textContent);
        if (modal.open && modal.contains(form)) setTimeout(function () { modal.close(); msg.hidden = true; }, 1600);
      });
    });
  });
})();
