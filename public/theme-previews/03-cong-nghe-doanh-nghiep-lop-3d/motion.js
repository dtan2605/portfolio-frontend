// LỚP — motion (GSAP 3.13 + ScrollTrigger, native scrolling).
// Choreography learned from john-moore-template.webflow.io (Q20: visual + motion only; measured IX2 states):
// load — title y80 → 0 + fade, captions x32 → 0, hero image scale 1.1 → 1; scroll-linked marquee rows in alternating
// directions; centre image scale .45 → 1 over a 200vh sticky section; items rise 3rem; sticky numbered index with active pill.
// 3D-print twist: headings and the centre image are "printed" bottom-up in stepped layers, with a molten nozzle line.
// Without .js-motion (reduced motion) or if the CDN fails, the page is complete and static.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  /* ---------------- Basic UI (always) ---------------- */
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Đóng' : 'Menu';
    menu.classList.toggle('is-open', open);
    if (open) requestAnimationFrame(() => menu.querySelector('a').focus());
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

  // Scrollspy: the index pill of the section in view is filled (reference: active "01 About")
  const spyLinks = [...document.querySelectorAll('.index a[href^="#"]')];
  if (spyLinks.length) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      spyLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${en.target.id}`));
    }), { rootMargin: '-45% 0px -50% 0px' });
    new Set(spyLinks.map((a) => a.getAttribute('href'))).forEach((h) => { const s = document.querySelector(h); if (s) io.observe(s); });
  }

  const form = document.getElementById('quote-form');
  if (form) {
    const MAX = 50 * 1024 * 1024;
    const rules = {
      name: (el) => el.value.trim().length >= 2 || 'Vui lòng nhập họ tên.',
      phone: (el) => /^(\+?84|0)\d{9,10}$/.test(el.value.replace(/[\s.]/g, '')) || 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).',
      file: (el) => {
        const f = el.files[0];
        if (!f) return true;
        if (!/\.(stl|step|stp|obj|3mf)$/i.test(f.name)) return 'Chỉ nhận file STL, STEP, OBJ hoặc 3MF.';
        return f.size <= MAX || 'File lớn hơn 50 MB — hãy gửi qua link chia sẻ trong ghi chú.';
      },
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      for (const [id, check] of Object.entries(rules)) {
        const input = form.elements[id];
        const res = check(input);
        input.setAttribute('aria-invalid', String(res !== true));
        document.getElementById(`${id}-error`).textContent = res === true ? '' : res;
        if (res !== true && !first) first = input;
      }
      const status = document.getElementById('form-status');
      if (first) { status.hidden = true; first.focus(); return; }
      const btn = form.querySelector('button[type=submit]');
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
      setTimeout(() => { btn.removeAttribute('aria-busy'); btn.disabled = false; status.hidden = false; status.focus(); form.reset(); }, 800);
    });
  }

  const chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    const posts = document.querySelectorAll('.post');
    const empty = document.getElementById('empty-state');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      let shown = 0;
      posts.forEach((p) => { const m = chip.dataset.filter === 'all' || p.dataset.topic === chip.dataset.filter; p.hidden = !m; if (m) shown++; });
      empty.hidden = shown > 0;
      window.ScrollTrigger?.refresh();
    }));
  }

  /* ---------------- Motion ---------------- */
  if (!root.classList.contains('js-motion')) return;
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) { root.classList.remove('js-motion'); return; } // CDN failed → static page
  gsap.registerPlugin(ScrollTrigger);
  const OPEN = 'inset(0% 0% 0% 0%)';

  // Load (reference IX2 initial states: heading y80 o0, captions x32 o0, hero image scale 1.1)
  if (document.querySelector('.hero')) {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero__bg img', { scale: 1.1, duration: 1.8 }, 0)
      .fromTo('.hero__title', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, 0.1)
      .fromTo('.hero__tags li', { x: 32, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0.45)
      .fromTo('.hero__statement-wrap', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.6);
    // the image inside the letters drifts while the hero scrolls away
    gsap.to('.hero__title .fill', { backgroundPosition: 'center 85%', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // Marquee: rows move with scroll in alternating directions (reference: ~0.17–0.2px per px scrolled)
  const marquee = document.querySelector('.marquee');
  if (marquee) {
    marquee.querySelectorAll('.row').forEach((row, i) => {
      const from = i % 2 ? -30 : 0, to = i % 2 ? -8 : -22;
      gsap.fromTo(row, { xPercent: from }, { xPercent: to, ease: 'none', scrollTrigger: { trigger: marquee, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // Centre image: printed bottom-up in 14 stepped layers (nozzle line rides the edge), then scales .45 → 1
    gsap.timeline({ scrollTrigger: { trigger: marquee, start: 'top 60%', end: 'bottom bottom', scrub: true } })
      .fromTo('.build__frame', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: OPEN, ease: 'steps(14)', duration: 0.35 }, 0)
      .fromTo('.nozzle', { top: '100%', opacity: 1 }, { top: '0%', ease: 'steps(14)', duration: 0.35 }, 0)
      .to('.nozzle', { opacity: 0, duration: 0.05 }, 0.35)
      .fromTo('.build__frame', { scale: 0.45 }, { scale: 1, ease: 'none', duration: 0.65 }, 0.35)
      .to('.build__layers', { opacity: 0, ease: 'none', duration: 0.3 }, 0.7);
  }

  // Headings print in stepped layers from the bottom up
  gsap.utils.toArray('[data-print]').forEach((el) => gsap.to(el, {
    clipPath: OPEN, duration: 0.9, ease: 'steps(9)',
    onComplete: () => { el.classList.add('is-printed'); gsap.set(el, { clearProps: 'clipPath' }); }, // hanging marks (dấu nặng) never stay cut
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
  }));

  // Items rise 3rem (reference project-link: opacity 0, translateY 3rem)
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }),
  });

  // Project images settle from 1.12 → 1 while they pass; about images drift (reference about-image y offset)
  gsap.utils.toArray('.project__img img').forEach((img) => gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom 40%', scrub: true } }));
  gsap.utils.toArray('.about__img img').forEach((img) => gsap.fromTo(img, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
});
