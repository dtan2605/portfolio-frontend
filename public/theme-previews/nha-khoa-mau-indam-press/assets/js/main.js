/* Nha Khoa In Đậm — main.js (tĩnh, không framework) */
(function () {
  'use strict';

  /* ---------- Ngôn ngữ VI/EN ---------- */
  var LANG_KEY = 'indam-lang';

  function applyLang(lang) {
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'vi');
    document.body.classList.toggle('is-en', lang === 'en');
    var nodes = document.querySelectorAll('[data-vi]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var v = el.getAttribute(lang === 'en' ? 'data-en' : 'data-vi');
      if (v !== null) { el.innerHTML = v; }
    }
    document.querySelectorAll('[data-ph-vi]').forEach(function (el) {
      el.placeholder = el.getAttribute(lang === 'en' ? 'data-ph-en' : 'data-ph-vi');
    });
    document.querySelectorAll('.lang__btn').forEach(function (b) {
      b.textContent = lang === 'en' ? 'VI' : 'EN';
      b.setAttribute('aria-label', lang === 'en' ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh');
    });
  }

  function currentLang() { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi'; }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(currentLang());

    /* năm bản quyền */
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    /* ---------- Toggle ngôn ngữ ---------- */
    document.querySelectorAll('.lang__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = currentLang() === 'en' ? 'vi' : 'en';
        localStorage.setItem(LANG_KEY, next);
        applyLang(next);
      });
    });

    /* ---------- Drawer ---------- */
    var drawer = document.querySelector('.drawer');
    var scrim = document.querySelector('.scrim');
    var burger = document.querySelector('.burger');
    if (drawer && scrim && burger) {
      function openDrawer() {
        drawer.classList.add('is-open');
        scrim.classList.add('is-on');
        burger.setAttribute('aria-expanded', 'true');
        drawer.querySelector('.drawer__close').focus();
      }
      function closeDrawer() {
        drawer.classList.remove('is-open');
        scrim.classList.remove('is-on');
        burger.setAttribute('aria-expanded', 'false');
      }
      burger.addEventListener('click', openDrawer);
      scrim.addEventListener('click', closeDrawer);
      drawer.querySelector('.drawer__close').addEventListener('click', closeDrawer);
      drawer.querySelectorAll('nav a').forEach(function (a) {
        a.addEventListener('click', closeDrawer);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeDrawer();
      });
    }

    /* ---------- Marquee: nhân đôi nội dung cho vòng lặp liền mạch ---------- */
    document.querySelectorAll('.marquee__in').forEach(function (track) {
      var html = track.innerHTML;
      track.innerHTML = html + html;
    });

    /* ---------- Rail active ---------- */
    var railLinks = document.querySelectorAll('.rail__links a[href^="#"]');
    if (railLinks.length && 'IntersectionObserver' in window) {
      var secs = [];
      railLinks.forEach(function (a) {
        var t = document.querySelector(a.getAttribute('href'));
        if (t) secs.push({ a: a, t: t });
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            secs.forEach(function (s) { s.a.classList.remove('is-active'); });
            var hit = secs.filter(function (s) { return s.t === en.target; })[0];
            if (hit) hit.a.classList.add('is-active');
          }
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      secs.forEach(function (s) { io.observe(s.t); });
    }

    /* ---------- Tabs nhóm dịch vụ ---------- */
    var tabs = document.querySelectorAll('.grouptabs button');
    var panels = document.querySelectorAll('.price__group');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        tab.setAttribute('aria-selected', 'true');
        var key = tab.dataset.group;
        panels.forEach(function (p) {
          p.hidden = p.dataset.group !== key;
        });
      });
    });

    /* ---------- Form đặt lịch (không backend) ---------- */
    document.querySelectorAll('form.book-form').forEach(function (form) {
      var msg = form.querySelector('.formmsg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        form.querySelectorAll('[required]').forEach(function (f) {
          var bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
          f.classList.toggle('is-err', bad);
          if (bad) ok = false;
        });
        if (!ok) { if (msg) { msg.textContent = msg.getAttribute('data-err') || 'Vui lòng điền đủ thông tin bắt buộc.'; msg.classList.add('is-on'); } return; }
        if (msg) {
          msg.textContent = msg.getAttribute('data-ok') || 'Đã ghi nhận yêu cầu. Bộ phận lịch hẹn sẽ gọi lại để xác nhận trong giờ làm việc.';
          msg.classList.add('is-on');
        }
        form.reset();
        toast(currentLang() === 'en'
          ? 'Request received. Our scheduler will call you back to confirm.'
          : 'Đã ghi nhận yêu cầu. Bộ phận lịch hẹn sẽ gọi lại để xác nhận trong giờ làm việc.');
      });
    });

    /* ---------- Toast ---------- */
    var toastEl = document.querySelector('.toast');
    var toastTimer = null;
    function toast(text) {
      if (!toastEl) return;
      toastEl.textContent = text;
      toastEl.classList.add('is-on');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
    }
  });
})();
