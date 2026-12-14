import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/chakra-petch/vietnamese-600.css';
import '@fontsource/chakra-petch/vietnamese-700.css';
import '@fontsource/chakra-petch/latin-600.css';
import '@fontsource/chakra-petch/latin-700.css';
import './style.css';
import {
  DATES, CALENDAR_SPECIAL, FISH, FISH_LORE, YUKIO_RANKS, SHOP, PASS_MISSIONS, PASS_LEVELS, PASS_HIGHLIGHT, ZONES,
  ITEMS, PLOTS, PARKOUR_PINS, MOBS, SPRITE, GIFT_MODELS, GIFT_SPRITE, GIFT_HOLO, GIFT_TOTAL, GIFT_SPOTS,
} from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
if (params.has('full')) document.documentElement.classList.add('full');
// công cụ kiểm tra: ?only=pass,cua-hang chỉ hiện các mục đó
if (params.get('only')) {
  document.documentElement.classList.add('only-mode');
  params.get('only').split(',').forEach((id) => document.getElementById(id)?.classList.add('only'));
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = new Intl.NumberFormat('vi-VN');

// ---- Chữ màu kiểu Minecraft: &#RRGGBB, &x&R&R&G&G&B&B, &0-&f, &l (đậm), &r ----
const LEGACY = {
  0: '#000000', 1: '#0000AA', 2: '#00AA00', 3: '#00AAAA', 4: '#AA0000', 5: '#AA00AA', 6: '#FFAA00', 7: '#AAAAAA',
  8: '#555555', 9: '#5555FF', a: '#55FF55', b: '#55FFFF', c: '#FF5555', d: '#FF55FF', e: '#FFFF55', f: '#FFFFFF',
};
function mc(text) {
  const frag = document.createDocumentFragment();
  let color = null;
  let bold = false;
  let buf = '';
  const flush = () => {
    if (!buf) return;
    const s = document.createElement('span');
    s.textContent = buf;
    if (color) s.style.color = color;
    if (bold) s.style.fontWeight = '700';
    frag.appendChild(s);
    buf = '';
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '&' && i + 1 < text.length) {
      const n = text[i + 1].toLowerCase();
      if (n === '#' && /^[0-9a-f]{6}$/i.test(text.slice(i + 2, i + 8))) {
        flush(); color = '#' + text.slice(i + 2, i + 8); bold = false; i += 7; continue;
      }
      if (n === 'x' && /^(&[0-9a-f]){6}$/i.test(text.slice(i + 2, i + 14))) {
        flush(); color = '#' + text.slice(i + 2, i + 14).replace(/&/g, ''); bold = false; i += 13; continue;
      }
      if (LEGACY[n]) { flush(); color = LEGACY[n]; bold = false; i += 1; continue; }
      if (n === 'l') { flush(); bold = true; i += 1; continue; }
      if (n === 'r') { flush(); color = null; bold = false; i += 1; continue; }
      if ('kmno'.includes(n)) { i += 1; continue; }
    }
    buf += ch;
  }
  flush();
  return frag;
}
function mcEl(text, tag = 'span', cls = 'mc') {
  const el = document.createElement(tag);
  el.className = cls;
  el.appendChild(mc(text));
  return el;
}
$$('[data-mc]').forEach((el) => el.appendChild(mc(el.dataset.mc)));

// ---- Sao chép IP / lệnh ----
const toast = $('[data-toast]');
let toastTimer;
function say(msg) {
  toast.textContent = msg;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const v = b.dataset.copy;
  try {
    await navigator.clipboard.writeText(v);
    say(`Đã sao chép ${v}`);
  } catch {
    say(`Chép tay giúp mình: ${v}`);
  }
});

