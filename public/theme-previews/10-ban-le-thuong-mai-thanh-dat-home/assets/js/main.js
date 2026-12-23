/* Thành Đạt Home — layout demo. Giỏ hàng, so sánh, form chỉ chạy trên trình duyệt (không gửi đi đâu). */
const BASE = document.body.dataset.base || '';
const PAGE = document.body.dataset.page;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua: trình duyệt chặn bộ nhớ */ } },
};
const LANG = store.get('td-lang', 'vi');
const L = (vi, en) => (LANG === 'en' && en ? en : vi);
const val = v => (Array.isArray(v) ? L(v[0], v[1]) : v);
const money = n => n.toLocaleString('vi-VN') + ' đ';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => PRODUCTS.find(p => p.id === id);
const pname = p => L(p.name, p.nameEn);
const pct = p => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
const url = (page, q) => BASE + (page === 'index' ? 'index.html' : 'pages/' + page + '.html') + (q ? '?' + q : '');
const leafUrl = id => url('danh-muc', 'cat=' + id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let cart = store.get('td-cart', []);
let compare = store.get('td-compare', []);

/* ---------- Ngôn ngữ ---------- */
document.documentElement.lang = LANG;
$$('[data-en]').forEach(el => { if (LANG === 'en') el.textContent = el.dataset.en; });
$$('[data-en-ph]').forEach(el => { if (LANG === 'en') el.placeholder = el.dataset.enPh; });

/* ---------- Header ---------- */
function catMenu() {
  return CATEGORIES.map(c => {
    const leafs = Object.entries(LEAVES).filter(([, l]) => l.parent === c.id);
    const links = c.tiles.length
      ? c.tiles.map(t => `<a href="${leafUrl(t[3] || t[0])}">${L(t[1], t[2])}</a>`).join('')
      : leafs.map(([id, l]) => `<a href="${leafUrl(id)}">${L(l.vi, l.en)}</a>`).join('') + `<a href="${leafUrl('den-led')}">${L('Đèn LED', 'LED lighting')}</a><a href="${leafUrl('quat')}">${L('Quạt', 'Fans')}</a><a href="${leafUrl('cb')}">${L('CB – aptomat', 'Circuit breakers')}</a>`;
    return `<li class="cm-item"><a class="cm-link" href="${leafUrl(leafs[0] ? leafs[0][0] : c.id)}"><b>${L(c.vi, c.en)}</b><small>${L(c.sub, c.subEn)}</small></a>
      <div class="cm-fly"><h3>${L(c.vi, c.en)}</h3><div class="cm-fly-links">${links}</div>${c.brands.length ? `<div class="cm-fly-brands">${c.brands.slice(0, 6).map(b => `<img src="${BASE}assets/img/brand/${b}.webp" alt="${b}" loading="lazy">`).join('')}</div>` : ''}</div></li>`;
  }).join('');
}

function renderHeader() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.qty, 0);
  $('#site-header').innerHTML = `
  <div class="topbar"><div class="wrap">
    <p class="topbar-msg"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5-6.7V3a2 2 0 1 0-4 0v1.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z"/></svg>${L('Giao hàng nội thành 3h. Lắp đặt đúng chuẩn. Giá tốt', 'Same-city delivery in 3 hours. Proper installation. Fair prices')}</p>
    <div class="lang" role="group" aria-label="Language"><button type="button" data-lang="vi" aria-pressed="${LANG === 'vi'}">VI</button><button type="button" data-lang="en" aria-pressed="${LANG === 'en'}">EN</button></div>
  </div></div>
  <div class="header-main"><div class="wrap">
    <button class="burger" type="button" aria-label="${L('Mở danh mục', 'Open menu')}" aria-controls="drawer" aria-expanded="false"><span></span></button>
    <a class="logo" href="${url('index')}" aria-label="Thành Đạt Home"><span class="logo-word">THÀNH ĐẠT</span><span class="logo-sub">HOME · ${L('thiết bị nhà', 'home fittings')}</span></a>
    <form class="search" role="search" action="${url('danh-muc')}">
      <label class="sr-only" for="q">${L('Tìm kiếm', 'Search')}</label>
      <input id="q" name="q" type="search" autocomplete="off" placeholder="${L('Tìm tên hoặc mã, vd. AC-919', 'Name or model, e.g. AC-919')}">
      <button type="submit" aria-label="${L('Tìm', 'Search')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3a7 7 0 1 0 4.2 12.6l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3Zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg></button>
      <div class="suggest" id="suggest" role="listbox" hidden></div>
    </form>
    <a class="hbox account" href="#" data-demo><span class="hbox-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5Z"/></svg></span><span><b>${L('Tài khoản', 'Account')}</b><small>${L('Đăng nhập / Đăng ký', 'Sign in / Register')}</small></span></a>
    <a class="hbox cartbox" href="${url('gio-hang')}"><span class="hbox-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4H2V2h4.8l.9 2H21l-3.5 8H8.1l-.9 2H19v2H4l2.2-4.4L5.2 4Z"/></svg><i class="cart-count" ${count ? '' : 'hidden'}>${count}</i></span><span><b>${L('Giỏ hàng', 'Cart')}</b><small>${count} ${L('sản phẩm', 'items')} – ${money(total)}</small></span></a>
  </div></div>
  <nav class="navrow" aria-label="${L('Điều hướng chính', 'Main navigation')}"><div class="wrap">
    <div class="catmenu ${PAGE === 'home' ? 'is-home' : ''}">
      <button class="catmenu-btn" type="button" aria-expanded="${PAGE === 'home'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>${L('Danh mục sản phẩm', 'Product categories')}</button>
      <ul class="catmenu-list">${catMenu()}<li class="cm-item"><a class="cm-link" href="${url('index')}#thuong-hieu"><b>${L('Thương hiệu', 'Brands')}</b><small>${L('Các thương hiệu nổi bật', 'Featured brands')}</small></a></li></ul>
    </div>
    <ul class="mainnav">
      <li><a href="${url('index')}#gioi-thieu">${L('Giới thiệu', 'About')}</a></li>
      <li><a href="${url('index')}#showroom">${L('Hệ thống showroom', 'Showrooms')}</a></li>
      <li><a href="${url('so-sanh')}">${L('So sánh thông số', 'Compare specs')}</a></li>
      <li class="hotline"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg>Hotline: <a href="tel:0909000000">0909.000.000</a> – <a href="tel:02800001111">028.0000.1111</a></li>
    </ul>
  </div></nav>
  <div class="drawer" id="drawer" hidden><div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${L('Danh mục', 'Menu')}">
    <div class="drawer-head"><b>${L('Danh mục sản phẩm', 'Product categories')}</b><button type="button" class="drawer-close" aria-label="${L('Đóng', 'Close')}">×</button></div>
    ${CATEGORIES.map(c => `<details><summary>${L(c.vi, c.en)}</summary>${(c.tiles.length ? c.tiles.map(t => `<a href="${leafUrl(t[3] || t[0])}">${L(t[1], t[2])}</a>`) : Object.entries(LEAVES).filter(([, l]) => l.parent === c.id).map(([id, l]) => `<a href="${leafUrl(id)}">${L(l.vi, l.en)}</a>`)).join('')}</details>`).join('')}
    <a class="drawer-link" href="${url('index')}#showroom">${L('Hệ thống showroom', 'Showrooms')}</a>
    <a class="drawer-link" href="${url('so-sanh')}">${L('So sánh thông số', 'Compare specs')}</a>
    <a class="drawer-link" href="tel:0909000000">Hotline 0909.000.000</a>
  </div></div>`;
}

