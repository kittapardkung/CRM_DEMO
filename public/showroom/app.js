// โชว์รูม: หน้าแรกกับหน้ารุ่นใช้ฉากเดียวกัน ข้อความทั้งหมดอยู่ใน HTML แล้ว ไฟล์นี้เพิ่มการเคลื่อนไหวและโหลด 3 มิติทีหลัง
import { CARS, EFFECTS } from './data.js';

const $ = i => document.getElementById(i), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROOT = document.documentElement.dataset.root, main = $('main');
const load = async url => { const r = await fetch(ROOT + url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };

/* ---------- สถานะของหน้า ---------- */
let slug = main.dataset.page, sel = 0, shots = [], n = 0, step = 1, S = null, cards = [], dots = [], p = 0, sy = 0, stopTopics = () => {};
const intro = { a: 0, b: 0, v: 0, t: 1 };
const imgEl = new Map();
function want(f) { let e = imgEl.get(f); if (!e) { e = new Image(); e.alt = ''; $('imgs').append(e); imgEl.set(f, e); e.decoding = 'async'; e.src = `${ROOT}a/${f}.webp`; } return e; }
// รุ่นที่มีไฟล์ 3 มิติ: ฉากที่มี d3 ใช้โมเดล ฉากที่เป็นรูปถ่ายจริงยังใช้รูป และถ้าโมเดลยังไม่มา ใช้รูปแทนไปก่อน
function setShots(c) { let q = null; const full = S?.solids[c.id]?.hasDoors; shots = [...c.shots, { pod: true, view: c.views[0], at: [.5, .55], w: 1.9, side: 'r', d3: c.d3 && { yaw: -.62, p: [0, .2, 0], w: 1.7 } }].map(s => { q = s.d3 || q; return { ...s, d3: q, img: s.img || (!full && s.alt) || undefined }; }); }
// ฉากในรถที่เป็นโมเดลต้องบอกว่าเป็นภาพจำลอง ถ้ายังใช้รูปถ่ายจริงอยู่ไม่ต้องบอก
function notes() { cards.forEach((c, i) => { const on = !!shots[i]?.d3?.in && !shots[i].img && !shots[i].pod; let e = c.querySelector('.sim'); if (on && !e) { e = document.createElement('p'); e.className = 'sim'; e.textContent = 'ภาพจำลอง 3 มิติ สร้างด้วย AI'; c.append(e); } else if (!on && e) e.remove(); }); }
const loadViews = c => c.views.forEach(v => S.views[v].load());

function build() {
  const home = slug === 'home'; if (!home) sel = CARS.findIndex(c => c.slug === slug);
  const c = CARS[sel]; setShots(c); n = shots.length; leave(); explorer(); solids();
  cards = home ? [] : [...main.querySelectorAll('#cards .card')]; notes();
  $('rail').innerHTML = home ? '' : shots.map((s, i) => `<button data-shot="${i}" aria-label="${s.pod ? 'แท่นหมุนและราคา' : s.big + ' ' + s.t}"><i></i></button>`).join(''); dots = [...$('rail').children];
  document.body.dataset.page = home ? 'home' : 'model'; layout(); topics(); scenes(); ang = 0; vel = 0; if (S && (home || scrollY)) CARS.forEach(k => S.views[k.views[0]].load());
}
// ความสูงของช่วงเลื่อนมาจาก CSS (--n) เพื่อไม่ให้หน้าเลื่อนเองตอนสคริปต์ทำงาน
function layout() { const t = main.querySelector('.track'); const e = t?.querySelectorAll('.sp'); step = e ? e[1].getBoundingClientRect().top - e[0].getBoundingClientRect().top : innerHeight; }

/* ---------- หน้าแรก: เลื่อนทีละหัวข้อ แต่ละหัวข้อเล่นแอนิเมชันของตัวเองเมื่อเข้ามา ---------- */
let secs = [], cur = 0, stopScenes = () => {};
const paged = () => slug !== 'home' || !calm && innerHeight >= 600;
function scenes() {
  stopScenes(); const home = slug === 'home'; secs = home ? [...main.querySelectorAll('#hero,.sc')] : [];
  document.documentElement.classList.toggle('paged', paged()); if (!home) return;
  document.documentElement.classList.toggle('anim', !calm);
  const links = [...$('secs').children];
  const io = new IntersectionObserver(es => { for (const e of es) { if (e.intersectionRatio > .35 || e.intersectionRect.height > innerHeight * .45) { e.target.classList.add('in'); } else if (!e.isIntersecting) e.target.classList.remove('in'); }
    const mid = innerHeight / 2; cur = secs.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }); if (cur < 0) cur = secs.length - 1; links.forEach((a, i) => a.classList.toggle('on', i === cur)); $('secs').dataset.on = secs[cur].id; }, { threshold: [0, .1, .2, .36, .5, .7] });
  secs.forEach(s => io.observe(s)); stopScenes = () => io.disconnect();
}
// เมาส์และแทร็กแพด: หนึ่งครั้งไปหนึ่งหัวข้อ
const topOf = e => Math.round(e.getBoundingClientRect().top + scrollY);
const stopsOf = () => slug === 'home' ? [...secs.map(topOf), document.documentElement.scrollHeight - innerHeight] : [...shots.map((_, i) => Math.round(i * step)), topOf($('rest'))];
let turnEnd = 0, wT = 0, wD = 0;
function page(dir, ms = 950) {
  if (ex) return false;
  const y = going() ? goTo : scrollY, stops = stopsOf();
  const to = dir > 0 ? stops.find(s => s > y + 8) : stops.findLast(s => s < y - 8); if (to === undefined) return false;
  const i = stops.indexOf(to), from = secs[dir > 0 ? i - 1 : i]; if (from && from.offsetHeight > innerHeight + 8) { const edge = stops[secs.indexOf(from)] + from.offsetHeight - innerHeight; if (dir > 0 ? y < edge - 8 : y > edge + 8) { const far = innerHeight * .8; go(dir > 0 ? Math.min(edge, y + far) : Math.max(edge, y - far), 700); turnEnd = performance.now() + 700; return true; } }
  go(to, ms); turnEnd = performance.now() + ms; return true;
}
addEventListener('wheel', e => {
  if (!paged() || e.ctrlKey || !$('mega').hidden || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (slug !== 'home') { const end = topOf($('rest')), y = scrollY; if (e.deltaY < 0 ? y <= 0 || y > end + 2 : y >= end - 2) return; }
  e.preventDefault();
  const d = Math.abs(e.deltaY), gap = e.timeStamp - wT, push = gap > 160 || d > wD * 1.5 + 4; wT = e.timeStamp; wD = d;
  if (e.timeStamp > turnEnd + 60 && push && d > 3) page(Math.sign(e.deltaY));
}, { passive: false });
addEventListener('keydown', e => { if (!paged() || !$('mega').hidden || e.target.closest('input,textarea,select') || e.target.closest('a,button') && e.key === ' ') return; const d = { PageDown: 1, ArrowDown: 1, ' ': e.shiftKey ? -1 : 1, PageUp: -1, ArrowUp: -1 }[e.key]; if (d && (slug === 'home' || (d > 0 ? scrollY < topOf($('rest')) - 2 : scrollY > 0 && scrollY <= topOf($('rest')) + 2))) { e.preventDefault(); if (performance.now() > turnEnd) page(d); } });

/* หยุดเลื่อนแล้วต้องลงตรงจุดที่ข้อความขึ้นเต็มเสมอ: ถ้าค้างระหว่างจุด ให้เลื่อนต่อไปจุดที่ใกล้ที่สุดในทิศที่กำลังไป */
let touching = false, idleT = 0, y0 = 0, dirY = 0;
// เครื่องที่เฟรมตกส่งเหตุการณ์เลื่อนมาช้า จึงต้องเห็นตำแหน่งนิ่งจริงหลายเฟรมก่อน ไม่อย่างนั้นจะไปขัดแรงเฉื่อยกลางทาง
const settleSoon = () => { clearTimeout(idleT); idleT = setTimeout(() => { const y = scrollY; let k = 0; const f = () => { if (scrollY !== y) return settleSoon(); if (++k < 4) requestAnimationFrame(f); else settle(); }; requestAnimationFrame(f); }, 140); };
function settle() {
  if (!paged() || touching || drag || document.documentElement.classList.contains('going')) return; const y = scrollY, st = stopsOf();
  if (slug === 'home') { const i = st.findLastIndex(s => s <= y + 2), s = secs[i]; if (!s || y + innerHeight <= st[i] + s.offsetHeight + 2) return; } else if (y >= st.at(-1) - 2) return;
  let a = 0, b = st.length - 1; st.forEach((s, i) => { if (s <= y) a = i; }); b = Math.min(a + 1, b); const lo = slug === 'home' && secs[a] ? Math.max(st[a], st[a] + secs[a].offsetHeight - innerHeight) : st[a]; const k = (y - lo) / (st[b] - lo || 1);
  const to = k < (dirY > 0 ? .2 : .8) ? lo : st[b]; if (Math.abs(to - y) > 2) go(to, 420);
}
addEventListener('scroll', () => { if (scrollY !== y0) dirY = scrollY - y0; y0 = scrollY; settleSoon(); if (!touching) { setOwn(); hold(); } }, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const e of ['touchend', 'touchcancel']) addEventListener(e, ev => { touching = ev.touches.length > 0; settleSoon(); }, { passive: true });

/* มือถือ: หนึ่งปัดไปหนึ่งหัวข้อพอดี สคริปต์เป็นคนเลื่อนเอง ไม่ใช้แรงเฉื่อยของเบราว์เซอร์
   (ส่วนรายละเอียดด้านล่างของหน้ารุ่นยังเลื่อนอิสระตามปกติ) */
const html = document.documentElement; html.classList.toggle('touch', matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0);
const storyEnd = () => slug === 'home' ? Infinity : topOf($('rest'));
const setOwn = () => html.classList.toggle('own', paged() && (going() ? goTo : scrollY) < storyEnd() - 2);
let tch = null;
addEventListener('touchstart', e => { setOwn(); tch = e.touches.length === 1 && paged() && $('mega').hidden && !e.target.closest('input,select,textarea') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, ax: 0 } : null; }, { passive: true });
addEventListener('touchmove', e => {
  if (!tch || e.touches.length > 1) return; const t = e.touches[0], dx = t.clientX - tch.x, dy = tch.y - t.clientY;
  if (!tch.ax) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; const end = storyEnd(), y = going() ? goTo : scrollY;
    tch.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : y > end + 2 || y >= end - 2 && dy > 0 ? 'free' : 'y'; }
  if (tch.ax !== 'y' && !ex) return; if (e.cancelable) e.preventDefault();
  if (!tch.done && Math.abs(dy) > 28) { tch.done = true; drag = null; page(Math.sign(dy), 720); }
}, { passive: false });

