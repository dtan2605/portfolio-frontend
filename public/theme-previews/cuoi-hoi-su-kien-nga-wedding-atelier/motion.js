// NGÀ — Nothin' motion system (GSAP + ScrollTrigger + SplitText + Lenis).
// Choreography reproduces what noth.in does (measured from its main.js / screen recordings):
// page curtain, giant wordmark letters, char-by-char masked reveals (1.2s, stagger .03, power4.inOut),
// clip-path image reveals cycling three origins (1.4s), white → black page, sticky section label,
// cursor bubble on works, scrambled "we are …" text, smooth scrolling.
// Without .js-motion (reduced motion) or if the CDN fails, the page is fully static and usable.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const body = document.body;

  /* ---------------- Basic UI (always) ---------------- */
  const toggle = document.querySelector('.menu__toggle');
  const list = document.getElementById('menu-list');
  const items = list ? [...list.querySelectorAll('a')] : [];
  let menuTl = null;
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('is-open', open);
    if (open && menuTl) menuTl.restart();
    if (open) items[0]?.focus({ preventScroll: true });
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && list?.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
  document.addEventListener('click', (e) => { if (list?.classList.contains('is-open') && !e.target.closest('.menu')) setMenu(false); });

  const form = document.getElementById('booking-form');
  if (form) {
    const rules = {
      name: (v) => v.trim().length >= 2 || 'Vui lòng cho chúng tôi biết tên hai bạn.',
      phone: (v) => /^(\+?84|0)\d{9,10}$/.test(v.replace(/[\s.]/g, '')) || 'Số điện thoại chưa đúng (ví dụ: 0912 345 678).',
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      for (const [id, check] of Object.entries(rules)) {
        const input = form.elements[id];
        const res = check(input.value);
        input.setAttribute('aria-invalid', String(res !== true));
        document.getElementById(`${id}-error`).textContent = res === true ? '' : res;
        if (res !== true && !first) first = input;
      }
      const status = document.getElementById('form-status');
      if (first) { status.hidden = true; first.focus(); return; }
      const btn = form.querySelector('button[type=submit]');
      const label = btn.textContent;
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Đang gửi';
      setTimeout(() => { btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = label; status.hidden = false; status.focus(); form.reset(); }, 800);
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
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  if (!gsap || !ScrollTrigger || !SplitText || !Lenis) { root.classList.remove('js-motion'); return; } // CDN failed → static page

  gsap.registerPlugin(ScrollTrigger, SplitText);
  const EASE = 'power4.inOut';
  const CLIPS = ['inset(100% 0% 0% 0%)', 'inset(100% 100% 0% 0%)', 'inset(100% 0% 0% 100%)']; // bottom, bottom-left, bottom-right
  const OPEN = 'inset(0% 0% 0% 0%)';

  // Smooth scroll (Lenis) driven by GSAP's ticker
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"], a[href^="index.html#"]').forEach((a) => {
    const hash = a.getAttribute('href').split('#')[1];
    const onPage = a.getAttribute('href').startsWith('#') || location.pathname.endsWith('index.html') || location.pathname.endsWith('/');
    if (!hash || !onPage) return;
    a.addEventListener('click', (e) => {
      const target = document.getElementById(hash);
      if (!target) return;
      e.preventDefault(); setMenu(false);
      lenis.scrollTo(target, { offset: -60, duration: 1.4 });
      history.replaceState(null, '', `#${hash}`);
    });
  });

  // Intro curtain: lift on load, then play load-timeline
  const curtain = document.querySelector('.curtain');
  const intro = gsap.timeline({ defaults: { ease: EASE } });
  intro.to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1 });

  // Page transition: curtain drops before navigating to another page (Taxi-like)
  document.querySelectorAll('a[href$=".html"], a[href*=".html#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname) return; // same page → handled by anchor scroll
      e.preventDefault();
      gsap.fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: OPEN, duration: 0.8, ease: EASE, onComplete: () => { location.href = url.href; } });
    });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { clipPath: 'inset(0% 0% 100% 0%)' }); });

  // Giant wordmark letters
  const letters = document.querySelectorAll('[data-logo]');
  if (letters.length) {
    gsap.set(letters, { yPercent: 135, rotate: 6, visibility: 'visible' });
    intro.to(letters, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.08 }, 0.55);
    // parallax out on scroll + small header logo appears once it leaves (Nothin' N')
    const hero = document.querySelector('.hero');
    gsap.to('.hero__mask', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ trigger: '.hero__logo', start: 'bottom 12%', onEnter: () => document.querySelector('.site-header').classList.add('show-logo'), onLeaveBack: () => document.querySelector('.site-header').classList.remove('show-logo') });
  }

  // Char-by-char masked reveal. Mask padding keeps Vietnamese stacked diacritics (ễ, ố) uncut.
  document.querySelectorAll('[data-split]').forEach((el) => {
    const type = el.dataset.split || 'chars';
    const unit = type === 'lines' ? 'lines' : type === 'words' ? 'words' : 'chars';
    const split = SplitText.create(el, { type: unit === 'chars' ? 'words,chars' : unit, mask: unit, aria: 'auto' });
    gsap.set(split.masks, { paddingTop: '0.2em', marginTop: '-0.2em', paddingBottom: '0.1em', marginBottom: '-0.1em' });
    gsap.set(split[unit], { yPercent: 110 });
    gsap.set(el, { visibility: 'visible' });
    const delay = parseFloat(el.dataset.delay) || 0;
    const tween = { yPercent: 0, duration: 1.2, ease: EASE, stagger: unit === 'chars' ? 0.03 : 0.1 };
    if (el.hasAttribute('data-load')) intro.to(split[unit], tween, 0.6 + delay);
    else gsap.to(split[unit], { ...tween, delay, scrollTrigger: { trigger: el, start: 'top 95%', once: true } });
  });

  // Fade-up for small UI pieces
  document.querySelectorAll('[data-fade]').forEach((el) => {
    gsap.set(el, { autoAlpha: 0, y: 24 });
    const delay = parseFloat(el.dataset.delay) || 0;
    const tween = { autoAlpha: 1, y: 0, duration: 1, ease: 'power4.out' };
    if (el.hasAttribute('data-load')) intro.to(el, tween, 0.6 + delay);
    else gsap.to(el, { ...tween, delay, scrollTrigger: { trigger: el, start: 'top 95%', once: true } });
  });

  // Clip-path image reveals cycling three origins
  document.querySelectorAll('[data-clip]').forEach((el, i) => {
    const from = CLIPS[(el.dataset.clip !== '' ? Number(el.dataset.clip) : i) % CLIPS.length];
    gsap.set(el, { clipPath: from, visibility: 'visible' });
    gsap.to(el, { clipPath: OPEN, duration: 1.4, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    const img = el.querySelector('img');
    if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  // Media card grows to full width while scrolling
  const expand = document.querySelector('[data-expand]');
  if (expand) {
    gsap.fromTo(expand, { width: () => (innerWidth < 760 ? '86%' : '62%') }, { width: '100%', ease: 'none', scrollTrigger: { trigger: expand, start: 'top 90%', end: 'top 10%', scrub: true, invalidateOnRefresh: true } });
  }

  // White → black page (Nothin' turns dark at its works section)
  const firstDark = document.querySelector('[data-dark]');
  if (firstDark && body.classList.contains('is-light')) {
    ScrollTrigger.create({ trigger: firstDark, start: 'top 55%', onEnter: () => body.classList.remove('is-light'), onLeaveBack: () => body.classList.add('is-light') });
  }

  // Process line draws on scroll
  document.querySelectorAll('[data-line]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 35%', scrub: true } });
  });

  // Cursor bubble on works / posts (fine pointers only)
  const cursor = document.querySelector('.cursor');
  if (cursor && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const dot = cursor.querySelector('span');
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => { dot.textContent = el.dataset.cursor; gsap.to(dot, { scale: 1, duration: 0.5, ease: 'power4.out' }); });
      el.addEventListener('mouseleave', () => gsap.to(dot, { scale: 0, duration: 0.4, ease: 'power4.in' }));
    });
  }

  // Scrambled "chúng tôi là ngà" blocks (decorative, aria-hidden)
  const GLYPHS = 'Pj(è!!”.U§skjhrnàêôơư—';
  const rand = (s) => s[Math.floor(Math.random() * s.length)];
  document.querySelectorAll('[data-scramble]').forEach((el) => {
    const phrase = el.textContent.trim();
    const lines = [phrase, phrase, phrase, `${'Pj(è !!” .'}  U§hs  kj k.  rh`];
    let timer = null;
    const render = (progress) => {
      el.textContent = lines.map((line, li) => [...line].map((ch, ci) => {
        if (ch === ' ') return ' ';
        const t = progress - (ci / line.length) * 0.6 - li * 0.08;
        if (t > 0.35) return li === 3 ? (Math.random() < 0.15 ? ' ' : ch) : ch;   // resolved
        if (t > 0) return Math.random() < 0.5 ? rand(GLYPHS) : ch;              // resolving
        return Math.random() < 0.35 ? ' ' : rand(GLYPHS);                       // noise
      }).join('')).join('\n');
    };
    const play = () => {
      let p = 0; clearInterval(timer);
      timer = setInterval(() => { p += 0.04; render(p); if (p > 1.3) { clearInterval(timer); timer = setTimeout(play, 2400 + Math.random() * 1800); } }, 55);
    };
    ScrollTrigger.create({ trigger: el.closest('section'), start: 'top 70%', end: 'bottom 30%', onToggle: (self) => { if (self.isActive) play(); else { clearInterval(timer); clearTimeout(timer); } } });
    render(0);
  });

  // Menu items rise like Nothin' menu
  if (list) {
    menuTl = gsap.timeline({ paused: true }).fromTo(list.querySelectorAll('a'), { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power4.out', stagger: 0.05 });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
});