function bindHeader() {
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { store.set('td-lang', b.dataset.lang); location.reload(); }));
  const cm = $('.catmenu');
  const cmBtn = $('.catmenu-btn');
  if (!cm.classList.contains('is-home')) {
    cmBtn.addEventListener('click', () => { const o = cm.classList.toggle('open'); cmBtn.setAttribute('aria-expanded', o); });
    document.addEventListener('click', e => { if (!cm.contains(e.target)) { cm.classList.remove('open'); cmBtn.setAttribute('aria-expanded', 'false'); } });
  }
  // Drawer mobile
  const drawer = $('#drawer'), burger = $('.burger');
  const close = () => { drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; burger.focus(); };
  burger.addEventListener('click', () => { drawer.hidden = false; burger.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('.drawer-close').focus(); });
  $('.drawer-close').addEventListener('click', close);
  drawer.addEventListener('click', e => { if (e.target === drawer) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) close(); });
  // Gợi ý tìm kiếm
  const q = $('#q'), sg = $('#suggest');
  q.addEventListener('input', () => {
    const t = q.value.trim().toLowerCase();
    const hits = t.length < 2 ? [] : PRODUCTS.filter(p => (p.name + ' ' + p.nameEn + ' ' + p.specs.model).toLowerCase().includes(t)).slice(0, 6);
    sg.hidden = !hits.length && t.length < 2;
    sg.innerHTML = hits.length ? hits.map(p => `<a role="option" href="${url('san-pham', 'id=' + p.id)}"><img src="${BASE + p.imgs[0]}" alt=""><span>${esc(pname(p))}<small>${p.specs.model} · <b>${money(p.price)}</b></small></span></a>`).join('')
      : `<p class="suggest-empty">${L('Không tìm thấy sản phẩm phù hợp. Thử mã model, vd. AC-919.', 'No match. Try a model code, e.g. AC-919.')}</p>`;
  });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') sg.hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sg.hidden = true; });
}