// แรงเฉื่อยจากส่วนรายละเอียดไหลขึ้นมาถึงช่วงปัดทีละหัวข้อ: จับให้ลงที่หัวข้อแรกที่เจอทันที
function hold() {
  const y = scrollY; if (slug === 'home' || !tch || going() || !paged() || y < 1 || y >= storyEnd() - 2) return;
  const st = stopsOf(); if (st.some(s => Math.abs(s - y) < 2)) return; go(dirY > 0 ? st.find(s => s > y) : st.findLast(s => s < y), 420);
}

/* แถบหัวข้อและตัวเลือกสี */
function topics() {
  stopTopics(); const nav = main.querySelector('.dnav'); if (nav) {
    const chips = [...nav.children], io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) chips.forEach(c => { const on = c.hash === '#' + e.target.id; c.classList.toggle('on', on); if (on) nav.scrollTo({ left: c.offsetLeft - 60, behavior: 'smooth' }); }); }, { rootMargin: '-30% 0px -65%' });
    main.querySelectorAll('#detail>section').forEach(s => io.observe(s)); stopTopics = () => io.disconnect();
  }
  const cs = main.querySelector('.cstage'), im = cs?.querySelector('img');
  main.querySelectorAll('#sec-colors button').forEach(b => b.onclick = () => {
    main.querySelectorAll('#sec-colors button').forEach(x => x.setAttribute('aria-pressed', x === b)); const name = b.textContent.trim(); cs.querySelector('small')?.remove();
    if (b.dataset.img) { im.src = b.dataset.img; im.alt = 'สี ' + name; im.hidden = false; cs.classList.toggle('sky', !!b.dataset.cut); cs.style.background = ''; }
    else { im.hidden = true; cs.classList.remove('sky'); cs.style.background = b.firstElementChild.style.background; const s = document.createElement('small'); s.textContent = 'รอรูปรถสี ' + name; cs.append(s); }
  });
}

