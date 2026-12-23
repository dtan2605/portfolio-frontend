// Nháp Studio — motion (GSAP 3.13 + ScrollTrigger, native scrolling) + canvas pencil sketches.
// Choreography learned from vizcom.com app.js (Q20, visual + motion only): scrubbed sketch → real hero,
// pinned editor demo with clip-path wipes (inset(0% 100% 0% 0%) → 0, ease none, ≥992px).
// Without .js-motion (reduced motion) or if the CDN fails, every photo is shown real and the page is static.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  /* ---------------- Basic UI (always) ---------------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const setMenu = (open) => {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (open) requestAnimationFrame(() => nav.querySelector('a')?.focus());
  };
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav?.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

  // Hero slides (kỷ yếu / cặp đôi) — arrows work with or without motion
  const slides = [...document.querySelectorAll('.slide')];
  const label = document.querySelector('.slide-label');
  let current = 0;
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === current));
    if (label) label.textContent = slides[current].dataset.label;
  };
  document.querySelector('.arrow--prev')?.addEventListener('click', () => show(current - 1));
  document.querySelector('.arrow--next')?.addEventListener('click', () => show(current + 1));

  const form = document.getElementById('booking-form');
  if (form) {
    const rules = {
      name: (v) => v.trim().length >= 2 || 'Vui lòng cho chúng tôi biết tên của bạn.',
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
      const text = btn.textContent;
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Đang gửi';
      setTimeout(() => { btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = text; status.hidden = false; status.focus(); form.reset(); }, 800);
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

  /* ---------------- Pencil sketch (always) ----------------
     Rendered once per photo on a canvas: contour lines (colour-dodge of the photo over its blur) plus
     tone-driven hatching — 45° strokes below mid-tone, cross-hatch in shadows, a third pass in deep shadows —
     with wobble, broken strokes, pressure variation and paper grain. The CSS edge sketch stays as fallback. */
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const blur = (src, w, h, r) => { // separable box blur, two passes ≈ gaussian
    const a = new Float32Array(w * h), b = new Float32Array(w * h), k = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0;
      for (let x = -r; x <= r; x++) s += src[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { a[o + x] = s / k; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { b[y * w + x] = s / k; s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; }
    }
    return b;
  };
  // one hatching direction: (dx, dy) integer normal; returns stroke opacity 0..1 at pixel
  const stroke = (x, y, dx, dy, sp, seed) => {
    const u0 = x * dx + y * dy, line = Math.floor(u0 / sp);
    const along = x * dy - y * dx;
    const u = u0 + 1.1 * Math.sin(along * 0.045 + line * 1.7 + seed);          // hand wobble
    const seg = Math.floor((along + hash(line + seed) * 400) / (sp * 7));      // stroke length ≈ 7 spacings
    if (hash(line * 31 + seg * 7 + seed) < 0.22) return 0;                     // pencil lifted
    const d = Math.abs((((u % sp) + sp) % sp) - sp / 2);
    return Math.max(0, 1 - d / 0.85) * (0.55 + 0.45 * hash(line * 13 + seg + seed)); // pressure
  };
  // pure pixel pass (RGBA in → graphite RGBA out, in place); runs inside a Web Worker so scrolling never stalls
  const pencil = (px, w, h) => {
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255;
    const B = blur(L, w, h, Math.max(2, Math.round(w / 450)));
    const sp = Math.max(4, Math.round(w / 190));                               // hatch spacing scales with size
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const edge = Math.min(1, Math.max(0, 1 - (1 - Math.min(1, L[i] / Math.max(B[i], 0.02))) * 3.2));
      const t = 0.4 * L[i] + 0.6 * B[i];                                        // smoothed tone
      let v = edge;
      if (t < 0.72) v *= 1 - 0.8 * Math.min(1, (0.72 - t) / 0.3) * stroke(x, y, 1, 1, sp, 0);
      if (t < 0.52) v *= 1 - 0.8 * Math.min(1, (0.52 - t) / 0.25) * stroke(x, y, 1, -1, sp, 5);
      if (t < 0.28) v *= 1 - 0.75 * Math.min(1, (0.28 - t) / 0.15) * stroke(x, y, 1, 3, sp + 1, 9);
      v *= 0.95 + 0.05 * hash(i);                                               // paper grain
      px[i * 4] = 42 + 209 * v; px[i * 4 + 1] = 42 + 208 * v; px[i * 4 + 2] = 46 + 201 * v; px[i * 4 + 3] = 255; // graphite on paper
    }
  };
  const worker = new Worker(URL.createObjectURL(new Blob([
    `const hash=${hash};const blur=${blur};const stroke=${stroke};const pencil=${pencil};`
    + 'onmessage=(e)=>{const d=e.data;pencil(d.px,d.w,d.h);postMessage(d,[d.px.buffer]);};',
  ], { type: 'text/javascript' })));
  const jobs = new Map();
  worker.onmessage = ({ data: d }) => {
    const { c, box } = jobs.get(d.id); jobs.delete(d.id);
    c.getContext('2d').putImageData(new ImageData(d.px, d.w, d.h), 0, 0);
    box.append(c);
    box.classList.add('is-drawn');
  };
  const drawSketch = (box, img) => {
    const target = Math.min(1400, Math.max(box.clientWidth, 600) * Math.min(devicePixelRatio, 2));
    const sc = Math.min(1, target / img.naturalWidth);
    const w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data; // throws on a tainted canvas → CSS sketch stays
    const id = jobs.size + Math.random();
    jobs.set(id, { c, box });
    worker.postMessage({ id, px, w, h }, [px.buffer]);
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 30));
  const sketchIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    sketchIO.unobserve(en.target);
    const box = en.target, img = box.querySelector('img');
    const go = () => idle(() => { try { drawSketch(box, img); } catch (err) { /* tainted canvas → keep CSS sketch */ } });
    img.loading = 'eager';
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }), { rootMargin: '600px 0px' });
  document.querySelectorAll('.sketch').forEach((s) => sketchIO.observe(s));

  /* ---------------- Motion ---------------- */
  if (!root.classList.contains('js-motion')) return;
  // Native scrolling on purpose (no Lenis): the user wants normal scroll speed.
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) { root.classList.remove('js-motion'); return; } // CDN failed → static page
  gsap.registerPlugin(ScrollTrigger);
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  const OPEN = 'inset(0% 0% 0% 0%)';

  // Hero: the pencil sketch wipes into the real photo while the stage grows (vizcom gl-hero, top top → bottom bottom)
  const hero = document.querySelector('.hero');
  if (hero) {
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true } })
      .to('.slide .real', { clipPath: OPEN, duration: 0.6 }, 0)
      .to('.grid-paper', { opacity: 0, duration: 0.6 }, 0)
      .to('.peek--l', { xPercent: -40, opacity: 0, duration: 0.6 }, 0)
      .to('.peek--r', { xPercent: 40, opacity: 0, duration: 0.6 }, 0)
      .to('.hero__stage', { scale: 1.32, duration: 1 }, 0)
      .to('.hero__title', { yPercent: -30, opacity: 0.15, duration: 1 }, 0)
      .to('.scroll-hint', { opacity: 0, duration: 0.15 }, 0);
  }

  // Demo: pinned editor, one layer per step (vizcom demo-scroll: desktop ≥992, scrub, clipPath wipe, ease none)
  const demo = document.querySelector('.demo');
  if (demo) {
    const tabs = [...demo.querySelectorAll('.demo__tabs li')];
    const layers = [...demo.querySelectorAll('.layers li')];
    const copy = demo.querySelector('.step-copy');
    const n = demo.querySelector('.results__n');
    const bar = demo.querySelector('.results__bar i');
    const COPY = [
      '<b>Phác thảo.</b> Gặp nhau, chọn concept, địa điểm, trang phục — vẽ ra bố cục trước khi bấm máy.',
      '<b>Chụp.</b> Có kịch bản nhưng không gượng: chúng tôi hướng dẫn tạo dáng, để bạn chỉ việc vui.',
      '<b>Màu phim.</b> Chỉnh màu tông phim ấm, giữ da tự nhiên, không làm mặt quá trắng.',
      '<b>Bàn giao.</b> File online và bản in / album theo gói — bản nháp giờ đã thành thật.',
    ];
    let step = -1;
    const setStep = (p) => {
      const s = Math.min(3, Math.floor(p * 4));
      tabs.forEach((t, i) => t.querySelector('i').style.setProperty('--p', gsap.utils.clamp(0, 1, p * 4 - i)));
      bar.style.setProperty('--r', p);
      if (s === step) return;
      step = s;
      tabs.forEach((t, i) => t.classList.toggle('is-on', i === s));
      layers.forEach((l, i) => { l.hidden = i > s; l.classList.toggle('is-new', i === s); });
      n.textContent = s + 1;
      copy.innerHTML = COPY[s];
    };
    gsap.matchMedia().add('(min-width: 992px)', () => {
      setStep(0);
      gsap.timeline({ defaults: { ease: 'none', duration: 0.2 }, scrollTrigger: { trigger: demo, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (st) => setStep(st.progress) } })
        .to('.canvas .layer--raw', { clipPath: OPEN }, 0.15)
        .to('.canvas .layer--film', { clipPath: OPEN }, 0.4)
        .to('.canvas .layer--print', { clipPath: OPEN }, 0.65)
        .set({}, {}, 1);
      return () => layers.forEach((l) => { l.hidden = false; });
    });
  }

  // About: full-width sketch → photo scrub
  document.querySelectorAll('[data-wipe] .real').forEach((img) => gsap.to(img, {
    clipPath: OPEN, ease: 'none',
    scrollTrigger: { trigger: img.closest('[data-wipe]'), start: 'top 75%', end: 'center 40%', scrub: true },
  }));

  // Fade-ups (power2.out like vizcom UI)
  ScrollTrigger.batch('[data-fade]', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08 }),
  });
});