/* ---------- Footer, nút nổi, khay so sánh ---------- */
function renderFooter() {
  $('#site-footer').innerHTML = `
  <div class="wrap footer-grid">
    <div class="f-brand">
      <a class="logo logo-light" href="${url('index')}"><span class="logo-word">THÀNH ĐẠT</span><span class="logo-sub">HOME · ${L('thiết bị nhà', 'home fittings')}</span></a>
      <p class="f-company">${L('Công ty TNHH Thương mại Dịch vụ Thành Đạt Home (mẫu)', 'Thanh Dat Home Trading & Services Co., Ltd (sample)')}</p>
      <p>${L('GPĐKKD số 0300000000 do Sở KH&ĐT TP.HCM cấp ngày 01/01/2020', 'Business licence 0300000000, issued by HCMC DPI on 01/01/2020')}<br>${L('Trụ sở: 125 Nguyễn Hữu Thọ, Quận 7, TP.HCM', 'Head office: 125 Nguyen Huu Tho, District 7, HCMC')}<br>Email: <a href="mailto:hotro@thanhdathome.vn">hotro@thanhdathome.vn</a></p>
    </div>
    <div><h2>${L('Về Thành Đạt', 'About us')}</h2><ul><li><a href="#">${L('Giới thiệu', 'Our story')}</a></li><li><a href="${url('index')}#showroom">${L('Hệ thống showroom', 'Showrooms')}</a></li><li><a href="#">${L('Hồ sơ năng lực', 'Company profile')}</a></li><li><a href="#">${L('Tuyển dụng & cộng tác viên', 'Careers & partners')}</a></li></ul>
      <h2>${L('Dành cho nhà thầu', 'For contractors')}</h2><ul><li><a href="${url('so-sanh')}">${L('So sánh thông số', 'Compare specs')}</a></li><li><a href="${url('gio-hang')}">${L('Báo giá dự án', 'Project quotes')}</a></li><li><a href="#">${L('Thư viện CAD & catalog', 'CAD & catalogue library')}</a></li></ul></div>
    <div><h2>${L('Dịch vụ', 'Services')}</h2><ul><li><a href="#">${L('Hướng dẫn mua hàng', 'How to buy')}</a></li><li><a href="#">${L('Hướng dẫn thanh toán', 'Payment')}</a></li><li><a href="#">${L('Biểu phí lắp đặt', 'Installation fees')}</a></li></ul>
      <h2>${L('Chính sách', 'Policies')}</h2><ul><li><a href="#">${L('Chính sách bảo mật', 'Privacy')}</a></li><li><a href="#">${L('Chính sách bảo hành', 'Warranty')}</a></li><li><a href="#">${L('Đổi trả hàng', 'Returns')}</a></li><li><a href="#">${L('Giao hàng & nhận hàng', 'Delivery')}</a></li></ul></div>
  </div>
  <div class="wrap f-bottom"><p>© 2026 Thành Đạt Home. ${L('Bản demo giao diện: hình ảnh và thông số sản phẩm tham khảo từ tdm.vn, chỉ dùng để trình bày bố cục.', 'Layout demo: product photos and specs referenced from tdm.vn for presentation only.')}</p></div>`;
  const fl = document.createElement('div');
  fl.className = 'floaters';
  fl.innerHTML = `<a href="#" data-demo aria-label="Chat Zalo"><img src="${BASE}assets/img/icon/zalo.png" alt=""></a>
    <a href="tel:0909000000" class="fl-phone" aria-label="${L('Gọi hotline', 'Call hotline')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg></a>
    <a href="#" data-demo aria-label="Messenger"><img src="${BASE}assets/img/icon/messenger.png" alt=""></a>`;
  document.body.append(fl);
  const tray = document.createElement('div');
  tray.className = 'ctray';
  tray.id = 'ctray';
  document.body.append(tray);
  renderTray();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.id = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

function renderTray() {
  const t = $('#ctray');
  if (!t) return;
  t.hidden = !compare.length || PAGE === 'compare';
  t.innerHTML = `<div class="wrap"><b>${L('So sánh', 'Compare')} (${compare.length}/4)</b>
    <ul>${compare.map(id => { const p = byId(id); return `<li><img src="${BASE + p.imgs[0]}" alt=""><span>${p.specs.model}</span><button type="button" data-uncompare="${id}" aria-label="${L('Bỏ', 'Remove')} ${p.specs.model}">×</button></li>`; }).join('')}</ul>
    <a class="btn btn-orange" href="${url('so-sanh')}">${L('Xem bảng so sánh', 'Open comparison')}</a><button type="button" class="link-btn" data-clear-compare>${L('Xóa hết', 'Clear')}</button></div>`;
}

function toggleCompare(id) {
  if (compare.includes(id)) compare = compare.filter(x => x !== id);
  else if (compare.length >= 4) { toast(L('Chỉ so sánh tối đa 4 sản phẩm.', 'You can compare up to 4 products.')); return false; }
  else compare.push(id);
  store.set('td-compare', compare);
  renderTray();
  $$(`[data-compare="${id}"]`).forEach(c => { c.checked = compare.includes(id); });
  return true;
}

function addToCart(id, qty = 1) {
  const it = cart.find(i => i.id === id);
  if (it) it.qty += qty; else cart.push({ id, qty });
  store.set('td-cart', cart);
  renderHeader(); bindHeader();
  toast(L('Đã thêm vào giỏ hàng.', 'Added to cart.'));
}

document.addEventListener('click', e => {
  const d = e.target.closest('[data-demo]');
  if (d) { e.preventDefault(); toast(L('Liên kết mẫu trong bản demo.', 'Sample link in this demo.')); }
  const a = e.target.closest('[data-add]');
  if (a) addToCart(a.dataset.add);
  const u = e.target.closest('[data-uncompare]');
  if (u) { toggleCompare(u.dataset.uncompare); if (PAGE === 'compare') renderCompare(); }
  if (e.target.closest('[data-clear-compare]')) { compare = []; store.set('td-compare', compare); renderTray(); $$('[data-compare]').forEach(c => { c.checked = false; }); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-compare]') && !toggleCompare(e.target.dataset.compare)) e.target.checked = false;
});

/* ---------- Thẻ sản phẩm ---------- */
const QUICK = ['size', 'water', 'flush', 'power', 'capacity', 'airflow', 'unlock', 'flow', 'pressure', 'current', 'glaze', 'seat'];
function quickSpecs(p, n = 3) {
  // Thẻ hẹp: bỏ phần chú thích trong ngoặc của nhãn, vd. "(D × R × C)"
  return QUICK.filter(k => p.specs[k]).slice(0, n).map(k => `<li><span>${L(SPEC_LABELS[k][1], SPEC_LABELS[k][2]).replace(/\s*\(.*\)/, '')}</span>${esc(val(p.specs[k]))}</li>`).join('');
}
function brandMark(p) {
  return ['toto', 'inax', 'american-standard', 'viglacera', 'bosch', 'ariston', 'cleansui', 'yale'].includes(p.brand)
    ? `<img class="pc-brand" src="${BASE}assets/img/brand/${p.brand}.webp" alt="${BRANDS[p.brand]}" loading="lazy">` : `<b class="pc-brand-text">${BRANDS[p.brand]}</b>`;
}
function card(p) {
  const href = url('san-pham', 'id=' + p.id);
  return `<article class="pc">
    ${p.hot ? `<span class="badge-hot">${L('Bán chạy', 'Best seller')}</span>` : ''}
    <a class="pc-img" href="${href}"><img src="${BASE + p.imgs[0]}" alt="${esc(pname(p))}" loading="lazy" width="408" height="408"></a>
    ${brandMark(p)}
    <h3 class="pc-name"><a href="${href}">${esc(pname(p))}</a></h3>
    <div class="pc-price">${p.old ? `<s>${money(p.old)}</s>` : ''}<b>${money(p.price)}</b>${p.old ? `<span class="pc-off">-${pct(p)}%</span>` : ''}</div>
    ${p.refund ? `<p class="pc-refund"><i>$</i>${L('Hoàn tiền', 'Cashback')}: ${money(p.refund)}</p>` : ''}
    <ul class="pc-specs">${quickSpecs(p)}</ul>
    <div class="pc-foot"><label class="pc-cmp"><input type="checkbox" data-compare="${p.id}" ${compare.includes(p.id) ? 'checked' : ''}> ${L('So sánh', 'Compare')}</label><button type="button" class="pc-cart" data-add="${p.id}" aria-label="${L('Thêm vào giỏ', 'Add to cart')}: ${esc(p.specs.model)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4H2V2h4.8l.9 2H21l-3.5 8H8.1l-.9 2H19v2H4l2.2-4.4L5.2 4Z"/></svg></button></div>
  </article>`;
}

const sectionTitle = (vi, en, tag = 'h2') => `<${tag} class="stitle"><span>${L(vi, en)}</span></${tag}>`;

function showrooms() {
  return `<section class="showrooms" id="showroom"><div class="wrap">
    <h2 class="sr-title">${L('Hệ thống showroom Thành Đạt Home', 'Thanh Dat Home showrooms')}</h2>
    <div class="sr-grid">${SHOWROOMS.map(s => `<article class="sr-card"><h3>${L(s[0], s[1])} <a class="sr-map" href="#" data-demo>${L('Bản đồ', 'Map')}</a></h3>
      <dl><div><dt>${L('Địa chỉ', 'Address')}</dt><dd>${s[2]}</dd></div><div><dt>${L('Điện thoại', 'Phone')}</dt><dd><a href="tel:${s[3].replace(/\./g, '')}">${s[3]}</a></dd></div><div><dt>${L('Mở cửa', 'Hours')}</dt><dd>${s[4]}</dd></div></dl></article>`).join('')}</div>
    <p class="sr-park"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11a2 2 0 0 1 2 2v5h-2v2h-3v-2H8v2H5v-2H3v-5a2 2 0 0 1 2-2Zm2.1 0h9.8l-1-3H8.1l-1 3ZM6.5 16a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/></svg>${L('Tất cả chi nhánh đều có chỗ đậu xe ô tô', 'Every branch has car parking')}</p>
  </div></section>`;
}

/* ---------- Trang chủ ---------- */
function renderHome() {
  const slides = BANNERS.map((b, i) => `<a class="slide${i ? '' : ' is-on'}" href="${leafUrl('bon-cau-1-khoi')}" aria-hidden="${i ? 'true' : 'false'}" ${i ? 'tabindex="-1"' : ''}><picture><source media="(max-width: 700px)" srcset="${BASE}assets/img/banner/${b[0]}-mb.webp"><img src="${BASE}assets/img/banner/${b[0]}-dt.webp" alt="${L(b[1], b[2])}" width="1080" height="360" ${i ? 'loading="lazy"' : ''}></picture></a>`).join('');
  $('#hero').innerHTML = `<div class="wrap hero-grid"><div class="hero-spacer" aria-hidden="true"></div>
    <div class="slider" aria-roledescription="carousel" aria-label="${L('Khuyến mãi', 'Promotions')}">
      <div class="slides">${slides}</div>
      <button class="sl-nav sl-prev" type="button" aria-label="${L('Ảnh trước', 'Previous')}">‹</button><button class="sl-nav sl-next" type="button" aria-label="${L('Ảnh sau', 'Next')}">›</button>
      <div class="sl-tabs" role="tablist">${BANNERS.map((b, i) => `<button type="button" role="tab" aria-selected="${!i}" data-slide="${i}">${L(b[1], b[2])}</button>`).join('')}</div>
    </div></div>`;
  let cur = 0, timer;
  const go = n => {
    cur = (n + BANNERS.length) % BANNERS.length;
    $$('.slide').forEach((s, i) => { s.classList.toggle('is-on', i === cur); s.setAttribute('aria-hidden', i !== cur); s.tabIndex = i === cur ? 0 : -1; });
    $$('.sl-tabs button').forEach((t, i) => t.setAttribute('aria-selected', i === cur));
  };
  const auto = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { clearInterval(timer); timer = setInterval(() => go(cur + 1), 5000); } };
  $('.sl-prev').onclick = () => { go(cur - 1); auto(); };
  $('.sl-next').onclick = () => { go(cur + 1); auto(); };
  $$('.sl-tabs button').forEach(b => { b.onclick = () => { go(+b.dataset.slide); auto(); }; });
  $('.slider').addEventListener('mouseenter', () => clearInterval(timer));
  $('.slider').addEventListener('mouseleave', auto);
  auto();

  $('#bestsellers').innerHTML = `<div class="wrap">${sectionTitle('Sản phẩm bán chạy', 'Best sellers')}
    <p class="sec-note">${L('Mỗi sản phẩm đều có bảng thông số, bản vẽ kích thước và tài liệu lắp đặt.', 'Every product comes with a spec sheet, dimension drawing and installation documents.')}</p>
    <div class="pgrid">${PRODUCTS.filter(p => p.hot).slice(0, 8).map(card).join('')}</div></div>`;

  $('#cat-sections').innerHTML = CATEGORIES.filter(c => c.tiles.length).map(c => `<section class="catsec" id="${c.id === 've-sinh' ? 'thuong-hieu' : c.id}"><div class="wrap">
    ${sectionTitle(c.vi, c.en)}
    <div class="tiles tiles-${c.tiles.length > 6 ? 8 : 6}">${c.tiles.map(t => `<a class="tile" href="${leafUrl(t[3] || t[0])}"><img src="${BASE}assets/img/cat/${t[0]}.webp" alt="" loading="lazy" width="284" height="284"><span>${L(t[1], t[2])}</span></a>`).join('')}</div>
    <div class="brandrow">${c.brands.map(b => `<a href="${leafUrl(Object.keys(LEAVES).find(k => LEAVES[k].parent === c.id))}"><img src="${BASE}assets/img/brand/${b}.webp" alt="${b}" loading="lazy" width="212" height="116"></a>`).join('')}</div>
  </div></section>`).join('');
  $('#showroom-wrap').innerHTML = showrooms();
}