/* ---------- เลื่อนและเปลี่ยนหน้า ---------- */
let anim = 0, goTo = 0; const going = () => document.documentElement.classList.contains('going'), stopGo = () => { cancelAnimationFrame(anim); document.documentElement.classList.remove('going'); };
function go(y, ms = 1200) { stopGo(); if (calm) return scrollTo(0, y); document.documentElement.classList.add('going'); goTo = y; const a = scrollY, t0 = performance.now(); const f = t => { const k = cl((t - t0) / ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, a + (y - a) * e); if (k < 1) anim = requestAnimationFrame(f); else { document.documentElement.classList.remove('going'); setOwn(); } }; anim = requestAnimationFrame(f); }
const jump = e => go(e.getBoundingClientRect().top + scrollY - (slug === 'home' || e.id === 'detail' || e.id === 'contact' ? 0 : narrow() ? 130 : 145), 1100);
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => { if (!paged() || e === 'touchstart' && goTo > storyEnd() + 2) stopGo(); }, { passive: true });

const pages = new Map([[slug, { html: main.innerHTML, title: document.title, root: ROOT }]]);
const WEB = 'web' in document.documentElement.dataset; // บนระบบเว็บจริงใช้ URL จริง (/ และ /models/รุ่น) ส่วนในไฟล์ตัวอย่างใช้ #รุ่น
const fileOf = s => WEB ? (s === 'home' ? '/' : '/models/' + s) : ROOT + (s === 'home' ? 'index.html' : `models/${s}.html`);
const slugOf = path => path === '/' ? 'home' : CARS.find(c => path.replace(/\/$/, '') === '/models/' + c.slug)?.slug;
async function getPage(s) {
  if (!pages.has(s)) { const parse = t => { const d = new DOMParser().parseFromString(t, 'text/html'); if (d.getElementById('main')?.dataset.page !== s) throw new Error(s); return d; };
    let d; try { const r = await fetch(fileOf(s)); d = parse(await r.text()); } catch (err) { if (WEB) throw err; d = parse((await (await fetch(ROOT + 'a/pages.json')).json())[s]); } // สำรองกรณีที่ฝากเว็บไม่ส่งไฟล์ html ให้สคริปต์
    const from = d.documentElement.dataset.root, m = d.getElementById('main');
    if (from !== ROOT) for (const e of m.querySelectorAll('[src],[href],[data-img]')) for (const k of ['src', 'href', 'data-img']) { const v = e.getAttribute(k); if (v && !/^(#|[a-z]+:)/.test(v)) e.setAttribute(k, ROOT + v.slice(from.length)); }
    pages.set(s, { html: m.innerHTML, title: d.title, poster: d.getElementById('poster').innerHTML.replaceAll('"' + from + 'a/', '"' + ROOT + 'a/') }); }
  return pages.get(s);
}
let busy = false;
async function open(s, push = true) {
  closeMenu(); if (s === slug) return slug === 'home' || scrollY > step ? go(0) : 0; if (busy) return; busy = true;
  let pg; try { pg = await getPage(s); } catch { location.href = fileOf(s); return; }
  const from = slug, was = p, below = scrollY > innerHeight * .6; cancelAnimationFrame(anim);
  document.documentElement.classList.remove('paged'); slug = s; main.dataset.page = s; main.innerHTML = pg.html; document.title = pg.title; scrollTo(0, 0); sy = 0;
  if (from !== 'home' && (s !== 'home' || was > 1.6) || from === 'home' && below) { $('veil').className = ''; void $('veil').offsetWidth; $('veil').className = 'on'; }
  Object.assign(intro, s === 'home' ? { a: Math.min(1, was), b: 0, t: 0 } : { a: 0, b: 1, t: 0 }); if (calm || !S) Object.assign(intro, { v: intro.b, t: 1 }); else intro.v = intro.a;
  build(); if (S && s !== 'home') { const q = pose(CARS[sel]); S.ring(q[0], q[1], 1.2); } if (!S) { if (pg.poster) $('poster').innerHTML = pg.poster; fly(p = intro.v); }
  if (push) { if (WEB) history.pushState(null, '', fileOf(s) + location.search); else { mine = '#' + s; location.hash = s; } } calmTop = performance.now() + 1800; busy = false;
}
if (WEB) addEventListener('popstate', () => { const s = slugOf(location.pathname); if (s && s !== slug) open(s, false); });
let mine = location.hash; addEventListener('hashchange', () => { if (WEB) return; if (location.hash === mine) return; mine = location.hash; const s = location.hash.slice(1); if (s === '' || s === 'home' || CARS.some(c => c.slug === s)) open(s || 'home', false); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-m],[data-shot],a[href]'); if (!b || e.metaKey || e.ctrlKey) return;
  const m = b.dataset.m || (b.getAttribute('href') || '').match(/^(?:\.\.\/)?models\/([\w-]+)\.html$/)?.[1] || (/^(\.\.\/)?index\.html$/.test(b.getAttribute('href') || '') && 'home');
  const go2 = m || WEB && b.origin === location.origin && !b.hash && slugOf(b.pathname);
  if (go2) { e.preventDefault(); open(go2); } else if (b.dataset.shot) go(step * b.dataset.shot, 1000);
  else if (b.getAttribute('href')[0] === '#') { const t = $(b.hash.slice(1)); if (t) { e.preventDefault(); closeMenu(); jump(t); } }
});
for (const e of ['pointerover', 'touchstart']) document.addEventListener(e, ev => { const m = ev.target.closest?.('[data-m]')?.dataset.m; if (m && m !== slug) getPage(m).catch(() => {}); }, { passive: true });

/* อยู่บนสุดของหน้ารุ่นแล้วเลื่อนขึ้นอีก = ซูมกลับไปเห็นรถครบทุกคัน */
let calmTop = 0, pull = 0, ty = null;
addEventListener('scroll', () => { if (scrollY > 2) calmTop = performance.now() + 350; }, { passive: true });
const atTop = () => slug !== 'home' && scrollY <= 0 && performance.now() > calmTop && $('mega').hidden;
let lastW = 0, fresh = false; // นับเฉพาะการเลื่อนครั้งใหม่ แรงเฉื่อยจากการเลื่อนขึ้นมาไม่พากลับหน้าแรกเอง
addEventListener('wheel', e => { const t = e.timeStamp; if (t - lastW > 260) { fresh = atTop(); pull = 0; } lastW = t; if (!fresh || !atTop() || e.deltaY >= 0) { pull = 0; return; } pull -= e.deltaY; if (pull > 90) { pull = 0; open('home'); } }, { passive: true });
addEventListener('touchstart', e => { ty = atTop() ? e.touches[0].clientY : null; }, { passive: true });
addEventListener('touchmove', e => { if (ty !== null && e.touches[0].clientY - ty > 80 && atTop()) { ty = null; open('home'); } }, { passive: true });

/* เมนู */
const mb = [$('mcars'), $('burger')];
function closeMenu() { $('mega').hidden = true; mb.forEach(b => b.setAttribute('aria-expanded', 'false')); }
mb.forEach(b => b.onclick = () => { const o = $('mega').hidden; $('mega').hidden = !o; mb.forEach(x => x.setAttribute('aria-expanded', o)); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#mega,#nav')) closeMenu(); });

/* ---------- ตัวชี้และการลากหมุน ---------- */
const ptr = { x: 0, y: 0, sx: 0, sy: 0 }; let ang = 0, vel = 0, drag = null, hover = -1;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; } if (drag && ex) { exDrag(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; } else if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; const k = dx / innerWidth * 4.2; ang += k; vel = k * 60; } });
$('stage').addEventListener('pointerdown', e => { if (slug !== 'home' && p > n - .35 && !e.target.closest('.card,button,a')) { drag = { x: e.clientX, y: e.clientY }; } });
addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
$('stage').style.touchAction = 'pan-y';
const hb = [...$('cars').children]; hb.forEach((b, i) => { b.onpointerenter = () => { hover = i; const q = pose(CARS[i]); S && !calm && S.ring(q[0], q[1] + .5, .45); }; b.onpointerleave = () => hover = -1; });

const tall = () => innerWidth / innerHeight < 1, narrow = () => innerWidth <= 820 || tall();
const pose = c => tall() ? c.port : c.desk;

/* ---------- กล้อง ---------- */
function lineupCam() {
  const c = baseCam(); if (slug !== 'home') return c;
  const k = cl(scrollY / innerHeight), e = main.querySelector('#contact'), f = e ? ss(0, 1, 1 - cl(e.getBoundingClientRect().top / innerHeight)) : 0; endK += (f - endK) * .06; if (f === 0) endK = 0;
  if (f > 0) { c.ny = tall() ? (innerHeight < 760 ? -1.1 : -.42) : -.66; c.x += (1 - endK) * 7; c.fx += (1 - endK) * 3; c.dist *= mix(1.35, tall() ? 1.25 : 1.02, endK); c.y += (1 - endK) * 2.5; } else { c.dist *= 1 - k * .22; c.y += k * .8; }
  return c;
}
let endK = 0, dipA = 0;
// จอแนวตั้ง: วางกลุ่มรถไว้กลางช่องระหว่างข้อความหัวเรื่องกับขอบล่างที่มองเห็นจริง ไม่ว่าจอสูงเท่าไร
let fit = { k: '' };
function tallCam() {
  const t = $('hero')?.querySelectorAll(':scope>p'), tb = t?.length ? t[t.length - 1].offsetTop + t[t.length - 1].offsetHeight : fit.tb || 210, k = innerWidth + '/' + innerHeight + '/' + tb;
  const at = (dist, ny) => ({ x: 0, y: 6, dist, z: 0, fx: 0, fy: 6, nx: 0, ny }); if (fit.k === k) return at(fit.dist, fit.ny);
  let dist = Math.max(S.distFor(7.5), 28), ny = .42; const top = tb + 14, room = innerHeight - 74 - top, vh = $('gl').clientHeight || innerHeight;
  for (let i = 0; i < 4; i++) { S.camera(at(dist, ny)); let a = 1e9, b = -1e9; for (const c of CARS) { const o = pose(c), v = S.views[c.views[0]]; a = Math.min(a, S.project(o[0], v.cb * v.H * .95, o[1])[1]); b = Math.max(b, S.project(o[0], -.16, o[1])[1] + 34); }
    if (b - a > room * 1.01) { dist *= (b - a) / room; continue; } ny += (((a + b) / 2) - (top + room / 2)) / vh * 2; }
  fit = { k, tb, dist, ny }; return at(dist, ny);
}
function baseCam() {
  if (tall()) return tallCam();
  const d = Math.max(S.distFor(16.9), 13); return { x: 0, y: 1.55, dist: d, z: 0, fx: 0, fy: .75, nx: 0, ny: S.aspect > 1.5 ? -.20 : -.12 };
}
// กล้องของฉากที่ใช้โมเดล 3 มิติ: เล็งจุดบนตัวรถหลังหมุนแล้ว
const d3n = s => narrow() && s.d3.n ? { ...s.d3, ...s.d3.n } : s.d3; // n = มุมเฉพาะจอแนวตั้ง
function solidCam(s, D) {
  const { yaw, p: [a, b, c], w: w0 } = d3n(s), k = D.k, C = Math.cos(yaw), N = Math.sin(yaw), x = (a * C + c * N) * k, y = b * k, z = (c * C - a * N) * k, nar = narrow(), w = w0 * k * (nar ? s.pod ? .96 : .82 : 1);
  return { x: x * .5, y: s.pod ? (nar ? 2.3 : 1.5) : mix(.9, 1.35, cl(y / 2)), dist: Math.max(S.distFor(w), 2.4), z, fx: x, fy: y, nx: nar ? 0 : s.pod ? -.34 : s.side === 'r' ? -.30 : .30, ny: nar ? (s.pod ? .5 : .30) : s.pod ? -.08 : 0 };
}
// ฉากที่กล้องอยู่ในรถ จากห้องคนขับออกมาข้างนอกใช้ม่านขาวสั้น ๆ คั่น เพราะกล้องบินทะลุตัวถังไม่ได้
function storyIn(A, B, e, D) {
  D.update(); const nar = narrow(), g = s => { const I = s.d3.in; return I ? { pos: D.point(I.p).clone(), tgt: D.point(I.t).clone(), fov: tall() ? Math.min(85, I.fov * 1.25) : I.fov, sx: nar ? 0 : s.side === 'r' ? .22 : -.22, sy: nar ? -.2 : 0 } : { c: solidCam(s, D) }; };
  const cab = s => s.d3.in && !s.d3.doors, dip = A && cab(A) !== cab(B) && (cab(A) || cab(B)) && !A.img && !B.img;
  if (!A || A.img) return S.blend(g(B), g(B), 1), 0; if (B.img) return S.blend(g(A), g(A), 0), 0;
  if (dip) { S.blend(g(A), g(B), e < .5 ? 0 : 1); return ss(.18, .46, e) * (1 - ss(.54, .82, e)); } S.blend(g(A), g(B), e); return 0;
}
function shotCam(s) { if (s.d3?.in && S.solids[CARS[sel].id]) s = { ...s, d3: { ...s.d3, p: [0, .2, 0], w: 1.75 } }; const D = s.d3 && S.solids[CARS[sel].id]; if (!D) return photoCam(s); const c = solidCam(s, D); return D.mix < 1 ? lerpCam(photoCam(s), c, D.mix) : c; }
function photoCam(s) {
  const v = S.views[s.view], [fx, fy] = v.pt(...s.at), nar = narrow(); let w = s.w * v.W;
  if (nar) w = s.pod ? v.W * 1.22 : Math.max(s.w * .72, .5) * v.W; else if (S.aspect < 1.6) w *= 1.05;
  const d = Math.max(S.distFor(w), 2.2), low = fy < .6;
  return { x: fx * (s.w < 1 ? .85 : .3), y: s.pod ? (nar ? 2.3 : 1.5) : low ? .62 : mix(.9, 1.25, cl(fy / 2)), dist: d, z: 0, fx, fy: s.pod ? .85 : fy, nx: nar ? 0 : s.pod ? -.34 : s.side === 'r' ? -.30 : .30, ny: nar ? (s.pod ? .46 : .28) : s.pod ? -.12 : (s.w > 1.4 ? -.14 : 0) };
}
const lerpCam = (a, b, t) => { const o = {}; for (const k in a) o[k] = k === 'dist' ? Math.exp(mix(Math.log(a[k]), Math.log(b[k]), t)) : mix(a[k], b[k], t); return o; };

/* ---------- รถ 3 มิติ: โหลดทีหลัง ดูรอบคัน เปิดประตู เข้าไปดูข้างใน ---------- */
const jobs = new Map(); let pct = 0, failed = false, ex = null;
const setBtn = () => { const b = $('exgo'), D = S?.solids[CARS[sel]?.id]; if (!b) return; const ok = D?.hasDoors; b.disabled = !ok && !failed; b.textContent = ok ? 'หมุนรอบคัน เปิดประตู ดูข้างใน' : failed ? 'โหลดรถ 3 มิติไม่สำเร็จ แตะเพื่อลองอีกครั้ง' : `กำลังโหลดรถ 3 มิติ ${pct}%`; };
function getSolid(c, kind) {
  const key = c.id + kind; if (jobs.has(key)) return jobs.get(key); const cur = S.solids[c.id]; if (cur?.hasDoors) return Promise.resolve();
  const j = S.solid(c, kind, (a, b) => { if (kind === 'open') { pct = Math.min(99, Math.round(a / (b || a) * 100)); setBtn(); } }).then(() => { skip = 90; ft = []; before = 0; if (CARS[sel] === c && slug !== 'home') { setShots(c); notes(); for (const el of imgEl.values()) el.style.visibility = 'hidden'; } setBtn(); }, err => { console.warn('GLB', err); jobs.delete(key); if (kind === 'open') { failed = true; setBtn(); } });
  jobs.set(key, j); return j;
}
let solidT = 0;
function solids() {
  clearTimeout(solidT); if (!S) return; const c = CARS[sel];
  if (slug !== 'home') { if (c.d3) { failed = false; solidT = setTimeout(() => getSolid(c, 'open'), window.__test ? 0 : 400); } return; }
  // หน้าแรก: รอให้หน้าเปิดเสร็จและเครื่องว่างก่อน เน็ตช้าใช้รูปเดิมไปเลย
  if (/2g|3g/.test(navigator.connection?.effectiveType || '')) return;
  solidT = setTimeout(() => idle(async () => { for (const k of CARS) if (k.d3 && slug === 'home' && !S.solids[k.id]) await getSolid(k, 'closed'); }), window.__test ? 0 : 2500);
}
// ปุ่มในการ์ดแท่นหมุน และแผงควบคุมตอนดูรถเต็มจอ
const VIEW = { out: 'รอบคัน', cab: 'ห้องคนขับ', cargo: 'ห้องบรรทุก' }, DOOR = { front: 'ประตูหน้า', slide: 'ประตูข้าง', rear: 'ประตูท้าย' };
function explorer() {
  const c = CARS[sel], pod = main.querySelector('.card.pod'); if (slug === 'home' || !c.d3 || !pod || $('exgo')) return;
  const b = document.createElement('button'); b.id = 'exgo'; b.className = 'btn lime'; b.onclick = () => { if (S?.solids[c.id]?.hasDoors) enter(); else if (failed) { failed = false; pct = 0; setBtn(); getSolid(c, 'open'); } }; pod.querySelector('.trims').before(b);
  if (!$('ex')) { const d = document.createElement('div'); d.id = 'ex'; d.hidden = true; d.innerHTML = `<button id="exout"><svg viewBox="0 0 20 20" width="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>ปิด</button><div><p>ลากเพื่อหมุนดู · ภาพจำลอง 3 มิติ สร้างด้วย AI รายละเอียดอาจต่างจากรถจริง</p><div role="group" aria-label="มุมมอง">${Object.entries(VIEW).map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div><div role="group" aria-label="ประตู">${Object.entries(DOOR).map(([k, t]) => `<button data-d="${k}">${t}</button>`).join('')}</div></div>`; document.body.append(d);
    d.onclick = e => { const t = e.target.closest('button'); if (!t || !ex) return; const D = S.solids[CARS[sel].id]; if (t.id === 'exout') leave(); else if (t.dataset.v) view(t.dataset.v); else if (t.dataset.d) { D.door(t.dataset.d, !D.doors[t.dataset.d]); marks(); } }; }
  setBtn(); if (navigator.connection?.saveData || document.body.classList.contains('no3d')) b.hidden = true;
}
const marks = () => { const D = S.solids[CARS[sel].id]; for (const b of $('ex').querySelectorAll('[data-v],[data-d]')) b.setAttribute('aria-pressed', b.dataset.v ? ex.mode === b.dataset.v : !!D.doors[b.dataset.d]); };
const veil = () => { if (calm) return; $('veil').className = ''; void $('veil').offsetWidth; $('veil').className = 'on'; };
function enter() { stopGo(); ang = Math.atan2(Math.sin(ang), Math.cos(ang)); vel = 0; ex = { mode: 'out', th: 0, ph: .2, t: 0 }; document.body.classList.add('exp'); $('ex').hidden = false; marks(); $('exout').focus({ preventScroll: true }); }
function leave() { if (!ex) return; if (ex.mode !== 'out') veil(); ex = null; document.body.classList.remove('exp'); $('ex').hidden = true; const D = S.solids[CARS[sel].id]; if (D) for (const k in DOOR) D.door(k, false); }
function view(m) { if (m === ex.mode) return; veil(); ex.mode = m; ex.th = 0; ex.ph = m === 'out' ? .2 : 0; ex.t = 1; if (m === 'cargo') S.solids[CARS[sel].id].door('rear', true, true); marks(); }
function exDrag(dx, dy) { const out = ex.mode === 'out', k = out ? 5 : 2.4; ex.th += dx / Math.min(innerWidth, 900) * -k * (out ? 1 : -1) * (tall() && out ? .8 : .5); ex.ph += dy / innerHeight * (out ? 1.4 : -.9);
  if (out) ex.ph = cl(ex.ph, .03, .75); else { const a = ex.mode === 'cab' ? .8 : .28; ex.th = cl(ex.th, -a, a); ex.ph = cl(ex.ph, -.16, .22); } }
// มุมกล้องภายในมาจากชุดที่ทดสอบกับโมเดลแล้ว จำกัดระยะไม่ให้ทะลุตัวรถหรือชิดจนลายแตก
const INSIDE = { cab: { p: [.035, .325, .130], t: [-.030, .250, .262], fov: 68 }, cargo: { p: [.02, .32, -.86], t: [0, .235, -.42], fov: 52 } };
let v1, v2;
function exCam(dt, c, D) {
  v1 ||= D.U && D.holder.position.clone(); v2 ||= v1.clone(); D.update(); ex.t = Math.min(1, ex.t + dt / .8); const por = tall();
  if (ex.mode === 'out') { const e = calm ? 1 : ss(0, 1, ex.t), r = mix(c.dist, (por ? 3.9 : 2.05) * D.k * (por ? cl(.56 / S.aspect, .85, 1.3) : 1), e), ph = ex.ph; v2.set(0, .19 * D.k, 0); v1.set(Math.sin(ex.th) * Math.cos(ph) * r, v2.y + Math.sin(ph) * r, Math.cos(ex.th) * Math.cos(ph) * r); return S.look(v1, v2, 30, mix(-c.ny, por ? -.10 : -.08, e)); }
  const I = INSIDE[ex.mode], d = [0, 1, 2].map(i => I.p[i] - I.t[i]), r = Math.hypot(d[0], d[2]), a = Math.atan2(d[0], d[2]) + ex.th; D.point(I.t, v2); D.point([I.t[0] + Math.sin(a) * r, I.p[1] + ex.ph * r, I.t[2] + Math.cos(a) * r], v1); S.look(v1, v2, por ? Math.min(85, I.fov * 1.25) : I.fov);
}
addEventListener('keydown', e => { if (e.key === 'Escape' && ex) leave(); });

/* ---------- วาดหนึ่งเฟรม ---------- */
let time = 0; const hv = CARS.map(() => 0), YM = .36;
function frame(dt, real = dt) {
  time += dt; const target = slug === 'home' ? 0 : cl(scrollY / step, 0, n - 1); sy += (target - sy) * (calm ? 1 : 1 - Math.exp(-real * (going() ? 16 : 9))); if (Math.abs(target - sy) < .0004) sy = target;
  if (intro.t < 1) { intro.t = Math.min(1, intro.t + dt / 1.7); const k = intro.t, z = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; intro.v = mix(intro.a, intro.b, z); }
  p = Math.min(n, intro.v + sy); fly(p);
  ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 3)); ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 3)); 
  const i = Math.min(Math.floor(p), n - 1), f = p - i, e = ss(.16, .86, f), L = 1 - ss(.05, .80, p);
  const A = i === 0 ? null : shots[i - 1], B = shots[i], car = CARS[sel], lc = lineupCam();
  let c = lerpCam(A ? shotCam(A) : lc, shotCam(B), e);
  const px = calm || ex ? 0 : ptr.sx; c.x += px * mix(.10, .45, L); c.fx += px * .1 * L; c.y += (calm ? 0 : -ptr.sy) * .10 + (calm ? 0 : Math.sin(time * .5) * .02); c.y = Math.max(.35, c.y);
  // เล็งรถที่เลือกขณะเคลื่อนเข้าหา
  const q = pose(car), k0 = ss(0, .72, p); S.camera(c);

  // แท่น
  const D = S.solids[car.id], sa = Math.atan2(Math.sin(ang), Math.cos(ang));
  const pa = B.pod ? ss(.35, .95, f) : 0, W0 = S.views[car.views[0]].W; const py = S.podium(pa, W0 * (D ? .86 : .57), D ? sa * pa : -ang * 1.05);
  if (!drag) { ang += vel * dt; vel *= Math.exp(-dt * 2.6); if (pa > .9 && !calm && !ex && Math.abs(vel) < .12) ang += dt * (D ? .28 : .20); }
  if (pa < .02) { ang = 0; vel = 0; }

  // รถ
  const vis = {}; const W = id => S.views[id].W; const put = (id, a, yaw, w) => { const o = vis[id]; if (!o || a > o.a) vis[id] = { a, yaw, sx: w ? w / W(id) : 1 }; };
  // เปลี่ยนมุมรูป: แถบแสงกวาดผ่านรถ ฝั่งที่แสงผ่านไปแล้วเป็นมุมใหม่ จึงไม่มีรูปซ้อนกัน
  const turn = (a, b, h, lo = .3, hi = .7) => { const m = ss(lo, hi, h), w = mix(W(a), W(b), m); if (m <= 0) return put(a, 1, h * YM, W(a)); if (m >= 1) return put(b, 1, (h - 1) * YM, W(b));
    const x0 = Math.max(-1.05, S.project(-w * .56, .8, 0)[0] / innerWidth * 2 - 1), x1 = Math.min(1.05, S.project(w * .56, .8, 0)[0] / innerWidth * 2 - 1), x = mix(x1, x0, m); put(a, 1, h * YM * .5, w); put(b, 1, (h - 1) * YM * .5, w); vis[a].edge = vis[b].edge = x; vis[a].side = -1; vis[b].side = 1; };
  if (B.pod && pa > 0 && car.views.length > 1) {
    const V = car.views.length, k = ((ang % V) + V) % V, j = Math.floor(k), h = ss(.10, .90, k - j);
    if (A.view !== car.views[0] && e < .97 && !A.img) turn(A.view, car.views[0], e); else turn(car.views[j], car.views[(j + 1) % V], h, .28, .72);
  } else if (A && A.view !== B.view && !A.img && !B.img) turn(A.view, B.view, e);
  else { const sway = calm ? 0 : Math.sin(time * .45) * .05; const idle = B.pod && pa > 0 ? Math.sin(ang * 1.5) * .30 * pa : 0; put(A && B.img && !A.img && e < .97 ? A.view : B.view, 1, sway * (1 - L) + idle + px * .10 * L + hv[sel] * -.12 * L - Math.sin(Math.PI * k0) * .20 * (A ? 0 : 1)); }
  for (const k of CARS) { const m = S.solids[k.id]; if (m && m.mix < 1) m.mix = calm ? 1 : Math.min(1, m.mix + dt / .7); }
  if (D) { const y0 = car.d3.base, yA = A ? d3n(A).yaw - y0 : 0, yB = d3n(B).yaw - y0;
    const cutY = A && B && (A.img || !!A.d3.in !== !!B.d3.in && !(A.d3.doors && B.d3.doors)), yaw = mix(yA, yB, cutY ? (A.img || e >= .5 ? 1 : 0) : e) + sa * pa + (calm || ex ? 0 : Math.sin(time * .45) * .03 * (A?.d3?.in || B.d3.in ? 0 : 1) * (1 - L) * (1 - pa)) + px * .10 * L - hv[sel] * .14 * L;
    D.set(mix(q[0], 0, k0), py, mix(q[1], 0, k0), D.mix, yaw, 100 + (k0 > .02 ? 40 : q[1] * 4));
    if (D.hasDoors && !ex) { const g = (e > .45 ? B : A || B).d3.doors; for (const x of ['front', 'slide', 'rear']) D.door(x, g === x && p > 1.2 && // ขณะยังเป็นรูปถ่ายไม่ต้องเปิด
       !(e > .45 ? B : A || B).img); } }
  if (p > 1.05 && !D) loadViews(car); for (const id in S.views) { const v = S.views[id], w = CARS.indexOf(v.car), M = S.solids[v.car.id]; if (M?.mix >= 1 || M && id !== v.car.views[0]) { v.set(0, 0, 0, 0, 0, 0); if (w !== sel && id === v.car.views[0]) { const o = pose(v.car), out = 1 - L; M.set(o[0] * (1 + out * .5), 0, o[1] - out * 5, 1 - ss(0, .62, out), px * .10 + hv[w] * -.14, 100 + o[1] * 4); } continue; } if (M && w !== sel) { const o = pose(v.car); M.set(o[0] * (1 + (1 - L) * .5), 0, o[1] - (1 - L) * 5, M.mix * (1 - ss(0, .62, 1 - L)), px * .10, 100.5 + o[1] * 4); } if (w === sel) { const o = vis[id]; if (!o) { v.set(0, 0, 0, 0, 0, 0); continue; } const x = mix(q[0], 0, k0), z = mix(q[1], 0, k0); v.set(x, (o.a > 0 ? py : 0), z, o.a, o.yaw, 100 + (o.a < 1 ? 1 : 0) + (k0 > .02 ? 40 : z * 4), o.sx, o.edge, o.side); } else if (id === v.car.views[0]) { const o = pose(v.car), out = 1 - L; v.set(o[0] * (1 + out * .5), 0, o[1] - out * 5, 1 - ss(.0, .62, out), px * .10 + hv[w] * -.14, 100 + o[1] * 4); } else v.set(0, 0, 0, 0, 0, 0); }
  hv.forEach((v, w) => hv[w] += ((hover === w ? 1 : 0) - v) * (1 - Math.exp(-dt * 6)));

  if (ex) exCam(dt, c, D); const inn = !ex && D?.mix >= 1 && D.hasDoors && p > 1 && (A?.d3?.in || B.d3.in);
  dipA = inn ? storyIn(A, B, e, D) : 0; $('veil').style.opacity = dipA || ''; S.inside = ex ? ex.mode !== 'out' : !!inn && !!((e < .5 && A && !A.img ? A : B).d3.in); S.render(dt, time);

  // ภาพภายใน เปิดออกจากตำแหน่งประตูแล้วเดินเข้าไป
  for (const el of imgEl.values()) el._on = 0;
  const show = (s, k, wipe, z) => { const el = want(s.img); el._on = 1; el.style.visibility = 'visible'; el.style.zIndex = z; const r = 1 - k;
    el.style.clipPath = wipe ? `inset(0 0 0 ${(r * 100).toFixed(2)}%)` : `inset(${(r * 34).toFixed(2)}% ${(r * (s.side === 'l' ? 26 : 44)).toFixed(2)}% ${(r * 30).toFixed(2)}% ${(r * (s.side === 'l' ? 44 : 26)).toFixed(2)}% round ${(r * 60).toFixed(0)}px)`; el.style.opacity = wipe ? 1 : ss(0, .07, k); el.style.transform = `scale(${(1.0 + r * .16 + (1 - Math.abs(cl(p - shots.indexOf(s) - 1, -1, 1))) * .03).toFixed(4)})`; };
  for (const s of shots.slice(i, i + 4)) if (s.img && p > (i > 1 ? 0 : 1.05)) want(s.img); if (A?.img) show(A, B.img ? 1 : 1 - ss(.05, .55, e), false, 1); if (B.img) show(B, A?.img ? ss(.1, .9, e) : ss(.42, 1, e), !!A?.img, 2);
  for (const el of imgEl.values()) if (!el._on) el.style.visibility = 'hidden';

  // ป้ายชื่อรถในฉากรวม
  const lb = slug === 'home' ? 1 - ss(.1, .5, scrollY / innerHeight) : 1; $('cars').style.opacity = ss(.75, 1, L) * lb; $('cars').style.visibility = L > .7 && lb > .01 ? 'visible' : 'hidden';
  if (L > .7) CARS.forEach((k, w) => { const v = S.views[k.views[0]], o = pose(k), a = S.project(o[0] - v.W * .46, v.cb * v.H * .93, o[1]), b = S.project(o[0] + v.W * .46, -.16, o[1]); const s = hb[w].style, h = hb[w].lastElementChild.style; h.width = b[0] - a[0] + 'px'; h.height = b[1] - a[1] + 'px'; s.transform = `translate(${((a[0] + b[0]) / 2).toFixed(1)}px,${b[1].toFixed(1)}px)`; s.zIndex = Math.round(o[1] * 10) + 200; });
}
/* การ์ดเรื่องราว ทำงานได้เองแม้ฉาก 3 มิติยังโหลดไม่เสร็จ */
function fly(p) {
  const pa = n && slug !== 'home' ? ss(-.65, -.05, p - n) : 0;
  cards.forEach((el, k) => { const d = p - (k + 1), a = k === n - 1 ? ss(-.34, -.08, d) : 1 - ss(.24, .44, Math.abs(d)); el.style.visibility = a > .01 ? 'visible' : 'hidden'; el.style.opacity = a; el.style.transform = narrow() ? `translateY(${((1 - a) * 34).toFixed(1)}px)` : `translateY(calc(-50% + ${(-d * 90 * (a < 1 ? 1 : .3)).toFixed(1)}px))`; });
  const pn = $('podn'); if (pn) pn.style.opacity = ss(.8, 1, pa) * (narrow() ? 0 : 1);
  const now = Math.round(p); dots.forEach((b, k) => b.classList.toggle('on', k + 1 === now));
  const u = ss(.5, .8, p); $('back').style.visibility = $('rail').style.visibility = u > .01 ? 'visible' : 'hidden'; $('back').style.opacity = u; $('rail').style.opacity = u * (narrow() ? 1 - pa : 1);
  const h = $('hero'); if (h) { const k = cl(scrollY / innerHeight); h.style.opacity = (1 - ss(.05, .5, p)) * (1 - ss(.15, .65, k)); }
}