// ---- Đồng hồ đếm ngược ----
const T = { start: Date.parse(DATES.start), end: Date.parse(DATES.end), shop: Date.parse(DATES.shopClose) };
const cLabel = $('[data-count-label]');
const cBox = $('[data-count]');
const pad = (n) => String(n).padStart(2, '0');
function nextBoss(now) {
  // 21:30 giờ Việt Nam (UTC+7) = 14:30 UTC
  const d = new Date(now);
  const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), DATES.bossHour - 7, DATES.bossMinute);
  return t > now ? t : t + 86400000;
}
const bossEl = $('[data-boss]');
function tick() {
  const now = Date.now();
  let target = null;
  let label = '';
  if (now < T.start) { target = T.start; label = 'Sự kiện mở sau'; }
  else if (now < T.end) { target = T.end; label = 'Sự kiện kết thúc sau'; }
  else if (now < T.shop) { target = T.shop; label = 'Cửa hàng đóng sau'; }
  if (target) {
    const s = Math.floor((target - now) / 1000);
    cLabel.textContent = label;
    $('[data-d]', cBox).textContent = Math.floor(s / 86400);
    $('[data-h]', cBox).textContent = pad(Math.floor((s % 86400) / 3600));
    $('[data-m]', cBox).textContent = pad(Math.floor((s % 3600) / 60));
    $('[data-s]', cBox).textContent = pad(s % 60);
  } else {
    cLabel.textContent = 'Sự kiện đã kết thúc. Hẹn gặp lại mùa sau!';
    cBox.hidden = true;
  }
  if (bossEl) {
    const b = Math.floor((nextBoss(now) - now) / 1000);
    bossEl.textContent = `${pad(Math.floor(b / 3600))}:${pad(Math.floor((b % 3600) / 60))}:${pad(b % 60)}`;
  }
}
tick();
setInterval(tick, 1000);


// ---- Lịch Quà Noel (14/12 - 04/01) ----
const cal = $('[data-cal]');
if (cal) {
  const todayVN = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const end = Date.parse(DATES.calendarTo + 'T00:00:00Z');
  for (let t = Date.parse(DATES.calendarFrom + 'T00:00:00Z'); t <= end; t += 86400000) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const [, m, d] = iso.split('-');
    const extra = CALENDAR_SPECIAL[iso];
    const li = document.createElement('li');
    li.className = 'cal-day' + (extra ? ' special' : '') + (iso === todayVN ? ' today' : '') + (iso < todayVN ? ' past' : '');
    li.innerHTML = `<span class="cal-date">${d}/${m}</span><span class="cal-gift">1 Bông Tuyết${extra ? '<br>+ ' + extra.join('<br>+ ') : ''}</span>`;
    if (iso === todayVN) li.setAttribute('aria-current', 'date');
    cal.appendChild(li);
  }
}

// ---- Khung vật phẩm kiểu Minecraft (tên + lore đúng màu trong game) ----
// Hình vật phẩm tự vẽ (không dùng texture của Mojang)
const ICONS = {
  snow: ['....aaaa....', '..aabbbbaa..', '.abbccbbbba.', '.abccbbbbba.', 'abbcbbbbbbda', 'abbbbbbbbbda',
    'abbbbbbbbdda', 'abbbbbbbddda', '.abbbbbddda.', '.adbbdddda..', '..aaddddaa..', '....aaaa....'],
  star: ['.....a......', '.....b......', '....abc.....', '....bcb.....', '.aabbcccbaa.', 'abbcccccccba',
    '.aabbcccbaa.', '....bcb.....', '....abc.....', '.....b......', '.....a......', '............'],
  fish: ['............', '..........a.', '...aaaa..ab.', '..abbbba.bb.', '.abcbbbbabb.', 'abbbbbbbbbb.',
    'abbbbbbbbbb.', '.abbbbbbabb.', '..abbbba.bb.', '...aaaa..ab.', '..........a.', '............'],
};
const ICON_COL = {
  snow: { a: '#5f7f9e', b: '#f4fbff', c: '#ffffff', d: '#b9d8ee' },
  star: { a: '#b8860b', b: '#ffd166', c: '#fff6c9' },
};
function iconSVG(kind, color) {
  const g = ICONS[kind];
  const pal = ICON_COL[kind] || { a: '#1b2a44', b: color || '#9fd8ff', c: '#ffffff' };
  let r = '';
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[ch]}"/>`; }));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
function tipBox({ name, lore = [], icon, iconColor, glint }) {
  const box = document.createElement('div');
  box.className = 'tip-box';
  if (icon) {
    const ic = document.createElement('div');
    ic.className = 'tip-icon' + (glint ? ' glint' : '');
    ic.innerHTML = iconSVG(icon, iconColor);
    box.appendChild(ic);
  }
  const txt = document.createElement('div');
  txt.className = 'tip-text';
  txt.appendChild(mcEl(name, 'p', 'tip-name'));
  lore.forEach((l) => txt.appendChild(l ? mcEl(l, 'p', 'tip-line') : Object.assign(document.createElement('p'), { className: 'tip-gap' })));
  box.appendChild(txt);
  return box;
}
$$('[data-item]').forEach((el) => el.appendChild(tipBox(ITEMS[el.dataset.item])));

