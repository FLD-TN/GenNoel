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
  DATES, CALENDAR_SPECIAL, FISH, GOBLINS, YUKIO_RANKS, SHOP, PASS_MISSIONS, PASS_LEVELS, PASS_HIGHLIGHT, ZONES,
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

// ---- Lịch Quà Noel (21 ô) ----
const cal = $('[data-cal]');
if (cal) {
  const todayVN = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  for (let t = Date.parse('2026-12-15T00:00:00Z'); t <= Date.parse('2027-01-04T00:00:00Z'); t += 86400000) {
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

// ---- Bảng cá, Yêu Tinh, boss ----
const fishBody = $('[data-fish]');
FISH.forEach((f) => {
  const tr = document.createElement('tr');
  const td = (node) => { const c = document.createElement('td'); c.append(node); tr.appendChild(c); };
  const name = mcEl(f.name, 'span', 'mc fish-name');
  const rar = mcEl(f.rarity, 'span', 'sub');
  const cell = document.createElement('td');
  cell.append(name, rar);
  tr.appendChild(cell);
  td(document.createTextNode(String(f.moves)));
  td(document.createTextNode(f.reward));
  fishBody.appendChild(tr);
});
const gob = $('[data-goblins]');
GOBLINS.forEach((g) => { const li = document.createElement('li'); li.appendChild(mcEl(g.name)); gob.appendChild(li); });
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

// ---- Cửa hàng ----
const shop = $('[data-shop]');
SHOP.forEach((it) => {
  const card = document.createElement('article');
  card.className = 'item' + (it.tag ? ' item-' + it.tag : '');
  card.appendChild(mcEl(it.name, 'h3', 'item-name'));
  it.lore.forEach((l) => { const p = document.createElement('p'); p.className = 'item-lore'; p.textContent = l; card.appendChild(p); });
  const price = document.createElement('p');
  price.className = 'item-price';
  price.innerHTML = `<b class="snow">${fmt.format(it.snow)} Bông Tuyết</b>${it.stars ? ` + <b class="star">${it.stars} Ngôi Sao</b>` : ''}`;
  card.appendChild(price);
  const lim = document.createElement('p');
  lim.className = 'item-limit';
  lim.textContent = `Đổi tối đa ${it.limit} lần`;
  card.appendChild(lim);
  shop.appendChild(card);
});

// ---- Ảnh trong game: có file /shots/<tên>.webp thì hiện, chưa có thì hiện khung chờ ----
$$('figure.shot').forEach((fig) => {
  const name = fig.dataset.shot;
  const img = new Image();
  img.alt = fig.querySelector('figcaption')?.textContent || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.width = 960;
  img.height = 540;
  img.onload = () => { fig.classList.add('has-img'); fig.prepend(img); };
  img.onerror = () => fig.classList.add('wait');
  img.src = `/shots/${name}.webp`;
});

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

// ---- Cảnh 3D (tải sau khi trang đã hiện) ----
const canvas = $('.hero-canvas');
const zoneName = $('[data-zone-name]');
const zoneWarp = $('[data-zone-warp]');
const zoneBtns = $$('[data-zone]');
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}
const lowPower = matchMedia('(max-width: 760px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;

async function start3D() {
  if (!webglOK()) { $('.tour').classList.add('no3d'); return; }
  const { NoelScene } = await import('./scene.js');
  const scene = new NoelScene(canvas, { zones: ZONES, lowPower: SHOT ? false : lowPower, reducedMotion: SHOT ? true : reducedMotion });
  const first = SHOT || 'quangtruong';
  let busy = false;
  const flash = $('.hero-flash');
  async function go(id) {
    if (busy) return;
    busy = true;
    zoneBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zone === id)));
    zoneName.textContent = ZONES[id].name;
    zoneWarp.textContent = ZONES[id].warp;
    zoneWarp.hidden = !ZONES[id].warp;
    document.body.classList.add('zone-loading');
    if (scene.current && !reducedMotion) { flash.classList.add('on'); await new Promise((r) => setTimeout(r, 280)); }
    try {
      await scene.show(id);
    } catch (err) {
      console.error(err);
      say('Không tải được mô hình 3D, thử lại sau');
    }
    flash.classList.remove('on');
    document.body.classList.remove('zone-loading');
    document.body.classList.add('has3d');
    busy = false;
  }
  zoneBtns.forEach((b) => b.addEventListener('click', () => go(b.dataset.zone)));
  await go(first);
  if (scene.controls) $('[data-hint]').hidden = false;
  if (SHOT) {
    document.body.classList.add('shot-mode');
    scene.resize();
    scene.draw();
    document.body.dataset.ready = '1';
    return;
  }
  // chỉ vẽ khi phần đầu trang đang hiện và tab đang mở
  let visible = true;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    visible && !document.hidden ? scene.start() : scene.stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => (visible && !document.hidden ? scene.start() : scene.stop()));
  scene.start();
}

if (SHOT) start3D();
else if ('requestIdleCallback' in window) requestIdleCallback(() => start3D(), { timeout: 1500 });
else setTimeout(start3D, 300);