/* ---------- เริ่ม ---------- */
let last = 0, running = true;
// วัดเวลาต่อเฟรมจริงแล้วค่อยลดความละเอียดทีละขั้น ถ้าลดแล้วไม่ลื่นขึ้น (เช่น โหมดประหยัดแบตล็อกไว้ 30 เฟรม) ให้คืนความคมและหยุดลด
let ft = [], skip = 60, before = 0, locked = false;
function tune(raw) {
  if (locked || document.hidden) return; if (raw > .12) { skip = Math.max(skip, 20); return; } if (skip > 0) { skip--; return; }
  if (ft.push(raw) < 45) return; const m = ft.sort((a, b) => a - b)[22]; ft = []; skip = 15;
  if (before) { const gain = m < before * .88; before = 0; if (!gain) { S.setQuality(S.quality - 1); locked = true; if (m > .045 && S.skyMoving) S.moveSky(false); return; } }
  if (m > .024) { if (S.quality < S.levels - 1) { before = m; S.setQuality(S.quality + 1); } else { if (m > .036 && S.skyMoving) S.moveSky(false); locked = true; } }
}
function loop(t) {
  requestAnimationFrame(loop); if (!running) return; const raw = (t - last) / 1000; last = t; const dt = cl(raw, 0, .05);
  const low = main.querySelector(slug === 'home' ? '#lineup' : '#detail').getBoundingClientRect().top, end = slug === 'home' ? $('contact').getBoundingClientRect().top : 1e6;
  $('nav').classList.toggle('solid', low < 80 && end > 80); if (low < -40 && end > innerHeight + 40) return;
  if (!S) { if (slug !== 'home') { layout(); sy += (cl(scrollY / step, 0, n - 1) - sy) * (1 - Math.exp(-dt * 7.5)); fly(p = 1 + sy); } return; }
  tune(raw);
  frame(dt, Math.min(raw, .3));
}
addEventListener('resize', () => { if (S) S.size(); layout(); document.documentElement.classList.toggle('paged', paged()); });
const setTest = () => { window.__scene = () => S; window.__solid = id => !!S.solids[id]; window.__step = t => { for (let i = 0; i < 6; i++) frame(t / 6); }; window.__sky = t => S.render(t, t); window.__go = (x, t = 1) => { if (slug === 'home') { intro.v = 0; } else { intro.v = Math.min(1, x); sy = Math.max(0, x - 1); scrollTo(0, sy * step); } intro.t = 1; time = t; frame(0); }; window.__st = () => ({ n, step, slug, p }); window.__ang = a => { ang = a; }; running = false; };
async function start3d() {
  try {
    const [{ createScene }, meta] = await Promise.all([import('./scene.js'), fetch(ROOT + 'a/cars.json').then(r => r.json())]);
    const s = await createScene($('gl'), meta, CARS, load); const first = CARS[sel].views[0];
    if (slug !== 'home') await s.views[first].load(); else await Promise.all(CARS.map(c => s.views[c.views[0]].load()));
    S = s; solids(); S.moveSky(EFFECTS.movingSky && !calm && new URLSearchParams(location.search).get('sky') !== '0'); frame(0); if (window.__test) { await Promise.all(Object.values(S.views).map(v => v.load())); setTest(); } document.body.classList.add('on3d');
    // หน้ารุ่นโหลดเฉพาะรถของตัวเองก่อน รถคันอื่นรอจนเครื่องว่างหรือจนกดกลับหน้าแรก
    if (slug !== 'home') { let done = false; const rest = async () => { if (done) return; done = true; for (const c of CARS) await S.views[c.views[0]].load(); }; setTimeout(() => idle(rest), 9000); addEventListener('scroll', rest, { once: true, passive: true }); }
  } catch (err) { console.warn('3D', err); document.body.classList.add('no3d'); }
}
history.scrollRestoration = 'manual'; Object.assign(intro, { v: slug === 'home' ? 0 : 1 }); build(); fly(p = intro.v);
setOwn(); requestAnimationFrame(t => { last = t; loop(t); });
const h0 = location.hash.slice(1); if (CARS.some(c => c.slug === h0) && h0 !== slug) await open(h0, false); else if ($(h0)) setTimeout(() => jump($(h0)), 60);
// ให้ข้อความและภาพนิ่งขึ้นก่อน แล้วค่อยโหลด 3 มิติ เครื่องที่ประหยัดเน็ตจะเห็นภาพนิ่งแทน
const idle = window.requestIdleCallback || (f => setTimeout(f, 200)), boot = () => idle(() => setTimeout(start3d, window.__test ? 0 : 300), { timeout: 2500 });
if (navigator.connection?.saveData) document.body.classList.add('no3d'); else if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