// Khung nổi khi rê chuột / bấm vào tên (cá...)
const pop = $('[data-tip-pop]');
const tipData = [];
let popFor = null;
function showPop(btn) {
  pop.replaceChildren(tipBox(tipData[+btn.dataset.tipI]));
  pop.hidden = false;
  const r = btn.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  let x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left));
  let y = r.bottom + 6;
  if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 6);
  pop.style.left = x + 'px';
  pop.style.top = y + 'px';
  popFor = btn;
  btn.setAttribute('aria-expanded', 'true');
}
function hidePop() {
  pop.hidden = true;
  popFor?.setAttribute('aria-expanded', 'false');
  popFor = null;
}
function tipButton(data, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tip-btn ' + cls;
  b.dataset.tipI = String(tipData.push(data) - 1);
  b.setAttribute('aria-expanded', 'false');
  b.appendChild(mc(data.name));
  b.addEventListener('mouseenter', () => showPop(b));
  b.addEventListener('mouseleave', () => { if (popFor === b && !b.matches(':focus-visible')) hidePop(); });
  b.addEventListener('focus', () => showPop(b));
  b.addEventListener('blur', () => popFor === b && hidePop());
  b.addEventListener('click', () => (popFor === b && !pop.hidden ? hidePop() : showPop(b)));
  return b;
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePop(); });
window.addEventListener('scroll', () => popFor && hidePop(), { passive: true });