/* ---------- Danh mục ---------- */
function renderCategory() {
  const qs = new URLSearchParams(location.search);
  const q = (qs.get('q') || '').trim().toLowerCase();
  const catId = q ? null : (qs.get('cat') || 'bon-cau-1-khoi');
  const leaf = LEAVES[catId];
  const parent = CATEGORIES.find(c => c.id === (leaf ? leaf.parent : catId));
  const tileName = CATEGORIES.flatMap(c => c.tiles).find(t => t[0] === catId || t[3] === catId);
  const title = q ? L('Kết quả tìm: ', 'Search: ') + qs.get('q') : leaf ? L(leaf.vi, leaf.en) : tileName ? L(tileName[1], tileName[2]) : parent ? L(parent.vi, parent.en) : L('Sản phẩm', 'Products');
  const all = q ? PRODUCTS.filter(p => (p.name + ' ' + p.nameEn + ' ' + p.specs.model).toLowerCase().includes(q)) : PRODUCTS.filter(p => p.cat === catId);
  document.title = title + ' – Thành Đạt Home';
  $('#crumb').innerHTML = `<a href="${url('index')}">${L('Trang chủ', 'Home')}</a>${parent ? `<a href="${leafUrl(catId)}">${L(parent.vi, parent.en)}</a>` : ''}<span aria-current="page">${esc(title)}</span>`;
  $('#cat-title').textContent = title;
  const brands = [...new Set(all.map(p => p.brand))];
  $('#subcats').innerHTML = brands.length > 1 ? brands.map(b => { const p = all.find(x => x.brand === b); return `<button type="button" class="subcat" data-brand="${b}" aria-pressed="false"><img src="${BASE + p.imgs[0]}" alt="" loading="lazy"><span>${esc(title)} ${BRANDS[b]}</span></button>`; }).join('') : '';
  const state = { brand: '', price: '', sort: 'hot', show: 24, specs: true };
  const prices = [['', L('Tất cả', 'All')], ['0-5', L('Dưới 5 triệu', 'Under 5M')], ['5-10', L('5 – 10 triệu', '5 – 10M')], ['10-', L('Trên 10 triệu', 'Over 10M')]];
  $('#filters').innerHTML = all.length ? `<div class="fgroup" role="group" aria-label="${L('Khoảng giá', 'Price range')}"><b>${L('Giá', 'Price')}:</b>${prices.map(p => `<button type="button" class="chip" data-price="${p[0]}" aria-pressed="${p[0] === ''}">${p[1]}</button>`).join('')}</div>
    <label class="spec-toggle"><input type="checkbox" id="spec-toggle" checked> ${L('Hiện thông số nhanh trên thẻ', 'Show key specs on cards')}</label>` : '';
  const draw = () => {
    let list = all.filter(p => (!state.brand || p.brand === state.brand) && (() => { if (!state.price) return true; const [a, b] = state.price.split('-').map(Number); return p.price >= a * 1e6 && (!b || p.price < b * 1e6); })());
    if (state.sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'desc') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'new') list.reverse();
    if (state.sort === 'hot') list.sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));
    $('#count').textContent = list.length + ' ' + L('sản phẩm', 'products');
    $('#plist').classList.toggle('hide-specs', !state.specs);
    $('#plist').innerHTML = list.length ? list.slice(0, state.show).map(card).join('')
      : `<div class="empty"><p><b>${L('Chưa có sản phẩm phù hợp.', 'No matching products.')}</b> ${all.length ? L('Thử bỏ bớt bộ lọc.', 'Try removing a filter.') : L('Danh mục này đang được cập nhật trong bản demo.', 'This category is not filled in the demo yet.')}</p><a class="btn btn-orange" href="${leafUrl('bon-cau-1-khoi')}">${L('Xem bồn cầu 1 khối', 'See one-piece toilets')}</a></div>`;
  };
  $('#subcats').addEventListener('click', e => { const b = e.target.closest('[data-brand]'); if (!b) return; state.brand = state.brand === b.dataset.brand ? '' : b.dataset.brand; $$('.subcat').forEach(x => x.setAttribute('aria-pressed', x.dataset.brand === state.brand)); draw(); });
  $('#filters').addEventListener('click', e => { const b = e.target.closest('[data-price]'); if (!b) return; state.price = b.dataset.price; $$('[data-price]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  $('#filters').addEventListener('change', e => { if (e.target.id === 'spec-toggle') { state.specs = e.target.checked; draw(); } });
  $$('[data-sort]').forEach(b => b.addEventListener('click', () => { state.sort = b.dataset.sort; $$('[data-sort]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  $('#show').addEventListener('change', e => { state.show = +e.target.value; draw(); });
  draw();
  $('#showroom-wrap').innerHTML = showrooms();
}

/* ---------- Chi tiết sản phẩm ---------- */
function specTable(p) {
  const groups = {};
  Object.entries(p.specs).forEach(([k, v]) => { (groups[SPEC_LABELS[k][0]] ||= []).push([k, v]); });
  return Object.keys(SPEC_GROUPS).filter(gk => groups[gk]).map(gk => `<tbody><tr class="sg"><th colspan="2" scope="colgroup">${L(...SPEC_GROUPS[gk])}</th></tr>${groups[gk].map(([k, v]) => `<tr><th scope="row">${L(SPEC_LABELS[k][1], SPEC_LABELS[k][2])}</th><td>${esc(val(v))}</td></tr>`).join('')}</tbody>`).join('');
}

function renderProduct() {
  const p = byId(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
  const leaf = LEAVES[p.cat], parent = CATEGORIES.find(c => c.id === leaf.parent);
  document.title = pname(p) + ' – Thành Đạt Home';
  $('#crumb').innerHTML = `<a href="${url('index')}">${L('Trang chủ', 'Home')}</a><a href="${leafUrl(p.cat)}">${L(parent.vi, parent.en)}</a><a href="${leafUrl(p.cat)}">${L(leaf.vi, leaf.en)}</a><span aria-current="page">${esc(pname(p))}</span>`;
  const imgs = p.imgs;
  const variants = p.variants ? `<div class="variants" role="group" aria-label="${L('Phiên bản', 'Variant')}">${p.variants.map((v, i) => `<button type="button" class="variant" aria-pressed="${!!v[2]}" data-vprice="${v[1]}"><b>${v[0]}</b>${money(v[1])}</button>`).join('')}</div>` : '';
  const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id);
  const extra = PRODUCTS.filter(x => x.cat !== p.cat && LEAVES[x.cat].parent === leaf.parent).slice(0, 3);
  const buy = (extra.length ? extra : PRODUCTS.filter(x => x.cat !== p.cat && x.hot)).slice(0, 3);
  const docs = DOCS_DEFAULT.map(d => [L(d[0], d[1]) + ' ' + p.specs.model, d[2]]);
  $('#pd').innerHTML = `
  <div class="pd-top">
    <div class="gallery">
      <div class="g-main">${p.hot ? `<span class="badge-hot">${L('Bán chạy', 'Best seller')}</span>` : ''}${p.old ? `<span class="g-off">-${pct(p)}%</span>` : ''}
        <img id="g-img" src="${BASE + imgs[0]}" alt="${esc(pname(p))}" width="800" height="800">
        ${imgs.length > 1 ? `<button class="g-next" type="button" aria-label="${L('Ảnh tiếp theo', 'Next image')}">›</button>` : ''}</div>
      ${imgs.length > 1 ? `<div class="g-thumbs">${imgs.map((s, i) => `<button type="button" data-g="${i}" aria-pressed="${!i}" aria-label="${L('Ảnh', 'Image')} ${i + 1}"><img src="${BASE + s}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>
    <div class="pd-info">
      <h1>${esc(pname(p))}</h1>
      ${variants}
      <div class="pd-meta"><dl><div><dt>${L('Mã sản phẩm', 'Model')}:</dt><dd>${p.specs.model}</dd></div><div><dt>${L('Tình trạng', 'Status')}:</dt><dd>${L('Còn hàng', 'In stock')}</dd></div><div><dt>${L('Đánh giá', 'Rating')}:</dt><dd><span class="stars" aria-hidden="true">★★★★★</span> ${p.rating}/5 (${p.reviews})</dd></div></dl>${brandMark(p)}</div>
      <div class="pricebox">${p.old ? `<p>${L('Giá thị trường', 'List price')}: <s>${money(p.old)}</s></p>` : ''}<p class="pb-now"><b id="pb-price">${money(p.price)}</b> <i>${L('(liên hệ để có giá tốt hơn)', '(call for a better price)')}</i></p>${p.refund ? `<p class="pb-extra">${L('Giảm thêm', 'Extra discount')}: <b>${money(p.refund)}</b></p>` : ''}</div>
      <div class="pd-actions">
        <label for="qty">${L('Số lượng', 'Qty')}</label><input id="qty" type="number" min="1" max="999" value="1" inputmode="numeric">
        <button type="button" class="btn btn-orange btn-lg" id="buy-now">${L('Đặt hàng', 'Order now')}</button>
        <button type="button" class="btn btn-grey btn-lg" id="add-cart">${L('Thêm vào giỏ', 'Add to cart')}</button>
      </div>
      <div class="pd-actions2">
        <button type="button" class="btn btn-line" id="open-quote">${L('Yêu cầu báo giá số lượng', 'Request a volume quote')}</button>
        <label class="btn btn-line pc-cmp"><input type="checkbox" data-compare="${p.id}" ${compare.includes(p.id) ? 'checked' : ''}> ${L('Thêm vào so sánh', 'Add to compare')}</label>
      </div>
      <table class="branch-table"><caption class="sr-only">${L('Showroom có hàng', 'Stock at showrooms')}</caption><tbody>${SHOWROOMS.slice(0, 5).map(s => `<tr><th scope="row">${L(s[0], s[1]).replace('Thành Đạt ', '').replace('Thanh Dat ', '')}</th><td><a href="tel:${s[3].replace(/\./g, '')}">${s[3]}</a></td><td>${s[2]}</td></tr>`).join('')}</tbody></table>
      <ul class="pd-perks"><li><img src="${BASE}assets/img/icon/feature-1.png" alt="">${L('Giao hàng trong ngày', 'Same-day delivery')}</li><li><img src="${BASE}assets/img/icon/feature-2.png" alt="">${L('Đảm bảo 100% chính hãng', '100% genuine')}</li><li><img src="${BASE}assets/img/icon/feature-3.png" alt="">${L('Dịch vụ lắp đặt chuẩn', 'Proper installation')}</li><li><img src="${BASE}assets/img/icon/feature-4.png" alt="">${L('Cam kết giá tốt', 'Best price promise')}</li></ul>
    </div>
  </div>

  <nav class="pd-tabs" aria-label="${L('Nội dung sản phẩm', 'Product sections')}"><div class="wrap-in">
    <a href="#thong-so">${L('Thông số kỹ thuật', 'Specifications')}</a>${p.features ? `<a href="#tinh-nang">${L('Tính năng', 'Features')}</a>` : ''}${p.drawing ? `<a href="#ban-ve">${L('Bản vẽ kích thước', 'Dimension drawing')}</a>` : ''}<a href="#tai-lieu">${L('Tài liệu', 'Documents')}</a><a href="#danh-gia">${L('Đánh giá', 'Reviews')}</a>
  </div></nav>

  <div class="pd-body">
    <div class="pd-main">
      <section class="box" id="thong-so"><h2 class="btitle"><span>${L('Thông số kỹ thuật', 'Specifications')}</span></h2>
        <div class="spec-tools"><p>${L('Thông số theo nhà sản xuất', 'Manufacturer data')} · ${p.specs.model}</p><button type="button" class="link-btn" id="print-spec">${L('In / lưu PDF bảng thông số', 'Print / save spec as PDF')}</button></div>
        <table class="spec">${specTable(p)}</table>
        ${p.lite ? `<p class="spec-note">${L('Bản demo mới nhập thông số rút gọn cho mẫu này. Xem mẫu đầy đủ tại', 'This demo item has short specs only. See a full sheet at')} <a href="${url('san-pham', 'id=ms885dt8')}">TOTO MS885DT8</a>.</p>` : ''}
      </section>
      ${p.features ? `<section class="box" id="tinh-nang"><h2 class="btitle"><span>${L('Tính năng nổi bật', 'Key features')}</span></h2><ul class="ticks">${p.features.map(f => `<li>${L(f[0], f[1])}</li>`).join('')}</ul>
        ${p.includes ? `<h3>${L('Bộ sản phẩm gồm', 'In the box')}</h3><ul class="dots">${p.includes.map(f => `<li>${L(f[0], f[1])}</li>`).join('')}</ul>` : ''}</section>` : ''}
      ${p.drawing ? `<section class="box" id="ban-ve"><h2 class="btitle"><span>${L('Bản vẽ kích thước', 'Dimension drawing')}</span></h2><a class="drawing" href="${BASE + p.drawing}" target="_blank" rel="noopener"><img src="${BASE + p.drawing}" alt="${L('Bản vẽ kích thước', 'Dimension drawing')} ${p.specs.model}" loading="lazy"><span>${L('Mở ảnh lớn', 'Open full size')}</span></a></section>` : ''}
      <section class="box" id="hoi-dap"><h2 class="btitle"><span>${L('Câu hỏi thường gặp', 'FAQ')}</span></h2>
        ${[[L('Giá đã gồm lắp đặt chưa?', 'Is installation included?'), L('Giá chưa gồm lắp đặt. Nội thành TP.HCM và Hà Nội có phí lắp cố định, báo trước khi giao.', 'No. Fixed installation fees apply in HCMC and Hanoi, quoted before delivery.')],
           [L('Thông số trên trang lấy từ đâu?', 'Where do the specs come from?'), L('Từ catalog và phiếu kỹ thuật của hãng. Khi hãng cập nhật model, chúng tôi sửa bảng trong 48 giờ.', 'From the maker’s catalogue and data sheet, updated within 48 hours of a model change.')],
           [L('Nhà thầu có giá riêng không?', 'Do contractors get special pricing?'), L('Có. Gửi danh sách vật tư qua nút “Yêu cầu báo giá”, chúng tôi trả báo giá trong ngày làm việc.', 'Yes. Send your bill of materials via “Request a quote” for a same-day reply.')],
           [L('Bảo hành tính thế nào?', 'How does warranty work?'), L('Bảo hành chính hãng theo phiếu đi kèm; Thành Đạt tiếp nhận và xử lý thay khách.', 'Official maker warranty; we handle claims for you.')]].map(f => `<details class="faq"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}
      </section>
    </div>
    <aside class="pd-side">
      <section class="box" id="tai-lieu"><h2 class="btitle"><span>${L('Tài liệu đính kèm', 'Documents')}</span></h2>
        <ul class="docs">${docs.map(d => `<li><a href="#" data-demo><i aria-hidden="true">↗</i><span>${d[0]}</span><small>${d[1]}</small></a></li>`).join('')}</ul></section>
      <section class="box"><h2 class="btitle"><span>${L('Sản phẩm mua kèm', 'Bought together')}</span></h2>
        <div class="mini-grid">${buy.map(x => `<a class="mini" href="${url('san-pham', 'id=' + x.id)}"><img src="${BASE + x.imgs[0]}" alt="" loading="lazy"><span>${esc(pname(x))}</span><b>${money(x.price)}</b></a>`).join('')}</div></section>
      <section class="box" id="danh-gia"><h2 class="btitle"><span>${L('Đánh giá', 'Reviews')}</span></h2>
        <div class="rv-sum"><p class="rv-score"><b>${p.rating}</b>/5<span class="stars" aria-hidden="true">★★★★★</span></p><div><p>${L('Bạn đã dùng sản phẩm này?', 'Used this product?')}</p><button type="button" class="btn btn-orange" data-demo>${L('Viết đánh giá', 'Write a review')}</button></div></div>
        ${[['Lâm Khánh', '17/09/2026', L('Hàng chuẩn, giao và lắp tận nhà rất gọn.', 'Genuine item, delivered and installed neatly.')], ['Thảo', '10/02/2026', L('Thông số ghi đúng với hàng thực tế, đo lắp không bị lệch.', 'Specs matched the real item; fitting was spot on.')], ['Hùng', '30/05/2026', L('Nhân viên tư vấn kỹ về tâm xả trước khi giao.', 'Staff checked the rough-in with me before delivery.')]].map(r => `<article class="rv"><header><b>${r[0]}</b><span class="stars" aria-hidden="true">★★★★★</span><time>${r[1]}</time></header><p>${r[2]}</p></article>`).join('')}
      </section>
    </aside>
  </div>
  ${related.length ? `<section class="related">${sectionTitle('Sản phẩm cùng loại', 'Similar products')}<div class="pgrid pgrid-row">${related.slice(0, 8).map(card).join('')}</div></section>` : ''}`;

  // Thư viện ảnh
  let gi = 0;
  const show = i => { gi = (i + imgs.length) % imgs.length; $('#g-img').src = BASE + imgs[gi]; $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === gi)); };
  $$('[data-g]').forEach(b => { b.onclick = () => show(+b.dataset.g); });
  $('.g-next') && ($('.g-next').onclick = () => show(gi + 1));
  $$('.variant').forEach(b => { b.onclick = () => { $$('.variant').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#pb-price').textContent = money(+b.dataset.vprice); }; });
  const qty = () => Math.max(1, Math.min(999, parseInt($('#qty').value, 10) || 1));
  $('#add-cart').onclick = () => addToCart(p.id, qty());
  $('#buy-now').onclick = () => { addToCart(p.id, qty()); location.href = url('gio-hang'); };
  $('#print-spec').onclick = () => { document.body.classList.add('print-spec'); print(); document.body.classList.remove('print-spec'); };
  const dlg = $('#quote');
  $('#quote-model').value = p.specs.model;
  $('#open-quote').onclick = () => dlg.showModal();
  $('#showroom-wrap').innerHTML = showrooms();
}

/* ---------- So sánh ---------- */
function renderCompare() {
  // Lần đầu mở trang: điền sẵn 4 bồn cầu để thấy bảng
  if (!compare.length && store.get('td-compare', null) === null) { compare = ['ms885dt8', 'ac919vrn', 'vf1862', 'v45m']; store.set('td-compare', compare); }
  const ps = compare.map(byId).filter(Boolean);
  const keys = Object.keys(SPEC_LABELS).filter(k => ps.some(p => p.specs[k]));
  const diffOnly = $('#diff-only').checked;
  const rows = Object.keys(SPEC_GROUPS).map(gk => {
    const ks = keys.filter(k => SPEC_LABELS[k][0] === gk).filter(k => { const vs = ps.map(p => (p.specs[k] ? val(p.specs[k]) : '—')); return !diffOnly || new Set(vs).size > 1; });
    if (!ks.length) return '';
    return `<tbody><tr class="sg"><th colspan="${ps.length + 1}" scope="colgroup">${L(...SPEC_GROUPS[gk])}</th></tr>${ks.map(k => { const vs = ps.map(p => (p.specs[k] ? val(p.specs[k]) : '—')); const diff = new Set(vs).size > 1; return `<tr class="${diff ? 'is-diff' : ''}"><th scope="row">${L(SPEC_LABELS[k][1], SPEC_LABELS[k][2])}</th>${vs.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`; }).join('')}</tbody>`;
  }).join('');
  $('#cmp-table').innerHTML = `<thead><tr><th scope="col" class="cmp-corner">${ps.length} ${L('sản phẩm', 'products')}</th>${ps.map(p => `<th scope="col"><div class="cmp-head"><button type="button" class="cmp-x" data-uncompare="${p.id}" aria-label="${L('Bỏ khỏi so sánh', 'Remove')} ${p.specs.model}">×</button><a href="${url('san-pham', 'id=' + p.id)}"><img src="${BASE + p.imgs[0]}" alt="" width="160" height="160"><span>${esc(pname(p))}</span></a><b>${money(p.price)}</b><button type="button" class="btn btn-orange" data-add="${p.id}">${L('Thêm vào giỏ', 'Add to cart')}</button></div></th>`).join('')}</tr></thead>${rows}`;
  const avail = PRODUCTS.filter(p => !compare.includes(p.id));
  $('#cmp-add').innerHTML = `<option value="">${L('+ Thêm sản phẩm để so sánh…', '+ Add a product…')}</option>` + Object.entries(LEAVES).map(([id, l]) => { const o = avail.filter(p => p.cat === id); return o.length ? `<optgroup label="${L(l.vi, l.en)}">${o.map(p => `<option value="${p.id}">${esc(pname(p))}</option>`).join('')}</optgroup>` : ''; }).join('');
  $('#cmp-add').disabled = compare.length >= 4;
  $('#cmp-empty').hidden = ps.length > 0;
  $('#cmp-table').hidden = !ps.length;
}

/* ---------- Giỏ hàng & báo giá ---------- */
function renderCart() {
  const box = $('#cart-items');
  const items = cart.filter(i => byId(i.id));
  const sum = items.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const refund = items.reduce((s, i) => s + (byId(i.id).refund || 0) * i.qty, 0);
  box.innerHTML = items.length ? `<table class="cart-table"><thead><tr><th scope="col">${L('Sản phẩm', 'Product')}</th><th scope="col">${L('Đơn giá', 'Unit price')}</th><th scope="col">${L('Số lượng', 'Qty')}</th><th scope="col">${L('Thành tiền', 'Subtotal')}</th><th scope="col"><span class="sr-only">${L('Xóa', 'Remove')}</span></th></tr></thead><tbody>
    ${items.map(i => { const p = byId(i.id); return `<tr><td data-label="${L('Sản phẩm', 'Product')}"><a class="ct-prod" href="${url('san-pham', 'id=' + p.id)}"><img src="${BASE + p.imgs[0]}" alt=""><span>${esc(pname(p))}<small>${p.specs.model}</small></span></a></td><td data-label="${L('Đơn giá', 'Unit price')}">${money(p.price)}</td>
      <td data-label="${L('Số lượng', 'Qty')}"><div class="qty"><button type="button" data-q="${p.id}" data-d="-1" aria-label="${L('Giảm', 'Decrease')}">−</button><output>${i.qty}</output><button type="button" data-q="${p.id}" data-d="1" aria-label="${L('Tăng', 'Increase')}">+</button></div></td>
      <td data-label="${L('Thành tiền', 'Subtotal')}"><b>${money(p.price * i.qty)}</b></td><td><button type="button" class="link-btn" data-rm="${p.id}">${L('Xóa', 'Remove')}</button></td></tr>`; }).join('')}
    </tbody></table>`
    : `<div class="empty"><p><b>${L('Giỏ hàng đang trống.', 'Your cart is empty.')}</b> ${L('Bạn vẫn có thể gửi yêu cầu báo giá theo danh sách vật tư bên dưới.', 'You can still send a quote request with your materials list below.')}</p><a class="btn btn-orange" href="${leafUrl('bon-cau-1-khoi')}">${L('Xem sản phẩm', 'Browse products')}</a></div>`;
  $('#cart-sum').innerHTML = `<dl><div><dt>${L('Tạm tính', 'Subtotal')}</dt><dd>${money(sum)}</dd></div><div><dt>${L('Hoàn tiền dự kiến', 'Expected cashback')}</dt><dd>− ${money(refund)}</dd></div><div><dt>${L('Phí giao hàng', 'Delivery')}</dt><dd>${L('Báo khi xác nhận', 'Quoted on confirmation')}</dd></div><div class="total"><dt>${L('Tổng thanh toán', 'Total')}</dt><dd>${money(Math.max(0, sum - refund))}</dd></div></dl>`;
}

function bindCart() {
  $('#cart-items').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
    if (q) { const it = cart.find(i => i.id === q.dataset.q); it.qty = Math.max(1, it.qty + +q.dataset.d); }
    if (r) cart = cart.filter(i => i.id !== r.dataset.rm);
    if (q || r) { store.set('td-cart', cart); renderCart(); renderHeader(); bindHeader(); }
  });
  const f = $('#order-form');
  f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach(inp => {
      const bad = !inp.checkValidity();
      inp.setAttribute('aria-invalid', bad);
      const err = $('#' + inp.id + '-err');
      if (err) err.hidden = !bad;
      if (bad && ok) { inp.focus(); ok = false; }
    });
    if (!ok) return;
    const btn = e.submitter || $('button[type=submit]', f);
    btn.disabled = true;
    btn.dataset.label = btn.textContent;
    btn.textContent = L('Đang gửi…', 'Sending…');
    setTimeout(() => {
      btn.disabled = false; btn.textContent = btn.dataset.label;
      $('#form-ok').hidden = false;
      $('#form-ok').focus();
    }, 700);
  });
}

/* ---------- Dialog báo giá (trang sản phẩm) ---------- */
function bindQuote() {
  const dlg = $('#quote');
  if (!dlg) return;
  $$('[data-close]', dlg).forEach(b => { b.onclick = () => dlg.close(); });
  $('form', dlg).addEventListener('submit', e => {
    e.preventDefault();
    const ph = $('#qt-phone');
    const bad = !ph.checkValidity();
    ph.setAttribute('aria-invalid', bad);
    $('#qt-phone-err').hidden = !bad;
    if (bad) { ph.focus(); return; }
    dlg.close();
    toast(L('Đã ghi nhận yêu cầu (demo, không gửi đi).', 'Request noted (demo, nothing sent).'));
  });
}

/* ---------- Khởi chạy ---------- */
renderHeader();
bindHeader();
renderFooter();
if (PAGE === 'home') renderHome();
if (PAGE === 'category') renderCategory();
if (PAGE === 'product') { renderProduct(); bindQuote(); }
if (PAGE === 'compare') {
  renderCompare();
  $('#diff-only').addEventListener('change', renderCompare);
  $('#cmp-add').addEventListener('change', e => { if (e.target.value && toggleCompare(e.target.value)) renderCompare(); });
}
if (PAGE === 'cart') { renderCart(); bindCart(); }