// ---- Bảng cá, boss ----
const fishBody = $('[data-fish]');
FISH.forEach((f) => {
  const tr = document.createElement('tr');
  const cell = document.createElement('td');
  const lore = FISH_LORE.map((l) => l.replace('%rarity%', f.rarity));
  cell.append(tipButton({ name: f.name, lore, icon: 'fish', iconColor: f.name.slice(1, 8).replace('#', '#') }, 'fish-name'), mcEl(f.rarity, 'span', 'sub'));
  tr.appendChild(cell);
  for (const v of [String(f.moves), f.reward]) { const c = document.createElement('td'); c.textContent = v; tr.appendChild(c); }
  fishBody.appendChild(tr);
});
const yk = $('[data-yukio]');
YUKIO_RANKS.forEach((r) => {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${r.rank}${r.note ? `<span class="sub">${r.note}</span>` : ''}</td>`
    + `<td><b class="snow">${r.snow}</b></td><td>${r.stars ? `<b class="star">${r.stars}</b>` : '<span class="dim">-</span>'}</td>`;
  yk.appendChild(tr);
});

// ---- Battle Pass ----
const track = $('[data-track]');
PASS_LEVELS.forEach(([free, prem], i) => {
  const lv = i + 1;
  const li = document.createElement('li');
  li.className = 'lv' + (PASS_HIGHLIGHT.includes(lv) ? ' big' : '');
  const head = document.createElement('p');
  head.className = 'lv-n';
  head.textContent = `Cấp ${lv}`;
  li.appendChild(head);
  for (const [txt, cls] of [[free, 'free'], [prem, 'prem']]) {
    const box = document.createElement('div');
    box.className = 'lv-r ' + cls;
    const [name, ...lore] = txt.split('|');
    box.appendChild(mcEl(name, 'p', 'lv-name'));
    lore.forEach((l) => box.appendChild(mcEl(l, 'p', 'lv-lore')));
    li.appendChild(box);
  }
  track.appendChild(li);
});
const ms = $('[data-missions]');
PASS_MISSIONS.forEach((g) => {
  const col = document.createElement('div');
  const h = document.createElement('h3');
  h.textContent = g.group;
  col.appendChild(h);
  const ul = document.createElement('ul');
  g.items.forEach((t) => { const li = document.createElement('li'); li.appendChild(mc(t)); ul.appendChild(li); });
  col.appendChild(ul);
  ms.appendChild(col);
});

// ---- Cửa hàng: khung giống trong game + giá ----
const shop = $('[data-shop]');
SHOP.forEach((it) => {
  const card = document.createElement('article');
  card.className = 'item' + (it.tag ? ' item-' + it.tag : '');
  card.appendChild(tipBox({ name: it.name, lore: it.lore }));
  const foot = document.createElement('div');
  foot.className = 'item-foot';
  foot.innerHTML = `<p class="item-price"><b class="snow">${fmt.format(it.snow)} Bông Tuyết</b>${it.stars ? ` + <b class="star">${it.stars} Ngôi Sao</b>` : ''}</p>`
    + `<p class="item-limit">Đổi tối đa ${it.limit} lần</p>`;
  card.appendChild(foot);
  shop.appendChild(card);
});

// ---- Ảnh trong game: có file /shots/<tên>.webp thì hiện, chưa có thì hiện khung chờ ----
$$('figure.shot').forEach((fig) => {
  const img = new Image();
  img.alt = fig.querySelector('figcaption')?.textContent || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.width = 960;
  img.height = 540;
  // ảnh phải nằm trong trang thì trình duyệt mới tải (loading=lazy bỏ qua ảnh chưa gắn vào trang)
  img.onload = () => fig.classList.add('has-img');
  img.onerror = () => { img.remove(); fig.classList.add('wait'); };
  img.src = `/shots/${fig.dataset.shot}.webp`;
  fig.prepend(img);
});

// ---- Hình xoay 360 độ (ảnh ghép nhiều góc, kéo để xoay) ----
const near = new IntersectionObserver((entries) => entries.forEach((en) => en.target._spin?.visible(en.isIntersecting)), { rootMargin: '200px' });
function spinner(file, { frames, cols, label, tag = [], holo = [], small = false, fit: fitBox = false }) {
  const el = document.createElement('div');
  el.className = 'spin' + (small ? ' spin-small' : '');
  const fig = document.createElement('div');
  fig.className = 'spin-fig' + (fitBox ? ' fit' : '');
  fig.tabIndex = small ? -1 : 0;
  fig.setAttribute('role', 'img');
  fig.setAttribute('aria-label', `${label}. Kéo sang trái phải hoặc dùng phím mũi tên để xoay.`);
  const lines = [...holo, ...tag];
  if (lines.length) {
    const t = document.createElement('div');
    t.className = holo.length ? 'spin-holo' : 'spin-tag';
    lines.forEach((l) => t.appendChild(mcEl(l, 'p')));
    el.appendChild(t);
  }
  const img = document.createElement('div');
  img.className = 'spin-img';
  fig.appendChild(img);
  el.appendChild(fig);
  if (!small) {
    const h = document.createElement('p');
    h.className = 'spin-hint';
    h.textContent = 'Kéo để xoay';
    fig.appendChild(h);
  }
  const rows = Math.ceil(frames / cols);
  let i = 0, loaded = false, ratio = 1;
  const set = (k) => {
    i = ((Math.round(k) % frames) + frames) % frames;
    const c = i % cols, r = Math.floor(i / cols);
    img.style.backgroundPosition = `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${rows > 1 ? (r / (rows - 1)) * 100 : 0}%`;
  };
  // khung có chiều cao cố định (thẻ quái): thu ảnh vừa khít khung, không tràn ra ngoài
  const fit = () => {
    const w = fig.clientWidth, h = fig.clientHeight;
    if (!fit.on || !w || !h) return;
    const [iw, ih] = w / h > ratio ? [h * ratio, h] : [w, w / ratio];
    img.style.width = iw + 'px';
    img.style.height = ih + 'px';
  };
  const load = () => {
    if (loaded) return;
    loaded = true;
    const im = new Image();
    im.onload = () => {
      ratio = (im.naturalWidth / cols) / (im.naturalHeight / rows);
      fit.on = getComputedStyle(fig).height !== 'auto' && fig.classList.contains('fit');
      if (fit.on) { fit(); new ResizeObserver(fit).observe(fig); } else img.style.aspectRatio = String(ratio);
      img.style.backgroundImage = `url(${im.src})`;
      img.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
      el.classList.add('ready');
      set(i);
    };
    im.src = `/img/xoay/${file}.webp`;
  };
  // không tự xoay: người xem kéo mới xoay
  el._spin = { visible: (v) => { if (v) load(); }, set, load };
  // kéo: mỗi 1/frames chiều rộng = 1 khung
  let sx = 0, si = 0, drag = false;
  fig.addEventListener('pointerdown', (e) => {
    drag = true; sx = e.clientX; si = i;
    fig.setPointerCapture(e.pointerId);
    el.classList.add('used');
  });
  fig.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const step = Math.max(6, fig.clientWidth / frames * 0.9);
    set(si - (e.clientX - sx) / step);
  });
  const up = () => { drag = false; };
  fig.addEventListener('pointerup', up);
  fig.addEventListener('pointercancel', up);
  fig.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      set(i + (e.key === 'ArrowLeft' ? 1 : -1));
        el.classList.add('used');
    }
  });
  near.observe(el);
  return el;
}

// Quái và boss
$$('[data-mobs]').forEach((box) => {
  const kind = box.dataset.mobs;
  MOBS.filter((m) => m.where === kind).forEach((m) => {
    const card = document.createElement('div');
    card.className = 'mob' + (m.boss ? ' mob-boss' : '');
    card.appendChild(spinner(m.id, { ...SPRITE, fit: true, label: `Hình 3D ${m.name.replace(/&#?[0-9a-fA-F]{0,6}/g, '')}`, tag: [m.name] }));
    const info = document.createElement('div');
    info.className = 'mob-info';
    const hp = document.createElement('p');
    hp.className = 'mob-hp';
    hp.textContent = `${fmt.format(m.hp)} máu`;
    const does = document.createElement('p');
    does.className = 'mob-does';
    does.textContent = m.does;
    info.append(hp, does);
    card.appendChild(info);
    box.appendChild(card);
  });
});

// Hộp Quà Rơi: 6 kiểu hộp, hộp lớn có chữ nổi như trong game
const giftMain = $('[data-gift-main]');
const giftList = $('[data-gift-list]');
if (giftMain) {
  const showGift = (id) => {
    giftMain.replaceChildren(spinner(id, { ...GIFT_SPRITE, label: 'Hình 3D Hộp Quà Rơi', holo: GIFT_HOLO }));
    $$('button', giftList).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gift === id)));
  };
  GIFT_MODELS.forEach((id, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.gift = id;
    b.setAttribute('aria-label', `Kiểu hộp ${k + 1}`);
    b.appendChild(spinner(id, { ...GIFT_SPRITE, label: `Kiểu hộp ${k + 1}`, small: true }));
    b.addEventListener('click', () => showGift(id));
    giftList.appendChild(b);
  });
  showGift(GIFT_MODELS[0]);
}

// ---- Bản đồ bãi farm Thung Lũng Tuyết (bấm từng bãi) ----
const farmMap = $('[data-farm-map]');
const farmInfo = $('[data-farm-info]');
const GOB = MOBS.filter((m) => m.where === 'farm');
function plotInfo(p) {
  const wrap = document.createElement('div');
  const h = document.createElement('h4');
  h.textContent = p.boss ? 'Bãi Thủ Lĩnh Yêu Tinh' : p.label;
  const n = document.createElement('p');
  n.className = 'note';
  n.textContent = p.note;
  wrap.append(h, n);
  if (p.boss) {
    const t = document.createElement('p');
    t.innerHTML = '<span class="mc" style="color:#7CFC9A">Thủ Lĩnh Yêu Tinh</span> ra ngẫu nhiên mỗi 2 - 4 giờ, kèm Yêu Tinh đánh cùng. Xem giờ ra trong <code translate="no">/noel</code>.';
    wrap.appendChild(t);
  } else {
    const groups = [['Hay gặp', [0]], ['Thỉnh thoảng', [1, 2]], ['Ít gặp', [3, 4]]];
    const dl = document.createElement('dl');
    dl.className = 'plot-mobs';
    groups.forEach(([k, ids]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      ids.forEach((x, j) => { if (j) dd.append(', '); dd.appendChild(mcEl(GOB[x].name.replace('Yêu Tinh ', ''))); });
      d.append(dt, dd);
      dl.appendChild(d);
    });
    const t = document.createElement('p');
    t.className = 'note';
    t.textContent = 'Có người đứng gần thì quái mới ra. Tối đa 5 con một lúc, hạ xong 20 giây sau ra thêm.';
    wrap.append(dl, t);
  }
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'btn btn-small';
  go.textContent = 'Xem bãi này trên bản đồ 3D';
  go.addEventListener('click', () => openPlot3D(p));
  wrap.appendChild(go);
  return wrap;
}
function pickPlot(p) {
  $$('.plot', farmMap).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plot === p.id)));
  farmInfo.replaceChildren(plotInfo(p));
}
if (farmMap) {
  PLOTS.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'plot' + (p.boss ? ' plot-boss' : '');
    b.dataset.plot = p.id;
    b.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%`;
    b.innerHTML = `<span>${p.label}</span>`;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pickPlot(p));
    farmMap.appendChild(b);
  });
  pickPlot(PLOTS[PLOTS.length - 1]);
}

// ---- Menu: đánh dấu mục đang xem ----
const links = new Map($$('.nav a').map((a) => [a.getAttribute('href').slice(1), a]));
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      links.forEach((a) => a.removeAttribute('aria-current'));
      const a = links.get(en.target.id);
      if (a) {
        a.setAttribute('aria-current', 'true');
        a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
const top = $('.top');
const hero = $('.hero');
new IntersectionObserver(([en]) => top.classList.toggle('solid', !en.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe(hero);

// ---- Bản đồ 3D ----
const ZONE_DESC = {
  all: 'Cả 3 khu nằm chung 1 world. Bấm tên khu trên bản đồ để bay tới khu đó.',
  quangtruong: 'Nơi bắt đầu. Có Ông Già Noel để mở menu và trả Hộp Quà Rơi.',
  thunglung: 'Nơi kiếm Bông Tuyết chính mỗi ngày. Bấm biển tên bãi trên bản đồ để xem bãi đó.',
  boss: 'Boss Yukio ra mỗi tối 21:30. Gây càng nhiều sát thương, quà càng lớn.',
  parkour: 'Leo từ chân lên đỉnh cây thông qua 7 đoạn, có điểm lưu. Về đích lần đầu nhận 100 Xu.',
};
const viewer = $('[data-viewer]');
const canvas = $('.viewer-canvas');
const labels = $('[data-labels]');
const vInfo = $('[data-info]');
const hint = $('[data-hint]');
const hintText = $('[data-hint-text]');
const zoneBtns = $$('[data-zone]');
const coarse = matchMedia('(pointer: coarse)').matches;
const lowPower = matchMedia('(max-width: 760px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
let scene = null;
let pending = null;
let giftMode = false;
if (coarse) {
  hintText.textContent = 'Dùng các nút bên dưới để xoay. Bấm Toàn màn hình để xoay bằng ngón tay.';
  $('[data-how-drag]').textContent = 'Dùng nút Xoay trái, Xoay phải';
  $('[data-how-zoom]').innerHTML = 'Bấm <i>Toàn màn hình</i> để kéo bằng ngón tay';
}
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}
function isFull() { return viewer.classList.contains('is-full'); }
function setFull(on) {
  viewer.classList.toggle('is-full', on);
  document.documentElement.classList.toggle('lock', on);
  $('[data-full]').hidden = on;
  $('[data-close]').hidden = !on;
  if (scene) {
    scene.controls.enabled = !coarse || on;
    scene.controls.enableZoom = on || wheelOn;
  }
  canvas.style.touchAction = coarse && !on ? 'pan-y' : 'none';
  if (coarse) hintText.textContent = on ? 'Kéo 1 ngón để xoay, chụm 2 ngón để phóng to' : 'Dùng các nút bên dưới để xoay. Bấm Toàn màn hình để xoay bằng ngón tay.';
  if (on) { hint.classList.remove('gone'); $('[data-close]').focus(); } else $('[data-full]').focus();
}
$('[data-full]').addEventListener('click', () => { setFull(true); start3D(); });
$('[data-close]').addEventListener('click', () => setFull(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isFull()) setFull(false); });
// lăn chuột chỉ phóng to sau khi đã bấm vào bản đồ (để cuộn trang không bị kẹt)
let wheelOn = false;
canvas.addEventListener('pointerdown', () => {
  if (!wheelOn && !coarse) { wheelOn = true; if (scene) scene.controls.enableZoom = true; }
});
document.addEventListener('pointerdown', (e) => {
  if (wheelOn && !viewer.contains(e.target)) { wheelOn = false; if (scene && !isFull()) scene.controls.enableZoom = false; }
});

function label(text, x, y, z, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pin ' + cls;
  b.textContent = text;
  b._p = [x, y, z];
  b.addEventListener('click', onClick);
  labels.appendChild(b);
}
function buildLabels(id) {
  labels.replaceChildren();
  vInfo.hidden = true;
  if (id === 'all') {
    ZONES.all.labels.forEach(([zid, x, y, z]) => label(ZONES[zid].name, x, y, z, 'pin-zone', () => go(zid)));
  }
  if (id === 'thunglung') {
    PLOTS.forEach((p) => label(p.label, p.pos[0], p.pos[1] + 6, p.pos[2], p.boss ? 'pin-plot pin-boss' : 'pin-plot', () => {
      scene.focus(p.pos[0], p.pos[1], p.pos[2], p.boss ? 70 : 55);
      vInfo.replaceChildren(plotInfo(p));
      vInfo.lastChild.remove();
      vInfo.hidden = false;
    }));
  }
  if (id === 'parkour') {
    PARKOUR_PINS.forEach((p) => label(p.label, p.pos[0], p.pos[1] + p.up, p.pos[2], 'pin-plot pin-boss', () => {
      scene.focus(p.pos[0], p.pos[1], p.pos[2], p.dist);
      const h = document.createElement('h4');
      h.textContent = p.title;
      const t = document.createElement('p');
      t.textContent = p.text;
      vInfo.replaceChildren(h, t);
      vInfo.hidden = false;
    }));
  }
  if (giftMode && id !== 'parkour') {
    GIFT_SPOTS.forEach(([x, y, z], k) => label(String(k + 1), x + 0.5, y + 1.5, z + 0.5, 'pin-gift', () => scene.focus(x, y, z, 25)));
  }
}
function placeLabels() {
  for (const b of labels.children) {
    const s = scene.project(...b._p);
    if (!s || s[0] < -40 || s[1] < -20 || s[0] > canvas.clientWidth + 40 || s[1] > canvas.clientHeight + 20) { b.style.visibility = 'hidden'; continue; }
    b.style.visibility = '';
    b.style.transform = `translate(${s[0]}px, ${s[1]}px) translate(-50%, -100%)`;
  }
}

let busy = false;
async function go(id) {
  pending = id;
  zoneBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
  $('[data-zone-name]').textContent = ZONES[id].name;
  const warp = $('[data-zone-warp]');
  warp.textContent = ZONES[id].warp;
  warp.dataset.copy = ZONES[id].warp;
  warp.hidden = !ZONES[id].warp;
  $('[data-zone-desc]').textContent = ZONE_DESC[id];
  const thumb = $(`[data-zone="${id}"] img`);
  if (thumb && !scene) $('[data-poster]').src = thumb.src;
  if (!scene || busy) return;
  busy = true;
  viewer.classList.add('loading');
  try {
    while (pending) {
      const next = pending;
      pending = null;
      await scene.show(next);
      buildLabels(next);
    }
  } catch (err) {
    console.error(err);
    say('Không tải được bản đồ 3D, thử lại sau');
  }
  viewer.classList.remove('loading');
  viewer.classList.add('has3d');
  busy = false;
}
zoneBtns.forEach((b) => b.addEventListener('click', () => {
  go(b.dataset.zone);
  start3D();
  if (matchMedia('(max-width: 900px)').matches) viewer.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
}));
$$('[data-act]').forEach((b) => b.addEventListener('click', () => {
  if (!scene) return;
  const a = b.dataset.act;
  hint.classList.add('gone');
  scene.controls.autoRotate = false;
  if (a === 'left') scene.rotateBy(-Math.PI / 6);
  if (a === 'right') scene.rotateBy(Math.PI / 6);
  if (a === 'in') scene.zoomBy(0.7);
  if (a === 'out') scene.zoomBy(1.4);
  if (a === 'home') { scene.reset(); vInfo.hidden = true; }
}));

function openPlot3D(p) {
  $('#ban-do').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  start3D().then(async () => {
    if (scene?.zoneId !== 'thunglung') { await go('thunglung'); }
    const pin = [...labels.children].find((b) => b.textContent === p.label);
    pin?.click();
  });
}

const giftBtn = $('[data-gift-map]');
if (GIFT_SPOTS.length) {
  giftBtn.hidden = false;
  giftBtn.textContent = `Xem ${GIFT_SPOTS.length} chỗ có hộp quà trên bản đồ 3D`;
  giftBtn.addEventListener('click', async () => {
    giftMode = true;
    $('#ban-do').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    await start3D();
    await go('all');
  });
}

let starting = null;
function start3D() {
  if (starting) return starting;
  starting = (async () => {
    if (!webglOK()) { viewer.classList.add('no3d'); $('[data-load]').textContent = 'Máy hoặc trình duyệt này chưa xem được 3D. Ảnh bên trên là khu đang chọn.'; return; }
    const { NoelScene } = await import('./scene.js');
    scene = new NoelScene(canvas, {
      zones: ZONES,
      lowPower: SHOT ? false : lowPower,
      reducedMotion: SHOT ? true : reducedMotion,
      onFrame: () => placeLabels(),
      onInteract: () => hint.classList.add('gone'),
    });
    scene.controls.enabled = !coarse || isFull();
    scene.controls.enableZoom = isFull() || wheelOn;
    canvas.style.touchAction = coarse && !isFull() ? 'pan-y' : 'none';
    const first = SHOT || $('[data-zone][aria-pressed="true"]')?.dataset.zone || 'quangtruong';
    await go(first);
    if (SHOT) {
      document.body.classList.add('shot-mode');
      viewer.classList.add('is-full');
      scene.resize();
      scene.draw();
      placeLabels();
      document.body.dataset.ready = '1';
      return;
    }
    let visible = true;
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      visible && !document.hidden ? scene.start() : scene.stop();
    }).observe(viewer);
    document.addEventListener('visibilitychange', () => (visible && !document.hidden ? scene.start() : scene.stop()));
    scene.start();
  })();
  return starting;
}
$('[data-zone-desc]').textContent = ZONE_DESC.quangtruong;

// Nền đầu trang: Quảng Trường 3D xoay chậm. Máy yếu, điện thoại, tiết kiệm dữ liệu hoặc tắt chuyển động thì giữ ảnh tĩnh.
async function startHero3D() {
  const heroCanvas = $('[data-hero-canvas]');
  if (!heroCanvas || SHOT || params.get('only') || lowPower || reducedMotion || navigator.connection?.saveData || !webglOK()) return;
  try {
    const { NoelScene } = await import('./scene.js');
    const s = new NoelScene(heroCanvas, { zones: ZONES, lowPower: false, reducedMotion: false });
    s.controls.enabled = false;
    s.controls.autoRotate = true;
    s.controls.autoRotateSpeed = 0.35;
    await s.show('quangtruong');
    s.draw();
    hero.classList.add('is-3d');
    let on = true;
    const run = () => (on && !document.hidden ? s.start() : s.stop());
    new IntersectionObserver(([en]) => { on = en.isIntersecting; run(); }).observe(hero);
    document.addEventListener('visibilitychange', run);
    run();
  } catch {
    // lỗi tải hoặc WebGL: giữ ảnh tĩnh
  }
}
if (document.readyState === 'complete') startHero3D();
else addEventListener('load', () => startHero3D(), { once: true });

if (SHOT) start3D();
else new IntersectionObserver(([en], obs) => { if (en.isIntersecting) { obs.disconnect(); start3D(); } }, { rootMargin: '300px' }).observe(viewer);
